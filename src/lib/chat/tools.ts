// Calculator tools the chatbot may call. Gemini only chooses a tool and fills in the visitor's
// measurements. Every number comes from the same functions the calculator pages use
// (src/lib/concreteInputs.ts and src/lib/calculations.ts). Nothing here has its own formula.
import {
  concreteFromInput, slabFromInput, footingFromInput, costFromInput, bagsFromInput,
  lengthToFeet, depthToInches, type UnitSystem, type Outcome,
} from '../concreteInputs.ts';
import { formatNumber, formatCurrency, M3_PER_FT3 } from '../calculations.ts';
import { notGivenByVisitor, notGivenMessage, type Conversation } from './provenance.ts';

export const WASTE_OPTIONS_PERCENT = [0, 5, 10, 15] as const;

// ── Declarations sent to Gemini (OpenAPI subset used by function calling) ──

const unitParam = {
  type: 'string',
  enum: ['imperial', 'metric'],
  description: 'imperial = lengths in feet and depths in inches; metric = lengths in metres and depths in centimetres. Use the unit the visitor gave; never convert numbers yourself.',
};
const wasteParam = {
  type: 'number',
  description: 'Extra material for waste, in percent. Must be 0, 5, 10 or 15 (the options on the calculator pages). Ask the visitor; 10 is the page default.',
};

