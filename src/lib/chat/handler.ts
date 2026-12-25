// POST /api/chat/ : checks the request, applies usage limits, talks to Gemini and runs the
// calculator tools. GET /api/chat/ : this visitor's remaining allowance (counts nothing).
// Nothing is stored except anonymous usage counters in Redis.
import { readConfig, missingSettings, type ChatConfig } from './config.ts';
import { generate, textOf, callsOf, GeminiError, isRetryable, type GeminiContent } from './gemini.ts';
import { checkVisitor, takeSiteCall, refundVisitor, refundSiteCall, peekUsage, resetsAt, hashVisitor, visitorIp, keyPrefix, LimitStoreError, type RedisConfig } from './limits.ts';
import { systemInstruction } from './prompt.ts';
import { TOOL_DECLARATIONS, runTool, type ResultCard } from './tools.ts';
import { unverifiedNumbers } from './provenance.ts';
import { offeredHere } from './region.ts';

export interface ChatDeps {
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  now?: () => Date;
  sleep?: (ms: number) => Promise<void>; // tests replace the retry pause
  isBot?: () => Promise<boolean>;         // Vercel BotID check for POST (route.ts); absent in tests unless given
}

// One retry after a short pause when Google answers 500/502/503/504 (the live test on 24 Dec
// saw 5 of 35 calls fail with 503). Only when enough of the 30 s function time is left.
const RETRY_DELAY_MS = 1000;
const FUNCTION_BUDGET_MS = 26_000;
const MIN_RETRY_TIMEOUT_MS = 5_000;

export interface ChatMessage { role: 'user' | 'assistant'; text: string }

const MAX_BODY_BYTES = 32_000;
const MAX_ASSISTANT_CHARS = 4_000;
const MAX_TOOL_ROUNDS = 3;

type ErrorCode = 'not_found' | 'method' | 'origin' | 'bad_request' | 'too_long' | 'consent' | 'rate_minute' | 'rate_day'
  | 'site_limit' | 'quota' | 'unavailable' | 'not_configured' | 'blocked' | 'region' | 'bot';

// Who ran out: the visitor, the whole site, Google's Gemini quota, or a service (Redis / Gemini down).
type Scope = 'visitor_minute' | 'visitor_day' | 'site' | 'gemini_quota' | 'service' | 'region';

const MESSAGES: Record<ErrorCode, string> = {
  not_found: 'Not found.',
  method: 'Method not allowed.',
  origin: 'This request is not allowed.',
  bad_request: 'The message could not be read. Please try again.',
  too_long: 'That message is too long. Please shorten it.',
  consent: 'Please confirm the testing notice before chatting.',
  rate_minute: 'You are sending messages too quickly (3 per minute). Please wait a minute and try again. This message was not counted.',
  rate_day: 'You have used all your messages for today. Your allowance resets at midnight US Pacific time. The calculators on this site still work without limits.',
  site_limit: 'The assistant has reached its site-wide limit for today. This is not your personal limit, and this message was not counted. It resets at midnight US Pacific time. The calculators on this site still work.',
  quota: 'Google\'s free usage limit for the assistant has been reached for now. This message was not counted. Please try again later, or use the calculators on this site.',
  unavailable: 'The assistant is temporarily unavailable. This message was not counted. Please try again later, or use the calculators on this site.',
  not_configured: 'The assistant is not set up yet.',
  blocked: 'Sorry, I can\'t help with that. I can help you calculate construction materials.',
  region: 'The MaterialCalc assistant is not available in your country. All calculators on this site work as usual.',
  bot: 'This request could not be verified. Please reload the page and try again. The calculators on this site still work as usual.',
};

const SCOPE: Partial<Record<ErrorCode, Scope>> = {
  rate_minute: 'visitor_minute', rate_day: 'visitor_day', site_limit: 'site', quota: 'gemini_quota', unavailable: 'service', not_configured: 'service', region: 'region',
};

const STATUS: Record<ErrorCode, number> = {
  not_found: 404, method: 405, origin: 403, bad_request: 400, too_long: 413, consent: 400, rate_minute: 429, rate_day: 429,
  site_limit: 429, quota: 503, unavailable: 503, not_configured: 503, blocked: 200, region: 403, bot: 403,
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
}

function error(code: ErrorCode, extra: Record<string, unknown> = {}): Response {
  const scope = SCOPE[code];
  return json({ error: code, message: MESSAGES[code], ...(scope ? { scope } : {}), ...extra }, STATUS[code]);
}

/** One log line per refused or failed message: the reason only, never an IP, hash or message text. */
function logRefusal(kind: string, detail: Record<string, unknown> = {}): void {
  console.warn(JSON.stringify({ event: 'chat_refused', kind, ...detail }));
}

