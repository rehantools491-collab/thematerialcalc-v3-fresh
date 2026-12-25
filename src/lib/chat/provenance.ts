// "Never guess" guard. Before a calculator runs, every value Gemini passes must have been given
// by the visitor in their own messages: the number itself, and the exact unit (ft, in, m, cm, mm…).
// Values Gemini assumed (1 slab, 10% waste), converted itself (3 m → 9.84 ft) or put in the wrong
// unit (100 mm passed as 100 cm) are refused, and Gemini is told to ask the visitor instead.
import { isMeasurement, UNIT_PATTERNS, type AnyUnit } from './units.ts';

export interface Conversation {
  userTexts: string[];   // the visitor's messages, oldest first
  lastAssistant: string; // the assistant message the visitor last replied to ('' if none)
}

const NUMBER_WORDS: Record<string, number> = {
  zero: 0, one: 1, single: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18,
  nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100,
};

/** Every number written in the text, as digits (1,000 → 1000; -2 → -2) or as a word (two → 2). */
export function numbersIn(text: string): Set<number> {
  const t = text.toLowerCase().replace(/(\d),(?=\d{3}\b)/g, '$1');
  const out = new Set<number>();
  for (const m of t.matchAll(/-?\d+(?:\.\d+)?/g)) out.add(Number(m[0]));
  for (const m of t.matchAll(/[a-z]+/g)) if (m[0] in NUMBER_WORDS) out.add(NUMBER_WORDS[m[0]]);
  return out;
}

/** Numbers written as a percent: "10%", "10 %", "15 percent", "five percent". */
export function percentsIn(text: string): Set<number> {
  const t = text.toLowerCase();
  const out = new Set<number>();
  for (const m of t.matchAll(/(-?\d+(?:\.\d+)?)\s*(?:%|percent\b|per cent\b)/g)) out.add(Number(m[1]));
  for (const m of t.matchAll(/\b([a-z]+)\s+(?:percent|per cent)\b/g)) if (m[1] in NUMBER_WORDS) out.add(NUMBER_WORDS[m[1]]);
  return out;
}