export const TOOL_DECLARATIONS = [
  {
    name: 'concrete_volume',
    description: 'Concrete volume for one rectangular pour (Concrete Calculator, /). Returns cubic yards, cubic feet and cubic metres, with waste.',
    parameters: {
      type: 'object',
      properties: {
        length: { type: 'number', description: 'Length (ft, or m if metric)' },
        width: { type: 'number', description: 'Width (ft, or m if metric)' },
        depth: { type: 'number', description: 'Depth or thickness (in, or cm if metric)' },
        unit: unitParam,
        waste_percent: wasteParam,
      },
      required: ['length', 'width', 'depth', 'unit', 'waste_percent'],
    },
  },
  {
    name: 'slab_concrete',
    description: 'Concrete for one or more identical slabs (Concrete Slab Calculator). Returns total volume with waste, area and 80 lb / 60 lb bag counts.',
    parameters: {
      type: 'object',
      properties: {
        length: { type: 'number', description: 'Slab length (ft, or m if metric)' },
        width: { type: 'number', description: 'Slab width (ft, or m if metric)' },
        thickness: { type: 'number', description: 'Slab thickness (in, or cm if metric)' },
        slabs: { type: 'integer', description: 'Number of identical slabs, a whole number of 1 or more' },
        unit: unitParam,
        waste_percent: wasteParam,
      },
      required: ['length', 'width', 'thickness', 'slabs', 'unit', 'waste_percent'],
    },
  },
  {
    name: 'footing_concrete',
    description: 'Concrete for footings or round piers (Concrete Footing Calculator). Rectangular needs length, width and depth; cylindrical needs diameter and depth.',
    parameters: {
      type: 'object',
      properties: {
        shape: { type: 'string', enum: ['rectangular', 'cylindrical'], description: 'rectangular footing or cylindrical (round) pier' },
        length: { type: 'number', description: 'Rectangular only: length (ft, or m if metric)' },
        width: { type: 'number', description: 'Rectangular only: width (in, or cm if metric)' },
        diameter: { type: 'number', description: 'Cylindrical only: diameter (in, or cm if metric)' },
        depth: { type: 'number', description: 'Depth (in, or cm if metric)' },
        count: { type: 'integer', description: 'Number of identical footings, a whole number of 1 or more' },
        unit: unitParam,
        waste_percent: wasteParam,
      },
      required: ['shape', 'depth', 'count', 'unit', 'waste_percent'],
    },
  },
  {
    name: 'concrete_cost',
    description: 'Ready-mix concrete cost for a rectangular pour (Concrete Cost Calculator): material, delivery, optional labor, total and cost per square foot.',
    parameters: {
      type: 'object',
      properties: {
        length: { type: 'number', description: 'Length (ft, or m if metric)' },
        width: { type: 'number', description: 'Width (ft, or m if metric)' },
        depth: { type: 'number', description: 'Depth (in, or cm if metric)' },
        unit: unitParam,
        waste_percent: wasteParam,
        price_per_cubic_yard: { type: 'number', description: 'Concrete price in US dollars per cubic yard, 0 or more. Ask the visitor; the page offers $125, $150 (average) and $175 presets.' },
        delivery_fee: { type: 'number', description: 'Delivery fee in US dollars, 0 or more. Optional, default 0.' },
        labor_per_sqft: { type: 'number', description: 'Labor cost in US dollars per square foot, 0 or more. Optional; leave out if no labor.' },
      },
      required: ['length', 'width', 'depth', 'unit', 'waste_percent', 'price_per_cubic_yard'],
    },
  },
  {
    name: 'concrete_bags',
    description: 'Number of 40, 50, 60 and 80 lb premix bags (Concrete Bags Calculator). Give either volume, or length, width and depth.',
    parameters: {
      type: 'object',
      properties: {
        volume: { type: 'number', description: 'Known volume (cubic feet, or cubic metres if metric). Use instead of dimensions.' },
        length: { type: 'number', description: 'Length (ft, or m if metric)' },
        width: { type: 'number', description: 'Width (ft, or m if metric)' },
        depth: { type: 'number', description: 'Depth (in, or cm if metric)' },
        unit: unitParam,
        waste_percent: wasteParam,
        price_40lb: { type: 'number', description: 'Optional price per 40 lb bag, US dollars' },
        price_50lb: { type: 'number', description: 'Optional price per 50 lb bag, US dollars' },
        price_60lb: { type: 'number', description: 'Optional price per 60 lb bag, US dollars' },
        price_80lb: { type: 'number', description: 'Optional price per 80 lb bag, US dollars' },
      },
      required: ['unit', 'waste_percent'],
    },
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

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const present = (v: unknown) => v !== undefined && v !== null && v !== '';
const fail = (error: string, field?: string): ToolOutcome => ({ ok: false, forModel: { ok: false, error, field } });

function readUnit(a: Args): UnitSystem | null {
  return a.unit === 'imperial' || a.unit === 'metric' ? a.unit : null;
}

function readWastePercent(a: Args): number | null {
  const w = a.waste_percent;
  return isNum(w) && (WASTE_OPTIONS_PERCENT as readonly number[]).includes(w) ? w / 100 : null;
}

const WASTE_ERROR = 'waste_percent must be 0, 5, 10 or 15. Ask the visitor which they want (10 is the page default).';
const UNIT_ERROR = 'unit must be "imperial" or "metric". Ask the visitor which units their measurements are in.';

/** Values must be plain numbers; text like "10 ft" is rejected rather than guessed. */
function rawNumber(v: unknown): number | string | undefined {
  if (v === undefined || v === null) return undefined;
  if (isNum(v)) return v;
  return String(v); // passed on so the shared checks reject it with their own message
}

function fromOutcome<T>(o: Outcome<T>, build: (r: T) => ToolOutcome): ToolOutcome {
  return o.ok ? build(o.result) : fail(o.error.message, o.error.field);
}

function modelPayload(card: ResultCard, inputs: Record<string, unknown>): Record<string, unknown> {
  return {
    ok: true,
    calculator: card.title,
    inputs_used: inputs,
    results: Object.fromEntries(card.rows),
    calculator_page: card.link.href,
    note: card.note,
  };
}

const n2 = (x: number) => formatNumber(x);

// ── Tool runners ──

function runConcreteVolume(a: Args): ToolOutcome {
  const unit = readUnit(a); if (!unit) return fail(UNIT_ERROR, 'unit');
  const waste = readWastePercent(a); if (waste === null) return fail(WASTE_ERROR, 'waste_percent');
  return fromOutcome(concreteFromInput({ length: rawNumber(a.length), width: rawNumber(a.width), depth: rawNumber(a.depth), unit, waste }), (r) => {
    const rows: [string, string][] = [
      ['Volume', `${n2(r.cubicYards)} yd³`],
      ['Cubic feet', `${n2(r.cubicFeet)} ft³`],
      ['Cubic metres', `${n2(r.cubicMeters)} m³`],
    ];
    if (waste > 0) rows.push([`With ${waste * 100}% waste`, `${n2(r.withWaste.cubicYards)} yd³ (${n2(r.withWaste.cubicMeters)} m³)`]);
    const card: ResultCard = { tool: 'concrete_volume', title: 'Concrete Calculator', rows, link: { label: 'Open the Concrete Calculator', href: '/' } };
    return { ok: true, card, forModel: modelPayload(card, { length: a.length, width: a.width, depth: a.depth, unit, waste_percent: waste * 100 }) };
  });
}

function runSlab(a: Args): ToolOutcome {
  const unit = readUnit(a); if (!unit) return fail(UNIT_ERROR, 'unit');
  const waste = readWastePercent(a); if (waste === null) return fail(WASTE_ERROR, 'waste_percent');
  if (!present(a.slabs)) return fail('slabs is required: ask the visitor how many slabs.', 'count');
  return fromOutcome(slabFromInput({ length: rawNumber(a.length), width: rawNumber(a.width), thickness: rawNumber(a.thickness), count: rawNumber(a.slabs), unit, waste }), (r) => {
    const t = r.totals;
    const rows: [string, string][] = [
      [`Concrete with ${waste * 100}% waste`, `${n2(t.cubicYards)} yd³`],
      ['Same in m³ / ft³', `${n2(t.cubicMeters)} m³ · ${n2(t.cubicFeet)} ft³`],
      ['Slabs', String(r.totalSlabs)],
      ['Total area', `${n2(t.areaSqFt)} sq ft (${n2(t.areaSqM)} m²)`],
      ['80 lb bags', `~${r.bags80}`],
      ['60 lb bags', `~${r.bags60}`],
    ];
    const card: ResultCard = { tool: 'slab_concrete', title: 'Concrete Slab Calculator', rows, link: { label: 'Open the Slab Calculator', href: '/concrete-slab-calculator/' } };
    return { ok: true, card, forModel: modelPayload(card, { length: a.length, width: a.width, thickness: a.thickness, slabs: r.totalSlabs, unit, waste_percent: waste * 100 }) };
  });
}

function runFooting(a: Args): ToolOutcome {
  const unit = readUnit(a); if (!unit) return fail(UNIT_ERROR, 'unit');
  const waste = readWastePercent(a); if (waste === null) return fail(WASTE_ERROR, 'waste_percent');
  const shape = a.shape === 'rectangular' || a.shape === 'cylindrical' ? a.shape : null;
  if (!shape) return fail('shape must be "rectangular" or "cylindrical". Ask the visitor.', 'shape');
  // The footing page works in ft (length) and inches (width, diameter, depth). Metric input is
  // converted here with the same exact factors the other pages use.
  const len = (v: unknown) => (isNum(v) ? lengthToFeet(v, unit) : rawNumber(v));
  const inch = (v: unknown) => (isNum(v) ? depthToInches(v, unit) : rawNumber(v));
  const o = footingFromInput({ shape, length: len(a.length), width: inch(a.width), diameter: inch(a.diameter), depth: inch(a.depth), count: rawNumber(a.count), waste });
  return fromOutcome(o, (r) => {
    const rows: [string, string][] = [
      ['Per footing', `${n2(r.volumePerFooting.cuYd)} yd³`],
      ['Total', `${n2(r.totalVolume.cuYd)} yd³`],
      [`With ${waste * 100}% waste`, `${n2(r.withWaste.cuYd)} yd³ (${n2(r.withWaste.cuM)} m³)`],
      ['80 lb bags', `~${r.bags80}`],
      ['60 lb bags', `~${r.bags60}`],
      ['40 lb bags', `~${r.bags40}`],
    ];
    const card: ResultCard = {
      tool: 'footing_concrete', title: 'Concrete Footing Calculator', rows,
      link: { label: 'Open the Footing Calculator', href: '/concrete-footing-calculator/' },
      note: unit === 'metric' ? 'Metric input was converted to feet and inches, as the footing page uses those units.' : undefined,
    };
    return { ok: true, card, forModel: modelPayload(card, { shape, length: a.length, width: a.width, diameter: a.diameter, depth: a.depth, count: a.count, unit, waste_percent: waste * 100 }) };
  });
}

function runCost(a: Args): ToolOutcome {
  const unit = readUnit(a); if (!unit) return fail(UNIT_ERROR, 'unit');
  const waste = readWastePercent(a); if (waste === null) return fail(WASTE_ERROR, 'waste_percent');
  if (!present(a.price_per_cubic_yard)) return fail('price_per_cubic_yard is required: ask the visitor (the page presets are $125, $150 and $175).', 'price');
  const len = (v: unknown) => (isNum(v) ? lengthToFeet(v, unit) : rawNumber(v));
  const dep = (v: unknown) => (isNum(v) ? depthToInches(v, unit) : rawNumber(v));
  const laborOn = present(a.labor_per_sqft);
  const o = costFromInput({
    length: len(a.length), width: len(a.width), depth: dep(a.depth), waste,
    pricePerYard: rawNumber(a.price_per_cubic_yard), delivery: present(a.delivery_fee) ? rawNumber(a.delivery_fee) : '',
    laborPerSqFt: laborOn ? rawNumber(a.labor_per_sqft) : '', laborOn,
  });
  return fromOutcome(o, (r) => {
    const rows: [string, string][] = [
      ['Concrete volume', `${n2(r.cubicYardsWithWaste)} yd³`],
      ['Material cost', formatCurrency(r.materialCost)],
      ['Delivery fee', formatCurrency(r.deliveryCost)],
    ];
    if (laborOn) rows.push(['Labor cost', formatCurrency(r.laborCost)]);
    rows.push(['Total estimated cost', formatCurrency(r.totalCost)], ['Cost per square foot', formatCurrency(r.costPerSqFt)]);
    const card: ResultCard = {
      tool: 'concrete_cost', title: 'Concrete Cost Calculator', rows,
      link: { label: 'Open the Cost Calculator', href: '/concrete-cost-calculator/' },
      note: unit === 'metric' ? 'Metric input was converted to feet and inches, as the cost page uses those units.' : undefined,
    };
    return { ok: true, card, forModel: modelPayload(card, { length: a.length, width: a.width, depth: a.depth, unit, waste_percent: waste * 100, price_per_cubic_yard: a.price_per_cubic_yard, delivery_fee: a.delivery_fee ?? 0, labor_per_sqft: laborOn ? a.labor_per_sqft : 'none' }) };
  });
}

function runBags(a: Args): ToolOutcome {
  const unit = readUnit(a); if (!unit) return fail(UNIT_ERROR, 'unit');
  const waste = readWastePercent(a); if (waste === null) return fail(WASTE_ERROR, 'waste_percent');
  const byVolume = present(a.volume);
  if (!byVolume && !(present(a.length) || present(a.width) || present(a.depth))) {
    return fail('Give either volume, or length, width and depth. Ask the visitor.', 'volume');
  }
  const price = (v: unknown) => (present(v) ? rawNumber(v) : '');
  const prices = { 40: price(a.price_40lb), 50: price(a.price_50lb), 60: price(a.price_60lb), 80: price(a.price_80lb) };
  const o = byVolume
    ? bagsFromInput({ mode: 'volume', volume: isNum(a.volume) && unit === 'metric' ? a.volume / M3_PER_FT3 : rawNumber(a.volume), waste, prices })
    : bagsFromInput({
      mode: 'dimensions', waste, prices,
      length: isNum(a.length) ? lengthToFeet(a.length, unit) : rawNumber(a.length),
      width: isNum(a.width) ? lengthToFeet(a.width, unit) : rawNumber(a.width),
      depth: isNum(a.depth) ? depthToInches(a.depth, unit) : rawNumber(a.depth),
    });
  return fromOutcome(o, (r) => {
    const rows: [string, string][] = [['Volume with waste', `${n2(r.cubicFeet)} cu ft (${n2(r.cubicYards)} yd³)`]];
    r.bags.forEach((b, i) => {
      const cost = b.estimatedCost === null ? '' : `, ${formatCurrency(b.estimatedCost)}`;
      const best = i === r.bestValueIndex && b.estimatedCost !== null ? ' (best value)' : '';
      rows.push([`${b.label} bags`, `${b.bagsNeeded}${cost}${best}`]);
    });
    const card: ResultCard = {
      tool: 'concrete_bags', title: 'Concrete Bags Calculator', rows,
      link: { label: 'Open the Bags Calculator', href: '/concrete-bags-calculator/' },
      note: unit === 'metric' ? 'Metric input was converted to cubic feet, as the bags page uses those units.' : undefined,
    };
    return { ok: true, card, forModel: modelPayload(card, { volume: a.volume, length: a.length, width: a.width, depth: a.depth, unit, waste_percent: waste * 100 }) };
  });
}

const RUNNERS: Record<ToolName, (a: Args) => ToolOutcome> = {
  concrete_volume: runConcreteVolume,
  slab_concrete: runSlab,
  footing_concrete: runFooting,
  concrete_cost: runCost,
  concrete_bags: runBags,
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
