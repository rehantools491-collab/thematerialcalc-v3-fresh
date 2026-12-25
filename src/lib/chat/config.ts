// Chatbot settings, read from environment variables on the server.
// Every limit can be changed in Vercel without a code change. No secret has a default.

export interface ChatConfig {
  enabled: boolean;            // CHAT_ENABLED=true turns the API on (Preview only for now)
  geminiApiKey: string;        // GEMINI_API_KEY (Sensitive, never sent to the browser)
  model: string;               // GEMINI_MODEL, default gemini-3.5-flash-lite
  maxOutputTokens: number;     // CHAT_MAX_OUTPUT_TOKENS, default 500
  temperature: number;         // CHAT_TEMPERATURE, default 0.2
  maxInputChars: number;       // CHAT_MAX_INPUT_CHARS, default 500 per visitor message
  maxTurns: number;            // CHAT_MAX_TURNS, default 12 messages of history sent to Gemini
  perMinute: number;           // CHAT_LIMIT_PER_MINUTE, default 3 messages per visitor per minute
  perDay: number;              // CHAT_LIMIT_PER_DAY, default 10 messages per visitor per day
  siteDailyCap: number;        // CHAT_SITE_DAILY_GEMINI_CALLS, default 200 Gemini calls per day, whole site
  geminiTimeoutMs: number;     // CHAT_GEMINI_TIMEOUT_MS, default 20000
  redisUrl: string;            // KV_REST_API_URL or UPSTASH_REDIS_REST_URL
  redisToken: string;          // KV_REST_API_TOKEN or UPSTASH_REDIS_REST_TOKEN
  ipHashSalt: string;          // CHAT_IP_HASH_SALT, random secret used to hash visitor IPs
}

type Env = Record<string, string | undefined>;

function int(env: Env, name: string, fallback: number, min: number, max: number): number {
  const raw = env[name];
  if (raw === undefined || raw.trim() === '') return fallback;
  const v = Number(raw);
  if (!Number.isInteger(v)) return fallback;
  return Math.min(max, Math.max(min, v));
}

function num(env: Env, name: string, fallback: number, min: number, max: number): number {
  const raw = env[name];
  if (raw === undefined || raw.trim() === '') return fallback;
  const v = Number(raw);
  if (!Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, v));
}

export function readConfig(env: Env = process.env): ChatConfig {
  return {
    enabled: env.CHAT_ENABLED === 'true',
    geminiApiKey: env.GEMINI_API_KEY ?? '',
    model: (env.GEMINI_MODEL ?? '').trim() || 'gemini-3.5-flash-lite',
    maxOutputTokens: int(env, 'CHAT_MAX_OUTPUT_TOKENS', 500, 64, 2048),
    temperature: num(env, 'CHAT_TEMPERATURE', 0.2, 0, 1),
    maxInputChars: int(env, 'CHAT_MAX_INPUT_CHARS', 500, 50, 2000),
    maxTurns: int(env, 'CHAT_MAX_TURNS', 12, 2, 40),
    perMinute: int(env, 'CHAT_LIMIT_PER_MINUTE', 3, 1, 60),
    perDay: int(env, 'CHAT_LIMIT_PER_DAY', 10, 1, 1000),
    siteDailyCap: int(env, 'CHAT_SITE_DAILY_GEMINI_CALLS', 200, 1, 100000),
    geminiTimeoutMs: int(env, 'CHAT_GEMINI_TIMEOUT_MS', 20000, 2000, 60000),
    redisUrl: (env.KV_REST_API_URL ?? env.UPSTASH_REDIS_REST_URL ?? '').replace(/\/+$/, ''),
    redisToken: env.KV_REST_API_TOKEN ?? env.UPSTASH_REDIS_REST_TOKEN ?? '',
    ipHashSalt: env.CHAT_IP_HASH_SALT ?? '',
  };
}

/** Names of required settings that are missing (never their values). */
export function missingSettings(c: ChatConfig): string[] {
  const missing: string[] = [];
  if (!c.geminiApiKey) missing.push('GEMINI_API_KEY');
  if (!c.redisUrl) missing.push('KV_REST_API_URL / UPSTASH_REDIS_REST_URL');
  if (!c.redisToken) missing.push('KV_REST_API_TOKEN / UPSTASH_REDIS_REST_TOKEN');
  if (c.ipHashSalt.length < 16) missing.push('CHAT_IP_HASH_SALT (16+ characters)');
  return missing;
}
