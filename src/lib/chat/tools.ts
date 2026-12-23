// Calculator tools the chatbot may call. Gemini only chooses a tool and copies the visitor's
// measurements, each with the unit the visitor used. Every number comes from the same functions
// and input checks the calculator pages use. Nothing here has its own formula.
import { concreteFromInput, slabFromInput, footingFromInput, costFromInput, bagsFromInput, type Outcome } from '../concreteInputs.ts';
import { formatNumber, formatCurrency } from '../calculations.ts';
import { calcAsphalt, calcDirt, calcGravel, ASPHALT_DENSITY, DIRT_MATERIALS, GRAVEL_MATERIALS, type DirtMaterial, type GravelMaterial } from '../materialCalcs.ts';
import { rangeError, percentError } from '../validators.ts';
import { LENGTH_FT, AREA_FT2, ASPHALT_THICKNESS_IN, GRAVEL_DEPTH_IN, DIRT_DEPTH_FT } from '../materialLimits.ts';
import { notGivenByVisitor, notGivenMessage, type Conversation } from './provenance.ts';
import { toFeet, toInches, toSqFt, toCuFt, isMeasurement, isMetricUnit, LENGTH_UNITS, AREA_UNITS, VOLUME_UNITS, type Measurement } from './units.ts';

export const WASTE_OPTIONS_PERCENT = [0, 5, 10, 15] as const;

// ── Declarations sent to Gemini (OpenAPI subset used by function calling) ──

const length = (description: string) => ({
  type: 'object',
  description: `${description}. Copy the number and its unit exactly as the visitor wrote them; never convert.`,
  properties: {
    value: { type: 'number', description: 'The number the visitor gave' },
    unit: { type: 'string', enum: [...LENGTH_UNITS], description: 'The unit the visitor wrote: ft, in, yd, m, cm or mm' },
  },
  required: ['value', 'unit'],
});
const area = {
  type: 'object',
  description: 'Known area, instead of length and width. Copy the number and unit exactly; never convert.',
  properties: { value: { type: 'number' }, unit: { type: 'string', enum: [...AREA_UNITS], description: 'sq_ft, sq_yd or sq_m' } },
  required: ['value', 'unit'],
};
const volume = {
  type: 'object',
  description: 'Known concrete volume. Copy the number and unit exactly; never convert.',
  properties: { value: { type: 'number' }, unit: { type: 'string', enum: [...VOLUME_UNITS], description: 'cu_ft, cu_yd or m3' } },
  required: ['value', 'unit'],
};
const concreteWaste = { type: 'number', description: 'Extra concrete for waste, in percent: 0, 5, 10 or 15 (the page options). Ask the visitor; 10 is the page default.' };
const materialWaste = { type: 'number', description: 'Waste allowance in percent, 0 to 50. Ask the visitor; 10 is the page default.' };