/** Same-origin only: the Origin header must match the host the request was sent to. */
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return req.method === 'GET' && req.headers.get('sec-fetch-site') === 'same-origin'; // browsers omit Origin on same-origin GET

  try {
    const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? new URL(req.url).host;
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

interface ParsedBody { messages: ChatMessage[]; page: string }

function parseBody(raw: string, cfg: ChatConfig): ParsedBody | ErrorCode {
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return 'bad_request'; }
  if (!body || typeof body !== 'object') return 'bad_request';
  const b = body as { messages?: unknown; page?: unknown; ack?: unknown };
  if (b.ack !== true) return 'consent';
  if (!Array.isArray(b.messages) || b.messages.length === 0) return 'bad_request';
  const msgs = b.messages.slice(-cfg.maxTurns);
  const out: ChatMessage[] = [];
  for (const m of msgs) {
    if (!m || typeof m !== 'object') return 'bad_request';
    const { role, text } = m as { role?: unknown; text?: unknown };
    if ((role !== 'user' && role !== 'assistant') || typeof text !== 'string') return 'bad_request';
    const t = text.trim();
    if (!t) return 'bad_request';
    if (role === 'user' && t.length > cfg.maxInputChars) return 'too_long';
    out.push({ role, text: role === 'assistant' ? t.slice(0, MAX_ASSISTANT_CHARS) : t });
  }
  while (out.length > 0 && out[0].role === 'assistant') out.shift(); // Gemini history starts with the visitor
  if (out.length === 0 || out[out.length - 1].role !== 'user') return 'bad_request';
  const page = typeof b.page === 'string' && /^\/[a-z0-9\-/]{0,80}$/.test(b.page) ? b.page : '/';
  return { messages: out, page };
}

/** GET: this visitor's allowance and whether the site cap is reached. Counts nothing. */
async function status(req: Request, cfg: ChatConfig, deps: ChatDeps): Promise<Response> {
  const now = (deps.now ?? (() => new Date()))();
  const redis: RedisConfig = { url: cfg.redisUrl, token: cfg.redisToken, fetchImpl: deps.fetchImpl, prefix: keyPrefix(deps.env ?? process.env) };
  try {
    const u = await peekUsage(redis, hashVisitor(visitorIp(req.headers), cfg.ipHashSalt), { perDay: cfg.perDay, siteCap: cfg.siteDailyCap }, now);
    return json({ remaining: u.remaining, limit: u.limit, perMinute: cfg.perMinute, siteAvailable: u.siteAvailable, resetsAt: u.resetsAt });
  } catch (e) {
    if (e instanceof LimitStoreError) { logRefusal('redis', { during: 'status' }); return error('unavailable'); }
    throw e;
  }
}

