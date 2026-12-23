// POST /api/chat/ : checks the request, applies usage limits, talks to Gemini and runs the
// calculator tools. Nothing is stored except anonymous usage counters in Redis.
import { readConfig, missingSettings, type ChatConfig } from './config.ts';
import { generate, textOf, callsOf, GeminiError, type GeminiContent } from './gemini.ts';
import { checkVisitor, takeSiteCall, hashVisitor, visitorIp, LimitStoreError, type RedisConfig } from './limits.ts';
import { systemInstruction } from './prompt.ts';
import { TOOL_DECLARATIONS, runTool, type ResultCard } from './tools.ts';

export interface ChatDeps {
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  now?: () => Date;
}

export interface ChatMessage { role: 'user' | 'assistant'; text: string }

const MAX_BODY_BYTES = 32_000;
const MAX_ASSISTANT_CHARS = 4_000;
const MAX_TOOL_ROUNDS = 3;

type ErrorCode = 'not_found' | 'method' | 'origin' | 'bad_request' | 'too_long' | 'consent' | 'rate_minute' | 'rate_day'
  | 'site_limit' | 'quota' | 'unavailable' | 'not_configured' | 'blocked';

const MESSAGES: Record<ErrorCode, string> = {
  not_found: 'Not found.',
  method: 'Method not allowed.',
  origin: 'This request is not allowed.',
  bad_request: 'The message could not be read. Please try again.',
  too_long: 'That message is too long. Please shorten it.',
  consent: 'Please confirm the testing notice before chatting.',
  rate_minute: 'You are sending messages too quickly. Please wait a minute and try again.',
  rate_day: 'You have used all your messages for today. The calculators on this site still work without limits.',
  site_limit: 'The assistant has reached its daily limit. Please use the calculators on this site, or try again tomorrow.',
  quota: 'The assistant is busy right now (free usage limit reached). Please try again later, or use the calculators on this site.',
  unavailable: 'The assistant is temporarily unavailable. Please try again later, or use the calculators on this site.',
  not_configured: 'The assistant is not set up yet.',
  blocked: 'Sorry, I can\'t help with that. I can help you calculate construction materials.',
};

const STATUS: Record<ErrorCode, number> = {
  not_found: 404, method: 405, origin: 403, bad_request: 400, too_long: 413, consent: 400, rate_minute: 429, rate_day: 429,
  site_limit: 429, quota: 503, unavailable: 503, not_configured: 503, blocked: 200,
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
}

function error(code: ErrorCode, extra: Record<string, unknown> = {}): Response {
  return json({ error: code, message: MESSAGES[code], ...extra }, STATUS[code]);
}

/** Same-origin only: the Origin header must match the host the request was sent to. */
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return false;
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

export async function handleChat(req: Request, deps: ChatDeps = {}): Promise<Response> {
  const cfg = readConfig(deps.env ?? process.env);
  if (!cfg.enabled) return error('not_found');
  if (req.method !== 'POST') return error('method');
  if (!sameOrigin(req)) return error('origin');
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return error('bad_request');
  if (missingSettings(cfg).length > 0) return error('not_configured');

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return error('too_long');
  const parsed = parseBody(raw, cfg);
  if (typeof parsed === 'string') return error(parsed);

  const now = (deps.now ?? (() => new Date()))();
  const redis: RedisConfig = { url: cfg.redisUrl, token: cfg.redisToken, fetchImpl: deps.fetchImpl };
  const visitor = hashVisitor(visitorIp(req.headers), cfg.ipHashSalt);

  let remaining: number;
  try {
    const check = await checkVisitor(redis, visitor, { perMinute: cfg.perMinute, perDay: cfg.perDay }, now);
    if (!check.ok) return error(check.reason === 'minute' ? 'rate_minute' : 'rate_day', { remaining: check.remaining, limit: cfg.perDay });
    remaining = check.remaining;
  } catch (e) {
    if (e instanceof LimitStoreError) return error('unavailable');
    throw e;
  }

  // What the visitor actually said: calculator values must come from here (no guessing)
  const userTexts = parsed.messages.filter((m) => m.role === 'user').map((m) => m.text);
  const lastAssistant = [...parsed.messages.slice(0, -1)].reverse().find((m) => m.role === 'assistant')?.text ?? '';
  const conversation = { userTexts, lastAssistant };

  const contents: GeminiContent[] = parsed.messages.map((m) => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }));
  const results: ResultCard[] = [];
  let reply = '';

  try {
    for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
      if (!(await takeSiteCall(redis, cfg.siteDailyCap, now))) return error('site_limit', { remaining, limit: cfg.perDay });
      const res = await generate({
        apiKey: cfg.geminiApiKey, model: cfg.model, systemInstruction: systemInstruction(parsed.page),
        contents, tools: TOOL_DECLARATIONS, maxOutputTokens: cfg.maxOutputTokens, temperature: cfg.temperature,
        timeoutMs: cfg.geminiTimeoutMs, fetchImpl: deps.fetchImpl,
      });
      const calls = callsOf(res.content);
      if (calls.length === 0 || round === MAX_TOOL_ROUNDS) {
        reply = textOf(res.content);
        break;
      }
      contents.push(res.content); // passed back exactly as received, thought signatures included
      const responses = calls.map((c) => {
        const out = runTool(c.name, c.args, conversation);
        if (out.ok) results.push(out.card);
        return { functionResponse: { name: c.name, response: out.forModel, ...(c.id ? { id: c.id } : {}) } };
      });
      contents.push({ role: 'user', parts: responses });
    }
  } catch (e) {
    if (e instanceof LimitStoreError) return error('unavailable', { remaining, limit: cfg.perDay });
    if (e instanceof GeminiError) {
      if (e.kind === 'quota') return error('quota', { remaining, limit: cfg.perDay });
      if (e.kind === 'blocked') return json({ reply: MESSAGES.blocked, results: [], remaining, limit: cfg.perDay });
      console.error(JSON.stringify({ event: 'chat_gemini_error', kind: e.kind, status: e.status ?? null }));
      return error('unavailable', { remaining, limit: cfg.perDay });
    }
    console.error(JSON.stringify({ event: 'chat_error' }));
    return error('unavailable', { remaining, limit: cfg.perDay });
  }

  if (!reply) {
    reply = results.length
      ? 'Here is the result from the calculator. The numbers below come straight from the MaterialCalc calculator.'
      : 'Sorry, I could not answer that. Could you rephrase your question?';
  }
  return json({ reply, results, remaining, limit: cfg.perDay });
}