export const TOOL_DECLARATIONS = [
  {
    name: 'concrete_volume',
    description: 'Concrete volume for one rectangular pour (Concrete Calculator, /): cubic yards, cubic feet, cubic metres, with waste.',
    parameters: { type: 'object', properties: { length: length('Length'), width: length('Width'), depth: length('Depth or thickness'), waste_percent: concreteWaste }, required: ['length', 'width', 'depth', 'waste_percent'] },
  },
  {
    name: 'slab_concrete',
    description: 'Concrete for one or more identical slabs: volume with waste, area, 80 lb and 60 lb bags (Concrete Slab Calculator).',
    parameters: { type: 'object', properties: { length: length('Slab length'), width: length('Slab width'), thickness: length('Slab thickness'), slabs: { type: 'integer', description: 'Number of identical slabs (whole number, 1 or more). Ask the visitor.' }, waste_percent: concreteWaste }, required: ['length', 'width', 'thickness', 'slabs', 'waste_percent'] },
  },
  {
    name: 'footing_concrete',
    description: 'Concrete for rectangular footings or round piers (Concrete Footing Calculator). Rectangular needs length, width, depth; cylindrical needs diameter, depth.',
    parameters: { type: 'object', properties: { shape: { type: 'string', enum: ['rectangular', 'cylindrical'] }, length: length('Footing length (rectangular)'), width: length('Footing width (rectangular)'), diameter: length('Pier diameter (cylindrical)'), depth: length('Depth'), count: { type: 'integer', description: 'Number of identical footings (whole number, 1 or more). Ask the visitor.' }, waste_percent: concreteWaste }, required: ['shape', 'depth', 'count', 'waste_percent'] },
  },
  {
    name: 'concrete_cost',
    description: 'Ready-mix concrete cost for a rectangular pour: material, delivery, optional labor, total, cost per sq ft (Concrete Cost Calculator).',
    parameters: { type: 'object', properties: { length: length('Length'), width: length('Width'), depth: length('Depth'), waste_percent: concreteWaste, price_per_cubic_yard: { type: 'number', description: 'US dollars per cubic yard. Ask the visitor; the page offers $125, $150 (average), $175.' }, delivery_fee: { type: 'number', description: 'US dollars, optional' }, labor_per_sqft: { type: 'number', description: 'US dollars per square foot, optional' } }, required: ['length', 'width', 'depth', 'waste_percent', 'price_per_cubic_yard'] },
  },
  {
    name: 'concrete_bags',
    description: 'Number of 40, 50, 60 and 80 lb premix concrete bags (Concrete Bags Calculator). Give a known volume, or length, width and depth.',
    parameters: { type: 'object', properties: { volume, length: length('Length'), width: length('Width'), depth: length('Depth'), waste_percent: concreteWaste, price_40lb: { type: 'number' }, price_50lb: { type: 'number' }, price_60lb: { type: 'number' }, price_80lb: { type: 'number' } }, required: ['waste_percent'] },
  },
  {
    name: 'gravel_estimate',
    description: 'Gravel or crushed stone for a rectangular area or a known area (Gravel Calculator): cubic yards, tons, 0.5 cu ft bags.',
    parameters: { type: 'object', properties: { material: { type: 'string', enum: ['loose', 'base'], description: 'loose = gravel/rock (loose); base = crushed stone base (compacted). Ask the visitor.' }, length: length('Length'), width: length('Width'), area, depth: length('Depth'), waste_percent: materialWaste }, required: ['material', 'depth', 'waste_percent'] },
  },
  {
    name: 'dirt_estimate',
    description: "Fill dirt, topsoil or clay to order for a rectangular area or a known area (Dirt Calculator), with the page's compaction allowance: cubic yards, tons, 10 yd³ truckloads.",
    parameters: { type: 'object', properties: { material: { type: 'string', enum: ['fill', 'topsoil', 'clayDry', 'clayWet'], description: 'fill dirt, topsoil, dry clay or wet clay. Ask the visitor.' }, length: length('Length'), width: length('Width'), area, depth: length('Finished depth'), waste_percent: materialWaste }, required: ['material', 'depth', 'waste_percent'] },
  },
  {
    name: 'asphalt_estimate',
    description: "Hot mix asphalt for a rectangular area or a known area (Asphalt Calculator): tons or tonnes to order and volume, at the page's standard density.",
    parameters: { type: 'object', properties: { length: length('Length'), width: length('Width'), area, thickness: length('Compacted thickness'), waste_percent: materialWaste }, required: ['thickness', 'waste_percent'] },
  },
] as const;

export type ToolName = (typeof TOOL_DECLARATIONS)[number]['name'];

// ── Results ──

export interface ResultCard {
  tool: ToolName;
  title: string;
  rows: [string, string][];
  link: { label: string; href: string };
  note?: string;
}

export type ToolOutcome =
  | { ok: true; card: ResultCard; forModel: Record<string, unknown> }
  | { ok: false; forModel: { ok: false; error: string; field?: string } };

type Args = Record<string, unknown>;

