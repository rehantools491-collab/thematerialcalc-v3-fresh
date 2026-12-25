// Usage limits stored in Upstash Redis (free plan) through its REST API, using fetch only.
// Visitors are identified by a salted SHA-256 hash of their IP address; the raw IP is never stored.
// If Redis can't be reached, the chatbot refuses requests (fails closed) so Gemini quota is never
// used without limits.
import { createHash } from 'node:crypto';

export interface RedisConfig {
  url: string;
  token: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  prefix?: string; // key prefix; includes the environment on Vercel so Preview and Production never share counters
}

export class LimitStoreError extends Error {}

async function pipeline(cfg: RedisConfig, commands: (string | number)[][]): Promise<unknown[]> {
  const doFetch = cfg.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), cfg.timeoutMs ?? 3000);
  try {
    const res = await doFetch(`${cfg.url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(commands),
      signal: controller.signal,
    });
    if (!res.ok) throw new LimitStoreError(`Redis HTTP ${res.status}`);
    const out = (await res.json()) as { result?: unknown; error?: string }[];
    if (!Array.isArray(out) || out.length !== commands.length || out.some((r) => r.error)) throw new LimitStoreError('Redis command failed');
    return out.map((r) => r.result);
  } catch (e) {
    if (e instanceof LimitStoreError) throw e;
    throw new LimitStoreError('Redis unreachable');
  } finally {
    clearTimeout(timer);
  }
}

/** Day key in Pacific time, matching when Google resets daily Gemini quotas. */
export function pacificDay(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function hashVisitor(ip: string, salt: string): string {
  return createHash('sha256').update(`${salt}|${ip}`).digest('hex').slice(0, 32);
}

/** Best guess at the visitor's IP on Vercel. Only used for hashing. */
export function visitorIp(headers: Headers): string {
  const fwd = headers.get('x-vercel-forwarded-for') ?? headers.get('x-forwarded-for') ?? '';
  return fwd.split(',')[0].trim() || headers.get('x-real-ip') || 'unknown';
}

/** When the current Pacific day ends (midnight America/Los_Angeles), as an ISO time. */
export function resetsAt(now: Date): string {
  const today = pacificDay(now);
  const [y, m, d] = today.split('-').map(Number);
  for (const hourUtc of [7, 8]) { // midnight Pacific is 07:00 UTC (PDT) or 08:00 UTC (PST)
    const t = Date.UTC(y, m - 1, d + 1, hourUtc);
    if (pacificDay(new Date(t)) !== today && pacificDay(new Date(t - 1)) === today) return new Date(t).toISOString();
  }
  return new Date(Date.UTC(y, m - 1, d + 1, 8)).toISOString();
}

/** "mc:chat:production" / "mc:chat:preview" on Vercel; "mc:chat" elsewhere (local, tests). */
export const keyPrefix = (env: Record<string, string | undefined>) =>
  env.VERCEL_ENV && /^[a-z]+$/.test(env.VERCEL_ENV) ? `mc:chat:${env.VERCEL_ENV}` : 'mc:chat';

const keysFor = (p: string, visitor: string, now: Date) => ({
  minute: `${p}:min:${visitor}:${Math.floor(now.getTime() / 60000)}`,
  day: `${p}:day:${visitor}:${pacificDay(now)}`,
  site: `${p}:site:${pacificDay(now)}`,
});
const keys = (cfg: RedisConfig, visitor: string, now: Date) => keysFor(cfg.prefix ?? 'mc:chat', visitor, now);

export interface Usage {
  used: number;       // messages this visitor sent today that were counted
  remaining: number;  // messages left today for this visitor
  limit: number;      // per-visitor daily limit
  siteAvailable: boolean; // false when the site-wide daily Gemini cap is used up
  resetsAt: string;   // ISO time of the next reset (midnight US Pacific)
}

/** Reads this visitor's allowance and whether the site cap is reached. Counts nothing. */
export async function peekUsage(cfg: RedisConfig, visitor: string, limits: { perDay: number; siteCap: number }, now: Date): Promise<Usage> {
  const k = keys(cfg, visitor, now);
  const [dayRaw, siteRaw] = await pipeline(cfg, [['GET', k.day], ['GET', k.site]]);
  const used = Math.min(limits.perDay, Number(dayRaw ?? 0) || 0);
  return { used, remaining: Math.max(0, limits.perDay - used), limit: limits.perDay, siteAvailable: (Number(siteRaw ?? 0) || 0) < limits.siteCap, resetsAt: resetsAt(now) };
}

export type VisitorCheck =
  | { ok: true; usedToday: number; remaining: number }
  | { ok: false; reason: 'minute' | 'day' | 'site'; remaining: number };

/**
 * Checks and counts one visitor message.
 * Per-minute attempts are counted first; the daily count only goes up for messages that are let through.
 * When the site-wide cap is already used up, the visitor's message is not counted at all.
 */
export async function checkVisitor(cfg: RedisConfig, visitor: string, limits: { perMinute: number; perDay: number; siteCap?: number }, now: Date): Promise<VisitorCheck> {
  const k = keys(cfg, visitor, now);
  const [minuteCount, , dayRaw, siteRaw] = await pipeline(cfg, [['INCR', k.minute], ['EXPIRE', k.minute, 120], ['GET', k.day], ['GET', k.site]]);
  const usedBefore = Number(dayRaw ?? 0) || 0;
  const left = Math.max(0, limits.perDay - usedBefore);
  if (usedBefore >= limits.perDay) return { ok: false, reason: 'day', remaining: 0 };
  if (limits.siteCap !== undefined && (Number(siteRaw ?? 0) || 0) >= limits.siteCap) return { ok: false, reason: 'site', remaining: left };
  if (Number(minuteCount) > limits.perMinute) return { ok: false, reason: 'minute', remaining: left };
  const [usedToday] = await pipeline(cfg, [['INCR', k.day], ['EXPIRE', k.day, 172800]]);
  const used = Number(usedToday);
  if (used > limits.perDay) { // lost a race with another tab: give the count back
    await pipeline(cfg, [['DECR', k.day]]);
    return { ok: false, reason: 'day', remaining: 0 };
  }
  return { ok: true, usedToday: used, remaining: Math.max(0, limits.perDay - used) };
}

/** Gives back a visitor message that got no answer (site cap, Gemini or Redis failure). */
export async function refundVisitor(cfg: RedisConfig, visitor: string, now: Date): Promise<void> {
  const k = keys(cfg, visitor, now);
  const [after] = await pipeline(cfg, [['DECR', k.day]]);
  if (Number(after) < 0) await pipeline(cfg, [['SET', k.day, 0, 'EX', 172800]]);
}

/** Counts one Gemini call against the site-wide daily cap. Returns false (and gives the count back) when the cap is reached. */
export async function takeSiteCall(cfg: RedisConfig, cap: number, now: Date): Promise<boolean> {
  const key = keys(cfg, '', now).site;
  const [count] = await pipeline(cfg, [['INCR', key], ['EXPIRE', key, 172800]]);
  if (Number(count) <= cap) return true;
  await pipeline(cfg, [['DECR', key]]); // keep the counter equal to the calls actually made
  return false;
}

/** Gives back a site call that Google refused before doing any work (quota, auth, bad request). */
export async function refundSiteCall(cfg: RedisConfig, now: Date): Promise<void> {
  await pipeline(cfg, [['DECR', keys(cfg, '', now).site]]);
}