/** Unit systems the visitor mentioned. A bare "in" is not counted (it is usually the English word). */
export function unitSystemsIn(text: string): Set<'imperial' | 'metric'> {
  const t = text.toLowerCase();
  const out = new Set<'imperial' | 'metric'>();
  if (/\b(feet|foot|ft|inch|inches|imperial|cu\.? ?ft|cubic f(ee|oo)t)\b/.test(t) || /\d\s*(in\b|["'″′])/.test(t)) out.add('imperial');
  if (/\b(met(er|re)s?|centimet(er|re)s?|cm|mm|millimet(er|re)s?|metric|m³|m3)\b/.test(t) || /\d\s*m\b/.test(t)) out.add('metric');
  return out;
}

const AFFIRM = /\b(yes|yeah|yep|yup|sure|ok|okay|fine|default|standard|usual|recommended|go ahead|sounds good|that works)\b/;
const NO_WASTE = /\b(no waste|without waste|zero waste|no extra|none|0 ?%)\b/;
const PRICE_WORDS: [RegExp, number][] = [[/\blow\b/, 125], [/\baverage\b/, 150], [/\bhigh\b/, 175]];

const PLAIN_FIELDS = [
  'slabs', 'count', 'waste_percent', 'price_per_cubic_yard', 'delivery_fee', 'labor_per_sqft',
  'price_40lb', 'price_50lb', 'price_60lb', 'price_80lb',
] as const;
const MEASURE_FIELDS = ['length', 'width', 'depth', 'thickness', 'diameter', 'volume', 'area'] as const;

// Units in the order they are tried after a number ("100 mm" must not also read as "100 m").
const UNIT_AFTER_NUMBER: [AnyUnit, RegExp][] = [
  ['sq_ft', /^\s*(sq\.?\s*ft|square\s*f(ee|oo)t|ft²|ft2)/], ['sq_yd', /^\s*(sq\.?\s*yd|square\s*yards?)/],
  ['sq_m', /^\s*(sq\.?\s*m\b|square\s*met(er|re)s?|m²|m2\b)/], ['cu_ft', /^\s*(cu\.?\s*ft|cubic\s*f(ee|oo)t|ft³|ft3)/],
  ['cu_yd', /^\s*(cu\.?\s*yd|cubic\s*yards?|yd³|yd3)/], ['m3', /^\s*(m³|m3\b|cubic\s*met(er|re)s?|cu\.?\s*m\b)/],
  ['mm', /^\s*(mm\b|millimet(er|re)s?)/], ['cm', /^\s*(cm\b|centimet(er|re)s?)/], ['m', /^\s*(m\b|met(er|re)s?)/],
  ['in', /^\s*(in\b(?!\s+[a-z])|inch(es)?|")/], ['ft', /^\s*(ft\b|feet|foot|')/], ['yd', /^\s*(yd|yds|yards?)\b/],
];

/** Units written directly after this number anywhere in the text (e.g. "100 mm" → mm). */
export function unitsAfter(text: string, value: number): Set<AnyUnit> {
  const t = text.toLowerCase().replace(/(\d),(?=\d{3}\b)/g, '$1');
  const out = new Set<AnyUnit>();
  for (const m of t.matchAll(/-?\d+(?:\.\d+)?/g)) {
    if (Number(m[0]) !== value) continue;
    const rest = t.slice((m.index ?? 0) + m[0].length);
    const hit = UNIT_AFTER_NUMBER.find(([, re]) => re.test(rest));
    if (hit) out.add(hit[0]);
  }
  return out;
}

const MATERIAL_WORDS: Record<string, RegExp> = {
  loose: /\b(gravel|rock|pea ?gravel|river ?rock|stone)\b/,
  base: /\b(base|crushed|road ?base|compacted)\b/,
  fill: /\bfill\b/,
  topsoil: /\btop ?soil\b/,
  clayDry: /\bdry\b[^.]*\bclay\b|\bclay\b[^.]*\bdry\b/,
  clayWet: /\bwet\b[^.]*\bclay\b|\bclay\b[^.]*\bwet\b/,
};

/** Names of the arguments the visitor did not give. Empty = all values came from the visitor. */
export function notGivenByVisitor(args: Record<string, unknown>, conv: Conversation): string[] {
  const all = conv.userTexts.join('\n');
  const lower = all.toLowerCase();
  const latest = (conv.userTexts[conv.userTexts.length - 1] ?? '').toLowerCase();
  const assistant = conv.lastAssistant.toLowerCase();
  const nums = numbersIn(all);
  const missing: string[] = [];

  for (const field of PLAIN_FIELDS) {
    const v = args[field];
    if (typeof v !== 'number' || !Number.isFinite(v)) continue; // absent or invalid: the calculator check handles it
    if (field === 'waste_percent') {
      // Waste must be written as a percent by the visitor ("10%", "15 percent"), so a "10" from
      // "10 by 12" is never read as 10% waste.
      if (percentsIn(all).has(v)) continue;
      if (v === 0 && NO_WASTE.test(lower)) continue;
      if (AFFIRM.test(latest) && percentsIn(assistant).has(v)) continue; // "yes" to a waste % the assistant offered
      missing.push(field);
      continue;
    }
    if (nums.has(v)) continue;
    if (field === 'price_per_cubic_yard' && PRICE_WORDS.some(([re, price]) => price === v && re.test(latest) && numbersIn(assistant).has(v))) continue;
    missing.push(field);
  }

  for (const field of MEASURE_FIELDS) {
    const m = args[field];
    if (m === undefined || m === null || !isMeasurement(m)) continue; // shape errors: the tool check handles it
    const v = m.value, unit = m.unit as AnyUnit;
    if (typeof v !== 'number' || !Number.isFinite(v)) continue;
    if (!nums.has(v)) { missing.push(field); continue; }
    if (!(unit in UNIT_PATTERNS) || !UNIT_PATTERNS[unit].test(lower)) { missing.push(`${field} unit`); continue; }
    // The number was written with a different unit and never with this one: "100 mm" passed as cm.
    const after = unitsAfter(all, v);
    if (after.size > 0 && !after.has(unit)) missing.push(`${field} unit`);
  }

  // The visitor wrote a negative value (-10) and Gemini passed it without the sign: refuse, so the
  // calculator sees the value as written and gives the page message (found in the live test, 24 Dec).
  const negatives = negativesNotCorrected(conv.userTexts);
  if (negatives.size > 0) {
    const passed = [...PLAIN_FIELDS.map((f) => args[f]), ...MEASURE_FIELDS.map((f) => (isMeasurement(args[f]) ? (args[f] as { value: unknown }).value : undefined))]
      .filter((v): v is number => typeof v === 'number');
    for (const n of negatives) if (passed.includes(n) && !passed.includes(-n)) missing.push(`sign of ${n} (the visitor wrote -${n})`);
  }

  const material = args.material;
  if (typeof material === 'string' && material in MATERIAL_WORDS && !MATERIAL_WORDS[material].test(lower)) missing.push('material');
  return missing;
}

/** Negative numbers the visitor wrote ("-10") and did not later restate as positive. */
export function negativesNotCorrected(userTexts: string[]): Set<number> {
  const out = new Set<number>();
  userTexts.forEach((t, i) => {
    for (const m of t.replace(/(\d),(?=\d{3}\b)/g, '$1').matchAll(/(^|[^\w.])-\s?(\d+(?:\.\d+)?)/g)) {
      const n = Number(m[2]);
      const later = userTexts.slice(i + 1).some((u) => numbersIn(u).has(n));
      if (!later) out.add(n);
    }
  });
  return out;
}

/**
 * Numbers in Gemini's reply that came from nowhere verified: not written by the visitor, not in an
 * earlier reply of this conversation, not in a calculator result or calculator message of this turn.
 * Found in the live test (24 Dec): Gemini wrote its own bag counts (51, 67) without running a calculator.
 */
export function unverifiedNumbers(reply: string, sources: string[]): number[] {
  const clean = (t: string) => t.toLowerCase().replace(/\b(m|yd|ft|cu|sq|in)[23]\b/g, '$1').replace(/[²³]/g, '');
  const allowed = new Set<number>([0, 1, 5, 10, 15, 18, 40, 50, 60, 80, 125, 150, 175]);
  for (const src of sources) for (const n of numbersIn(clean(src))) { allowed.add(n); allowed.add(Math.abs(n)); }
  return [...numbersIn(clean(reply))].map(Math.abs).filter((n) => !allowed.has(n));
}

export function notGivenMessage(fields: string[]): string {
  return `These values were not given by the visitor: ${fields.join(', ')}. Ask the visitor for them in plain words (for a unit, ask which unit the visitor's measurement is in, e.g. feet, inches, metres, centimetres or millimetres). Do not assume, default or convert any value.`;
}