const n2 = (x: number) => formatNumber(x);
const present = (v: unknown) => v !== undefined && v !== null && v !== '';
const isStr = (x: unknown): x is string => typeof x === 'string';
const fail = (error: string, field?: string): ToolOutcome => ({ ok: false, forModel: { ok: false, error, field } });
/** Measurement errors start with the field name ("length: …"); keep it as the error's field. */
const failM = (error: string): ToolOutcome => fail(error, /^(length|width|depth|thickness|diameter|volume|area)\b/.exec(error)?.[1]);

function modelPayload(card: ResultCard, a: Args): Record<string, unknown> {
  return { ok: true, calculator: card.title, inputs_used: a, results: Object.fromEntries(card.rows), calculator_page: card.link.href, note: card.note };
}

function fromOutcome<T>(o: Outcome<T>, build: (r: T) => ToolOutcome): ToolOutcome {
  return o.ok ? build(o.result) : fail(o.error.message, o.error.field);
}

/** A measurement checked for shape: undefined if absent (the shared checks then ask for it), or an error. */
function measure(a: Args, key: string, allowed: readonly string[]): Measurement | string | undefined {
  const v = a[key];
  if (v === undefined || v === null) return undefined;
  if (!isMeasurement(v)) return `${key} must be a number with its unit, e.g. {"value": 10, "unit": "ft"}.`;
  if (!allowed.includes(String(v.unit))) return `${key}: unit "${String(v.unit)}" is not supported. Use one of ${allowed.join(', ')}.`;
  if (typeof v.value !== 'number' || !Number.isFinite(v.value)) return `${key}: the value must be a number.`;
  return v;
}
/** Length converted to feet / inches with exact factors; a string is an error. */
function ft(a: Args, key: string): number | string | undefined {
  const m = measure(a, key, LENGTH_UNITS);
  return m !== undefined && !isStr(m) ? toFeet(m) : m;
}
function inch(a: Args, key: string): number | string | undefined {
  const m = measure(a, key, LENGTH_UNITS);
  return m !== undefined && !isStr(m) ? toInches(m) : m;
}
const metricUsed = (a: Args) => Object.values(a).some((v) => isMeasurement(v) && isMetricUnit(v.unit));
const metricNote = (page: string) => `Metric input was converted with exact factors (1 ft = 0.3048 m, 1 in = 2.54 cm), as the ${page} page works in feet and inches.`;

function concreteWastePct(a: Args): number | null {
  const w = a.waste_percent;
  return typeof w === 'number' && (WASTE_OPTIONS_PERCENT as readonly number[]).includes(w) ? w / 100 : null;
}
const WASTE_ERROR = 'waste_percent must be 0, 5, 10 or 15. Ask the visitor which they want (10 is the page default).';

// ── Concrete tools (shared Phase 1.5 functions) ──

function runConcreteVolume(a: Args): ToolOutcome {
  const w = concreteWastePct(a); if (w === null) return fail(WASTE_ERROR, 'waste_percent');
  const L = ft(a, 'length'), W = ft(a, 'width'), D = inch(a, 'depth');
  for (const x of [L, W, D]) if (isStr(x)) return failM(x);
  return fromOutcome(concreteFromInput({ length: L as number | undefined, width: W as number | undefined, depth: D as number | undefined, unit: 'imperial', waste: w }), (r) => {
    const rows: [string, string][] = [['Volume', `${n2(r.cubicYards)} yd³`], ['Cubic feet', `${n2(r.cubicFeet)} ft³`], ['Cubic metres', `${n2(r.cubicMeters)} m³`]];
    if (w > 0) rows.push([`With ${w * 100}% waste`, `${n2(r.withWaste.cubicYards)} yd³ (${n2(r.withWaste.cubicMeters)} m³)`]);
    const card: ResultCard = { tool: 'concrete_volume', title: 'Concrete Calculator', rows, link: { label: 'Open the Concrete Calculator', href: '/' } };
    return { ok: true, card, forModel: modelPayload(card, a) };
  });
}

