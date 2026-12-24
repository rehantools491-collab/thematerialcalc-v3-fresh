// Minimal Gemini REST client (generateContent with function calling), using fetch only.
// The API key is sent in a header from the server; it never reaches the browser.

export interface GeminiPart {
  text?: string;
  functionCall?: { name: string; args?: Record<string, unknown>; id?: string };
  functionResponse?: { name: string; response: Record<string, unknown>; id?: string };
  thoughtSignature?: string;
  thought?: boolean;
  [key: string]: unknown; // other fields are passed back unchanged
}

export interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

export interface GeminiRequest {
  apiKey: string;
  model: string;
  systemInstruction: string;
  contents: GeminiContent[];
  tools: readonly unknown[];
  maxOutputTokens: number;
  temperature: number;
  timeoutMs: number;
  fetchImpl?: typeof fetch;
}

export interface GeminiReply {
  content: GeminiContent; // the model's content, exactly as received (keeps thought signatures)
  finishReason: string;
}

export type GeminiErrorKind = 'quota' | 'auth' | 'model' | 'bad_request' | 'unavailable' | 'network' | 'timeout' | 'blocked' | 'empty';

export class GeminiError extends Error {
  kind: GeminiErrorKind;
  status?: number;
  googleStatus?: string; // Google's error status word, e.g. "UNAVAILABLE" (never its message text)
  constructor(kind: GeminiErrorKind, status?: number, googleStatus?: string) {
    super(`Gemini error: ${kind}${status ? ` (${status})` : ''}`);
    this.kind = kind;
    this.status = status;
    this.googleStatus = googleStatus;
  }
}

/** Google 500/502/503/504: a temporary server-side failure that is worth one retry. */
export const isRetryable = (e: unknown): e is GeminiError =>
  e instanceof GeminiError && e.kind === 'unavailable' && [500, 502, 503, 504].includes(e.status ?? 0);

/** Reads only the status word from Google's error body (e.g. {"error":{"status":"UNAVAILABLE"}}). */
async function googleStatusOf(res: Response): Promise<string | undefined> {
  try {
    const body = (await res.json()) as { error?: { status?: unknown } };
    const w = body?.error?.status;
    return typeof w === 'string' && /^[A-Z_]{3,40}$/.test(w) ? w : undefined;
  } catch {
    return undefined;
  }
}

const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export async function generate(req: GeminiRequest): Promise<GeminiReply> {
  const doFetch = req.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), req.timeoutMs);
  let res: Response;
  try {
    res = await doFetch(`${BASE}/${encodeURIComponent(req.model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': req.apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: req.systemInstruction }] },
        contents: req.contents,
        tools: [{ functionDeclarations: req.tools }],
        toolConfig: { functionCallingConfig: { mode: 'AUTO' } },
        generationConfig: { maxOutputTokens: req.maxOutputTokens, temperature: req.temperature },
      }),
      signal: controller.signal,
    });
  } catch (e) {
    throw new GeminiError(controller.signal.aborted ? 'timeout' : 'network');
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) {
    const word = await googleStatusOf(res);
    if (res.status === 429) throw new GeminiError('quota', 429, word);
    if (res.status === 401 || res.status === 403) throw new GeminiError('auth', res.status, word);
    if (res.status === 404) throw new GeminiError('model', 404, word);
    if (res.status === 400) throw new GeminiError('bad_request', 400, word);
    throw new GeminiError('unavailable', res.status, word);
  }

  let data: {
    candidates?: { content?: { role?: string; parts?: GeminiPart[] }; finishReason?: string }[];
    promptFeedback?: { blockReason?: string };
  };
  try {
    data = await res.json();
  } catch {
    throw new GeminiError('empty', res.status);
  }
  if (data.promptFeedback?.blockReason) throw new GeminiError('blocked');
  const cand = data.candidates?.[0];
  const parts = cand?.content?.parts;
  if (!cand || !Array.isArray(parts) || parts.length === 0) {
    if (cand?.finishReason === 'SAFETY' || cand?.finishReason === 'PROHIBITED_CONTENT') throw new GeminiError('blocked');
    throw new GeminiError('empty');
  }
  return { content: { role: 'model', parts }, finishReason: cand.finishReason ?? 'STOP' };
}

/** Text the model wrote (thought parts left out). */
export function textOf(c: GeminiContent): string {
  return c.parts.filter((p) => typeof p.text === 'string' && !p.thought).map((p) => p.text).join('').trim();
}

export function callsOf(c: GeminiContent): { name: string; args: Record<string, unknown>; id?: string }[] {
  return c.parts
    .filter((p) => p.functionCall && typeof p.functionCall.name === 'string')
    .map((p) => ({ name: p.functionCall!.name, args: p.functionCall!.args ?? {}, id: p.functionCall!.id }));
}
