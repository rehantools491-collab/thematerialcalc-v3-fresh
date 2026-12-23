# MaterialCalc AI assistant (testing preview)

The assistant answers construction-material questions in chat. Google Gemini (free tier) understands
the question and chooses a calculator; the numbers always come from the site's own calculator
functions (`src/lib/concreteInputs.ts`, `src/lib/calculations.ts`).

**Status:** Vercel Preview only. It is switched off everywhere unless the settings below are set.
Do not enable it in Production before the compliance review is done.

## How it works

1. The visitor opens the chat button (its code loads only then) and accepts the testing notice.
2. The browser sends the conversation (text only) to `POST /api/chat/`.
3. The server checks the request, then the visitor's limits in Upstash Redis (hashed IP).
4. Gemini (`generateContent` with function calling) either asks for a missing value or calls one
   of 5 tools: `concrete_volume`, `slab_concrete`, `footing_concrete`, `concrete_cost`, `concrete_bags`.
5. The server runs the matching `*FromInput` function and sends the result back to Gemini, which
   explains it. The browser shows the server's result card, not numbers written by Gemini.

Files: `src/lib/chat/*` (server), `src/app/api/chat/route.ts` (endpoint),
`src/components/chat/*` (widget), `tests/chat.test.ts`.

## Settings (Vercel → Project → Settings → Environment Variables, Preview only)

| Name | Required | Default | Purpose |
| --- | --- | --- | --- |
| `CHAT_ENABLED` | yes | off | `true` turns the endpoint on |
| `NEXT_PUBLIC_CHAT_ENABLED` | yes | off | `true` shows the chat button (needs a new deployment) |
| `GEMINI_API_KEY` | yes | none | Gemini key, mark **Sensitive** |
| `CHAT_IP_HASH_SALT` | yes | none | random text, 16+ characters, mark **Sensitive** |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | yes | none | added by the Upstash integration (`UPSTASH_REDIS_REST_*` also accepted) |
| `GEMINI_MODEL` | no | `gemini-3.5-flash-lite` | model name |
| `CHAT_LIMIT_PER_DAY` | no | 10 | messages per visitor per day (Pacific time) |
| `CHAT_LIMIT_PER_MINUTE` | no | 3 | messages per visitor per minute |
| `CHAT_SITE_DAILY_GEMINI_CALLS` | no | 200 | Gemini calls per day for the whole site; keep below the project's free RPD |
| `CHAT_MAX_OUTPUT_TOKENS` | no | 500 | output tokens per Gemini reply |
| `CHAT_MAX_INPUT_CHARS` | no | 500 | characters per visitor message |
| `CHAT_MAX_TURNS` | no | 12 | messages of history sent to Gemini |
| `CHAT_GEMINI_TIMEOUT_MS` | no | 20000 | Gemini request timeout |

## Safety rules built in

- The key stays on the server (sent in the `x-goog-api-key` header, never in a URL or the browser).
- Same-origin `POST` only; 32 KB body limit; 500-character messages; testing notice must be accepted.
- Redis down → the assistant refuses (fails closed) so Gemini is never used without limits.
- Gemini 429 (free quota used up) → friendly "busy" message. There is no paid fallback.
- At most 3 tool rounds per message.
- Nothing is stored except anonymous counters (`mc:chat:*` keys, expire after 2 days).
  Logs record only error types, never message text or IPs.