function runSlab(a: Args): ToolOutcome {
  const w = concreteWastePct(a); if (w === null) return fail(WASTE_ERROR, 'waste_percent');
  if (!present(a.slabs)) return fail('slabs is required: ask the visitor how many slabs.', 'count');
  const L = ft(a, 'length'), W = ft(a, 'width'), T = inch(a, 'thickness');
  for (const x of [L, W, T]) if (isStr(x)) return failM(x);
  const slabs = typeof a.slabs === 'number' ? a.slabs : String(a.slabs);
  return fromOutcome(slabFromInput({ length: L as number | undefined, width: W as number | undefined, thickness: T as number | undefined, count: slabs, unit: 'imperial', waste: w }), (r) => {
    const t = r.totals;
    const rows: [string, string][] = [
      [`Concrete with ${w * 100}% waste`, `${n2(t.cubicYards)} yd³`],
      ['Same in m³ / ft³', `${n2(t.cubicMeters)} m³ · ${n2(t.cubicFeet)} ft³`],
      ['Slabs', String(r.totalSlabs)],
      ['Total area', `${n2(t.areaSqFt)} sq ft (${n2(t.areaSqM)} m²)`],
      ['80 lb bags', `~${r.bags80}`],
      ['60 lb bags', `~${r.bags60}`],
    ];
    const card: ResultCard = { tool: 'slab_concrete', title: 'Concrete Slab Calculator', rows, link: { label: 'Open the Slab Calculator', href: '/concrete-slab-calculator/' } };
    return { ok: true, card, forModel: modelPayload(card, a) };
  });
}

function runFooting(a: Args): ToolOutcome {
  const w = concreteWastePct(a); if (w === null) return fail(WASTE_ERROR, 'waste_percent');
  const shape = a.shape === 'rectangular' || a.shape === 'cylindrical' ? a.shape : null;
  if (!shape) return fail('shape must be "rectangular" or "cylindrical". Ask the visitor.', 'shape');
  // The footing page works in ft (length) and inches (width, diameter, depth).
  const L = ft(a, 'length'), W = inch(a, 'width'), DIA = inch(a, 'diameter'), D = inch(a, 'depth');
  for (const x of [L, W, DIA, D]) if (isStr(x)) return failM(x);
  const count = typeof a.count === 'number' ? a.count : a.count === undefined || a.count === null ? undefined : String(a.count);
  const o = footingFromInput({ shape, length: L as number | undefined, width: W as number | undefined, diameter: DIA as number | undefined, depth: D as number | undefined, count, waste: w });
  return fromOutcome(o, (r) => {
    const rows: [string, string][] = [
      ['Per footing', `${n2(r.volumePerFooting.cuYd)} yd³`],
      ['Total', `${n2(r.totalVolume.cuYd)} yd³`],
      [`With ${w * 100}% waste`, `${n2(r.withWaste.cuYd)} yd³ (${n2(r.withWaste.cuM)} m³)`],
      ['80 lb bags', `~${r.bags80}`], ['60 lb bags', `~${r.bags60}`], ['40 lb bags', `~${r.bags40}`],
    ];
    const card: ResultCard = { tool: 'footing_concrete', title: 'Concrete Footing Calculator', rows, link: { label: 'Open the Footing Calculator', href: '/concrete-footing-calculator/' }, note: metricUsed(a) ? metricNote('footing') : undefined };
    return { ok: true, card, forModel: modelPayload(card, a) };
  });
}