export async function handleChat(req: Request, deps: ChatDeps = {}): Promise<Response> {
  const cfg = readConfig(deps.env ?? process.env);
  if (!cfg.enabled) return error('not_found');
  if (req.method !== 'POST' && req.method !== 'GET') return error('method');
  if (!sameOrigin(req)) return error('origin');
  const env = deps.env ?? process.env;
  // GET /api/chat/?region=1 : is the assistant offered here? Header check only: no Redis, no Gemini.
  if (req.method === 'GET' && new URL(req.url).searchParams.get('region') === '1') {
    return json({ offered: offeredHere(req.headers, env) });
  }
  if (!offeredHere(req.headers, env)) { logRefusal('region'); return error('region'); }
  if (missingSettings(cfg).length > 0) return error('not_configured');
  if (req.method === 'GET') return status(req, cfg, deps);
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return error('bad_request');

  // Bot protection before any Redis or Gemini work. If the check itself fails, refuse (fail closed).
  if (deps.isBot) {
    let bot = true;
    try { bot = await deps.isBot(); } catch { logRefusal('botid_error'); }
    if (bot) { logRefusal('bot'); return error('bot'); }
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return error('too_long');
  const parsed = parseBody(raw, cfg);
  if (typeof parsed === 'string') return error(parsed);

  const now = (deps.now ?? (() => new Date()))();
  const redis: RedisConfig = { url: cfg.redisUrl, token: cfg.redisToken, fetchImpl: deps.fetchImpl, prefix: keyPrefix(deps.env ?? process.env) };
  const visitor = hashVisitor(visitorIp(req.headers), cfg.ipHashSalt);
  const resets = resetsAt(now);
  const usage = (remaining: number) => ({ remaining, limit: cfg.perDay, resetsAt: resets });

  let remaining: number;
  try {
    const check = await checkVisitor(redis, visitor, { perMinute: cfg.perMinute, perDay: cfg.perDay, siteCap: cfg.siteDailyCap }, now);
    if (!check.ok) {
      const code = check.reason === 'minute' ? 'rate_minute' : check.reason === 'site' ? 'site_limit' : 'rate_day';
      logRefusal(code);
      return error(code, usage(check.remaining));
    }
    remaining = check.remaining;
  } catch (e) {
    if (e instanceof LimitStoreError) { logRefusal('redis', { during: 'check' }); return error('unavailable'); }
    throw e;
  }

  // From here the message is counted. If no answer reaches the visitor, the count is given back.
  const refuse = async (code: ErrorCode, kind: string, detail: Record<string, unknown> = {}): Promise<Response> => {
    let refunded = true;
    try { await refundVisitor(redis, visitor, now); } catch { refunded = false; }
    logRefusal(kind, { ...detail, refunded });
    return error(code, usage(refunded ? remaining + 1 : remaining));
  };

  // What the visitor actually said: calculator values must come from here (no guessing)
  const userTexts = parsed.messages.filter((m) => m.role === 'user').map((m) => m.text);
  const lastAssistant = [...parsed.messages.slice(0, -1)].reverse().find((m) => m.role === 'assistant')?.text ?? '';
  const conversation = { userTexts, lastAssistant };

  const contents: GeminiContent[] = parsed.messages.map((m) => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }));
  const results: ResultCard[] = [];
  const toolTexts: string[] = []; // every calculator result and calculator message of this turn
  let reply = '';
  const started = Date.now();
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  let round = 0;

  try {
    for (round = 0; round <= MAX_TOOL_ROUNDS; round++) {
      let res;
      for (let attempt = 1; ; attempt++) {
        // Every attempt is a real Gemini call, so each one counts against the site cap.
        if (!(await takeSiteCall(redis, cfg.siteDailyCap, now))) return await refuse('site_limit', 'site_limit', { round });
        const timeLeft = FUNCTION_BUDGET_MS - (Date.now() - started);
        try {
          res = await generate({
            apiKey: cfg.geminiApiKey, model: cfg.model, systemInstruction: systemInstruction(parsed.page),
            contents, tools: TOOL_DECLARATIONS, maxOutputTokens: cfg.maxOutputTokens, temperature: cfg.temperature,
            timeoutMs: Math.max(1, Math.min(cfg.geminiTimeoutMs, timeLeft)), fetchImpl: deps.fetchImpl,
          });
          if (attempt > 1) console.warn(JSON.stringify({ event: 'chat_retry_ok', round }));
          break;
        } catch (e) {
          // Google refused before doing any work: the call is not counted against the site cap.
          if (e instanceof GeminiError && ['quota', 'auth', 'model', 'bad_request'].includes(e.kind)) {
            try { await refundSiteCall(redis, now); } catch { /* counter stays one high; fails safe */ }
          }
          const budgetAfterPause = FUNCTION_BUDGET_MS - (Date.now() - started) - RETRY_DELAY_MS;
          if (attempt === 1 && isRetryable(e) && budgetAfterPause >= MIN_RETRY_TIMEOUT_MS) {
            console.warn(JSON.stringify({ event: 'chat_retry', round, status: e.status ?? null, googleStatus: e.googleStatus ?? null }));
            await sleep(RETRY_DELAY_MS);
            continue;
          }
          throw e;
        }
      }
      const calls = callsOf(res.content);
      if (calls.length === 0 || round === MAX_TOOL_ROUNDS) {
        reply = textOf(res.content);
        break;
      }
      contents.push(res.content); // passed back exactly as received, thought signatures included
      const responses = calls.map((c) => {
        const out = runTool(c.name, c.args, conversation);
        if (out.ok) results.push(out.card);
        toolTexts.push(JSON.stringify(out.forModel));
        return { functionResponse: { name: c.name, response: out.forModel, ...(c.id ? { id: c.id } : {}) } };
      });
      contents.push({ role: 'user', parts: responses });
    }
  } catch (e) {
    if (e instanceof LimitStoreError) return refuse('unavailable', 'redis', { during: 'gemini' });
    if (e instanceof GeminiError) {
      if (e.kind === 'quota') return refuse('quota', 'gemini_quota', { status: e.status ?? null, googleStatus: e.googleStatus ?? null, round });
      if (e.kind === 'blocked') return json({ reply: MESSAGES.blocked, results: [], ...usage(remaining) });
      return refuse('unavailable', 'gemini_error', { geminiKind: e.kind, status: e.status ?? null, googleStatus: e.googleStatus ?? null, round });
    }
    return refuse('unavailable', 'internal');
  }

  // Last check: Gemini may write numbers only from the visitor, earlier verified replies or a calculator.
  const earlier = parsed.messages.filter((m) => m.role === 'assistant').map((m) => m.text);
  const invented = reply ? unverifiedNumbers(reply, [...userTexts, ...earlier, ...toolTexts]) : [];
  if (invented.length > 0) {
    logRefusal('unverified_numbers', { count: invented.length, cards: results.length });
    reply = results.length
      ? 'Here is the result from the calculator. The numbers below come straight from the MaterialCalc calculator.'
      : 'I can only give figures that come from the MaterialCalc calculators. Please tell me the measurements (with their units) and I will run the calculator for you.';
  }

  if (!reply) {
    reply = results.length
      ? 'Here is the result from the calculator. The numbers below come straight from the MaterialCalc calculator.'
      : 'Sorry, I could not answer that. Could you rephrase your question?';
  }
  return json({ reply, results, ...usage(remaining) });
}
