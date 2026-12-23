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
  constructor(kind: GeminiErrorKind, status?: number) {
    super(`Gemini error: ${kind}${status ? ` (${status})` : ''}`);
    this.kind = kind;
    this.status = status;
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
    if (res.status === 429) throw new GeminiError('quota', 429);
    if (res.status === 401 || res.status === 403) throw new GeminiError('auth', res.status);
    if (res.status === 404) throw new GeminiError('model', 404);
    if (res.status === 400) throw new GeminiError('bad_request', 400);
    throw new GeminiError('unavailable', res.status);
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