function runCost(a: Args): ToolOutcome {
  const w = concreteWastePct(a); if (w === null) return fail(WASTE_ERROR, 'waste_percent');
  if (!present(a.price_per_cubic_yard)) return fail('price_per_cubic_yard is required: ask the visitor (the page presets are $125, $150 and $175).', 'price');
  const L = ft(a, 'length'), W = ft(a, 'width'), D = inch(a, 'depth');
  for (const x of [L, W, D]) if (isStr(x)) return failM(x);
  const money = (v: unknown) => (typeof v === 'number' ? v : present(v) ? String(v) : '');
  const laborOn = present(a.labor_per_sqft);
  const o = costFromInput({ length: L as number | undefined, width: W as number | undefined, depth: D as number | undefined, waste: w, pricePerYard: money(a.price_per_cubic_yard), delivery: money(a.delivery_fee), laborPerSqFt: laborOn ? money(a.labor_per_sqft) : '', laborOn });
  return fromOutcome(o, (r) => {
    const rows: [string, string][] = [['Concrete volume', `${n2(r.cubicYardsWithWaste)} yd³`], ['Material cost', formatCurrency(r.materialCost)], ['Delivery fee', formatCurrency(r.deliveryCost)]];
    if (laborOn) rows.push(['Labor cost', formatCurrency(r.laborCost)]);
    rows.push(['Total estimated cost', formatCurrency(r.totalCost)], ['Cost per square foot', formatCurrency(r.costPerSqFt)]);
    const card: ResultCard = { tool: 'concrete_cost', title: 'Concrete Cost Calculator', rows, link: { label: 'Open the Cost Calculator', href: '/concrete-cost-calculator/' }, note: metricUsed(a) ? metricNote('cost') : undefined };
    return { ok: true, card, forModel: modelPayload(card, a) };
  });
}

function runBags(a: Args): ToolOutcome {
  const w = concreteWastePct(a); if (w === null) return fail(WASTE_ERROR, 'waste_percent');
  const money = (v: unknown) => (typeof v === 'number' ? v : present(v) ? String(v) : '');
  const prices = { 40: money(a.price_40lb), 50: money(a.price_50lb), 60: money(a.price_60lb), 80: money(a.price_80lb) };
  let o;
  if (present(a.volume)) {
    const m = measure(a, 'volume', VOLUME_UNITS); if (isStr(m)) return failM(m);
    o = bagsFromInput({ mode: 'volume', volume: m ? toCuFt(m) : undefined, waste: w, prices });
  } else {
    if (!present(a.length) && !present(a.width) && !present(a.depth)) return fail('Give either volume, or length, width and depth. Ask the visitor.', 'volume');
    const L = ft(a, 'length'), W = ft(a, 'width'), D = inch(a, 'depth');
    for (const x of [L, W, D]) if (isStr(x)) return failM(x);
    o = bagsFromInput({ mode: 'dimensions', length: L as number | undefined, width: W as number | undefined, depth: D as number | undefined, waste: w, prices });
  }
  return fromOutcome(o, (r) => {
    const rows: [string, string][] = [['Volume with waste', `${n2(r.cubicFeet)} cu ft (${n2(r.cubicYards)} yd³)`]];
    r.bags.forEach((b, i) => {
      const cost = b.estimatedCost === null ? '' : `, ${formatCurrency(b.estimatedCost)}`;
      const best = i === r.bestValueIndex && b.estimatedCost !== null ? ' (best value)' : '';
      rows.push([`${b.label} bags`, `${b.bagsNeeded}${cost}${best}`]);
    });
    const card: ResultCard = { tool: 'concrete_bags', title: 'Concrete Bags Calculator', rows, link: { label: 'Open the Bags Calculator', href: '/concrete-bags-calculator/' }, note: metricUsed(a) ? 'Metric input was converted to cubic feet with exact factors, as the bags page uses cubic feet.' : undefined };
    return { ok: true, card, forModel: modelPayload(card, a) };
  });
}

// ── Material tools (Phase 3 functions; same input ranges and messages as the pages) ──

