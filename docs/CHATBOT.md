# MaterialCalc AI assistant (testing preview)

The assistant answers construction-material questions in chat. Google Gemini (free tier) understands
the question and chooses a calculator; the numbers always come from the site's own calculator
functions (`src/lib/concreteInputs.ts`, `src/lib/calculations.ts`, `src/lib/materialCalcs.ts`).

**Status:** Vercel Preview only. It is switched off everywhere unless the settings below are set.
Do not enable it in Production before the compliance review is done.

## How it works

1. The visitor opens the chat button (its code loads only then) and accepts the testing notice.
2. On opening, the browser asks `GET /api/chat/` for the visitor's real allowance (this counts
   nothing), then sends the conversation (text only) to `POST /api/chat/`.
3. The server checks the request, then the visitor's limits in Upstash Redis (hashed IP).
4. Gemini (`generateContent` with function calling) either asks for a missing value or calls one
   of 8 tools: `concrete_volume`, `slab_concrete`, `footing_concrete`, `concrete_cost`, `concrete_bags`,
   `gravel_estimate`, `dirt_estimate`, `asphalt_estimate`. Each measurement is passed as
   `{ value, unit }` exactly as the visitor wrote it (ft, in, yd, m, cm, mm); the server converts with
   exact factors (`src/lib/chat/units.ts`). Values or units the visitor did not write are refused
   (`src/lib/chat/provenance.ts`).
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
- A message that gets no answer (site cap, Gemini error, Redis error) is given back to the visitor.
  The site counter is given back only when Google refused the call before doing any work.
- Error replies carry a `scope`: `visitor_minute`, `visitor_day`, `site`, `gemini_quota` or `service`,
  plus `resetsAt` (midnight US Pacific). The widget shows the reset time in the visitor's time zone.
- The site cap is checked before the visitor's message is counted.
- At most 3 tool rounds per message.
- Nothing is stored except anonymous counters (`mc:chat:*` keys, expire after 2 days).
  Logs record only the kind of refusal or error (`chat_refused`), never message text, IPs or hashes.

## Region and privacy

- Not offered in the EEA, Switzerland or the UK (Gemini free-tier terms): `src/lib/chat/region.ts`
  reads Vercel's `x-vercel-ip-country`. The API refuses those countries (403 `region`) and the
  launcher is shown only after `GET /api/chat/?region=1` says `{ offered: true }`.
- The Privacy Policy gets an "AI Assistant" section (and a new "Last updated" date) only when
  `NEXT_PUBLIC_CHAT_ENABLED=true`. With the chatbot off, the page is identical to before.
  The footer is unchanged.

## Bot protection (Vercel BotID, Basic, free)

- `src/instrumentation-client.ts` runs `initBotId()` for `POST /api/chat/` only when
  `NEXT_PUBLIC_CHAT_ENABLED=true` (otherwise no BotID code is loaded).
- `src/app/api/chat/route.ts` passes `checkBotId()` to the handler; requests flagged as bots, or a
  failing check, get 403 `bot` before Redis or Gemini. GET (allowance, region) is not checked.
- Measured: +2.3 KB gzip; Lighthouse median unchanged (91 vs 91, same local setup).
