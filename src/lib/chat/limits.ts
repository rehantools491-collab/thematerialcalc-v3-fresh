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

export type VisitorCheck =
  | { ok: true; usedToday: number; remaining: number }
  | { ok: false; reason: 'minute' | 'day'; remaining: number };

/**
 * Checks and counts one visitor message.
 * Per-minute attempts are counted first; the daily count only goes up for messages that are let through.
 */
export async function checkVisitor(cfg: RedisConfig, visitor: string, limits: { perMinute: number; perDay: number }, now: Date): Promise<VisitorCheck> {
  const day = pacificDay(now);
  const minute = Math.floor(now.getTime() / 60000);
  const minuteKey = `mc:chat:min:${visitor}:${minute}`;
  const dayKey = `mc:chat:day:${visitor}:${day}`;
  const [minuteCount, , dayRaw] = await pipeline(cfg, [['INCR', minuteKey], ['EXPIRE', minuteKey, 120], ['GET', dayKey]]);
  const usedBefore = Number(dayRaw ?? 0) || 0;
  if (Number(minuteCount) > limits.perMinute) return { ok: false, reason: 'minute', remaining: Math.max(0, limits.perDay - usedBefore) };
  if (usedBefore >= limits.perDay) return { ok: false, reason: 'day', remaining: 0 };
  const [usedToday] = await pipeline(cfg, [['INCR', dayKey], ['EXPIRE', dayKey, 172800]]);
  const used = Number(usedToday);
  if (used > limits.perDay) return { ok: false, reason: 'day', remaining: 0 }; // lost a race with another tab
  return { ok: true, usedToday: used, remaining: Math.max(0, limits.perDay - used) };
}

/** Counts one Gemini call against the site-wide daily cap. Returns false when the cap is reached. */
export async function takeSiteCall(cfg: RedisConfig, cap: number, now: Date): Promise<boolean> {
  const key = `mc:chat:site:${pacificDay(now)}`;
  const [count] = await pipeline(cfg, [['INCR', key], ['EXPIRE', key, 172800]]);
  return Number(count) <= cap;
}