/** Area in ft² from length × width or a known area, checked with the page ranges. */
function areaOf(a: Args): number | string {
  if (present(a.area)) {
    const m = measure(a, 'area', AREA_UNITS); if (isStr(m)) return m;
    const A = toSqFt(m as Measurement);
    const e = rangeError(A, AREA_FT2.min, AREA_FT2.max, { unit: 'sq ft', decimals: 1 });
    return e ? `area: ${e}` : A;
  }
  const L = ft(a, 'length'), W = ft(a, 'width');
  if (isStr(L)) return L;
  if (isStr(W)) return W;
  for (const [k, v] of [['length', L], ['width', W]] as const) {
    const e = rangeError(v ?? NaN, LENGTH_FT.min, LENGTH_FT.max, { unit: 'ft' });
    if (e) return `${k}: ${e === 'Enter a value' ? 'missing; ask the visitor (or for a known area)' : e}`;
  }
  return (L as number) * (W as number);
}

function materialWastePct(a: Args): number | string {
  const w = typeof a.waste_percent === 'number' ? a.waste_percent : NaN;
  const e = percentError(w);
  return e ? `waste_percent: ${e === 'Enter a value' ? 'missing; ask the visitor (10 is the page default)' : e}` : w;
}

function runGravel(a: Args): ToolOutcome {
  const material = a.material === 'loose' || a.material === 'base' ? (a.material as GravelMaterial) : null;
  if (!material) return fail('material must be "loose" (gravel/rock) or "base" (crushed stone base). Ask the visitor.', 'material');
  const A = areaOf(a); if (isStr(A)) return failM(A);
  const D = inch(a, 'depth'); if (isStr(D)) return failM(D);
  const de = rangeError(D ?? NaN, GRAVEL_DEPTH_IN.min, GRAVEL_DEPTH_IN.max, { unit: 'in', decimals: 1 }); if (de) return fail(`depth: ${de}`, 'depth');
  const w = materialWastePct(a); if (isStr(w)) return fail(w, 'waste_percent');
  const density = GRAVEL_MATERIALS[material].density as number;
  const r = calcGravel({ areaFt2: A, depthIn: D as number, density, waste: w / 100, bagFt3: 0.5 });
  const rows: [string, string][] = [
    ['Order about', `${n2(r.orderYd3)} cubic yards (${n2(r.tons)} tons)`],
    ['Cubic metres with waste', `${n2(r.orderM3)} m³ (${n2(r.tonnes)} tonnes)`],
    ['Net volume before waste', `${n2(r.netYd3)} yd³ (${n2(r.netM3)} m³)`],
    ['Bags (0.5 ft³)', r.bags.toLocaleString('en-US')],
    ['1 cubic yard covers', `${formatNumber(r.coverageFt2PerYd3, 0)} ft² at this depth`],
  ];
  const card: ResultCard = { tool: 'gravel_estimate', title: 'Gravel Calculator', rows, link: { label: 'Open the Gravel Calculator', href: '/gravel-calculator/' }, note: `${GRAVEL_MATERIALS[material].label}, ${w}% waste, page density ${density} lb/ft³.` };
  return { ok: true, card, forModel: modelPayload(card, a) };
}

function runDirt(a: Args): ToolOutcome {
  const material = ['fill', 'topsoil', 'clayDry', 'clayWet'].includes(String(a.material)) ? (a.material as DirtMaterial) : null;
  if (!material) return fail('material must be fill, topsoil, clayDry or clayWet. Ask the visitor.', 'material');
  const A = areaOf(a); if (isStr(A)) return failM(A);
  const D = ft(a, 'depth'); if (isStr(D)) return failM(D);
  const de = rangeError(D ?? NaN, DIRT_DEPTH_FT.min, DIRT_DEPTH_FT.max, { unit: 'ft', decimals: 2 });
  if (de) return fail(`depth: ${de.startsWith('Enter') ? 'Enter 0.5 in to 50 ft' : de}`, 'depth');
  const w = materialWastePct(a); if (isStr(w)) return fail(w, 'waste_percent');
  const m = DIRT_MATERIALS[material];
  const r = calcDirt({ areaFt2: A, depthFt: D as number, density: m.density as number, compaction: m.compaction, waste: w / 100, truckYd3: 10 });
  const rows: [string, string][] = [
    ['Order about', `${n2(r.orderYd3)} cubic yards (${n2(r.orderM3)} m³)`],
    ['Weight', `${n2(r.tons)} tons (${n2(r.tonnes)} tonnes)`],
    ['Truckloads (10 yd³ each)', r.trucks.toLocaleString('en-US')],
    ['Volume of the space', `${n2(r.inPlaceYd3)} yd³ (${n2(r.inPlaceM3)} m³)`],
  ];
  const card: ResultCard = { tool: 'dirt_estimate', title: 'Dirt Calculator', rows, link: { label: 'Open the Dirt Calculator', href: '/dirt-calculator/' }, note: `${m.label}: loose volume to order, with ${m.compaction * 100}% compaction (a planning estimate) and ${w}% waste.` };
  return { ok: true, card, forModel: modelPayload(card, a) };
}

