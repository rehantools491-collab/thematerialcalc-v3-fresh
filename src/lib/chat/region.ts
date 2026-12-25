// Where the chatbot is offered. Google's Gemini API terms allow only Paid Services for apps made
// available to users in the European Economic Area, Switzerland or the United Kingdom. The chatbot
// uses the free tier, so it is not offered there. The rest of the website is not affected.
//
// The country comes from Vercel's x-vercel-ip-country header (set by Vercel at its edge).
// A VPN can get around this, so the Privacy Policy also states where the assistant is not offered.

// EU member states (27)
const EU = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'];
// EU regions that have their own country codes (French outermost regions, Åland)
const EU_REGIONS = ['GF', 'GP', 'MQ', 'RE', 'YT', 'MF', 'AX'];
// Rest of the EEA, Switzerland, the United Kingdom, and places tied to the UK (to be safe)
const OTHERS = ['IS', 'LI', 'NO', 'CH', 'GB', 'GI', 'JE', 'GG', 'IM'];

export const NOT_OFFERED_IN: ReadonlySet<string> = new Set([...EU, ...EU_REGIONS, ...OTHERS]);

/**
 * Whether the chatbot may be offered for this request. On Vercel the country header is always
 * present; if it is missing there, the answer is no (fail closed). Locally (no VERCEL env) a
 * missing header is allowed so development and tests still work.
 */
export function offeredHere(headers: Headers, env: Record<string, string | undefined>): boolean {
  const country = (headers.get('x-vercel-ip-country') ?? '').trim().toUpperCase();
  if (!country) return env.VERCEL !== '1';
  return !NOT_OFFERED_IN.has(country);
}