function runAsphalt(a: Args): ToolOutcome {
  const A = areaOf(a); if (isStr(A)) return failM(A);
  const T = inch(a, 'thickness'); if (isStr(T)) return failM(T);
  const te = rangeError(T ?? NaN, ASPHALT_THICKNESS_IN.min, ASPHALT_THICKNESS_IN.max, { unit: 'in', decimals: 1 });
  if (te) return fail(`thickness: ${te.startsWith('Enter 0.5') ? 'Most paving is under 12 in. Enter 0.5 to 12 in.' : te}`, 'thickness');
  const w = materialWastePct(a); if (isStr(w)) return fail(w, 'waste_percent');
  const metric = metricUsed(a);
  const r = calcAsphalt({ areaFt2: A, thicknessIn: T as number, density: ASPHALT_DENSITY, waste: w / 100, metric });
  const tonU = metric ? 'tonnes' : 'tons';
  const rows: [string, string][] = [
    ['Order about', `${formatNumber(r.suggested, 1)} ${tonU} (rounded up to the next 0.5)`],
    [`Tons with ${w}% waste`, `${n2(r.tonsOrder)} tons`],
    ['Metric tonnes with waste', `${n2(r.tonnesOrder)} t`],
    ['Tons before waste', `${n2(r.tonsNet)} tons`],
    ['Volume with waste', `${n2(r.orderYd3)} yd³ (${n2(r.orderM3)} m³)`],
  ];
  const card: ResultCard = { tool: 'asphalt_estimate', title: 'Asphalt Calculator', rows, link: { label: 'Open the Asphalt Calculator', href: '/asphalt-calculator/' }, note: `Hot mix asphalt at the page density of ${ASPHALT_DENSITY} lb/ft³.${r.smallJob ? ' Small job: many plants have a minimum order.' : ''}` };
  return { ok: true, card, forModel: modelPayload(card, a) };
}

const RUNNERS: Record<ToolName, (a: Args) => ToolOutcome> = {
  concrete_volume: runConcreteVolume, slab_concrete: runSlab, footing_concrete: runFooting, concrete_cost: runCost,
  concrete_bags: runBags, gravel_estimate: runGravel, dirt_estimate: runDirt, asphalt_estimate: runAsphalt,
};

/**
 * Runs a tool Gemini asked for. Unknown tools and bad arguments return an error, never a guess.
 * With a conversation, every value must also have been given by the visitor (see provenance.ts).
 */
export function runTool(name: string, args: unknown, conversation?: Conversation): ToolOutcome {
  const runner = (RUNNERS as Record<string, ((a: Args) => ToolOutcome) | undefined>)[name];
  if (!runner) return fail(`Unknown calculator "${name}".`);
  const a = args && typeof args === 'object' && !Array.isArray(args) ? (args as Args) : {};
  if (conversation) {
    const missing = notGivenByVisitor(a, conversation);
    if (missing.length > 0) return fail(notGivenMessage(missing));
  }
  try {
    return runner(a);
  } catch {
    return fail('The calculator could not process these values.');
  }
}
