// Calculation logic for the five material calculators (Phase 2 specification, Revision 3).
// Pure functions with no imports, so they can be unit tested directly with Node.
// All inputs are in imperial base units (ft, in, lb/ft³). Metric inputs are converted
// with the exact factors below before they reach these functions. Nothing is rounded
// here except where the specification defines a rounding step (whole bags, trucks, bars,
// the asphalt suggested order). Display rounding happens in the components.

// ---------- Exact unit conversion constants ----------
export const M_PER_FT = 0.3048;
export const CM_PER_IN = 2.54;
export const MM_PER_IN = 25.4;
export const M2_PER_FT2 = 0.09290304;
export const FT3_PER_YD3 = 27;
export const M3_PER_FT3 = 0.028316846592;
export const M3_PER_YD3 = 0.764554857984;
export const L_PER_FT3 = 28.316846592;
export const KG_PER_LB = 0.45359237;
export const LB_PER_TON = 2000;
export const TONNE_PER_TON = 0.90718474;
export const KGM3_PER_LBFT3 = 16.018463373960138; // lb/ft³ → kg/m³
export const KGM_PER_LBFT = 1.4881639435695537; // lb/ft → kg/m

const EPS = 1e-9;
/** Ceiling with a small tolerance so exact multiples are not pushed up by floating-point error. */
export const ceilTol = (x: number) => Math.ceil(x - EPS);
/** Floor with a small tolerance so exact multiples are not pushed down by floating-point error. */
export const floorTol = (x: number) => Math.floor(x + EPS);

// ---------- Shared area helpers ----------
export type Shape = 'rectangle' | 'circle' | 'area';
export function areaFt2(shape: Shape, a: { length?: number; width?: number; diameter?: number; area?: number }): number {
  if (shape === 'rectangle') return (a.length ?? 0) * (a.width ?? 0);
  if (shape === 'circle') return (Math.PI * (a.diameter ?? 0) ** 2) / 4;
  return a.area ?? 0;
}

// ======================================================================
// ASPHALT (spec section 1.5)
// ======================================================================
export const ASPHALT_DENSITY = 145; // lb/ft³, Iowa DOT Design Manual 1B-4 (hot mix asphalt)

export interface AsphaltInput {
  areaFt2: number;
  thicknessIn: number;
  density?: number; // lb/ft³
  waste?: number; // fraction, 0.10 = 10%
  metric?: boolean; // suggested order and cost in tonnes when true
  price?: number | null; // $/ton (imperial) or $/tonne (metric)
}
export interface AsphaltResult {
  volumeFt3: number;
  netYd3: number;
  netM3: number;
  orderFt3: number;
  orderYd3: number;
  orderM3: number;
  tonsNet: number;
  tonsOrder: number;
  tonnesOrder: number;
  /** Suggested order in tons (imperial) or tonnes (metric), rounded up to the next 0.5. */
  suggested: number;
  coverageFt2PerTon: number;
  costSuggested: number | null;
  costCalculated: number | null;
  smallJob: boolean;
}
export function calcAsphalt(i: AsphaltInput): AsphaltResult {
  const density = i.density ?? ASPHALT_DENSITY;
  const waste = i.waste ?? 0.1;
  const V = i.areaFt2 * (i.thicknessIn / 12);
  const T = (V * density) / LB_PER_TON;
  const To = T * (1 + waste);
  const tonnes = To * TONNE_PER_TON;
  const base = i.metric ? tonnes : To;
  const suggested = Math.max(0.5, ceilTol(base * 2) / 2);
  const hasPrice = i.price !== null && i.price !== undefined && i.price > 0;
  return {
    volumeFt3: V,
    netYd3: V / FT3_PER_YD3,
    netM3: V * M3_PER_FT3,
    orderFt3: V * (1 + waste),
    orderYd3: (V * (1 + waste)) / FT3_PER_YD3,
    orderM3: V * (1 + waste) * M3_PER_FT3,
    tonsNet: T,
    tonsOrder: To,
    tonnesOrder: tonnes,
    suggested,
    coverageFt2PerTon: LB_PER_TON / density / (i.thicknessIn / 12),
    costSuggested: hasPrice ? suggested * (i.price as number) : null,
    costCalculated: hasPrice ? base * (i.price as number) : null,
    smallJob: base < 0.5,
  };
}

// ======================================================================
// DIRT (spec section 2.5)
// ======================================================================
export type DirtMaterial = 'fill' | 'topsoil' | 'clayDry' | 'clayWet' | 'custom';
/** Densities: Engineering ToolBox. Compaction: MaterialCalc planning estimates (not published values). */
export const DIRT_MATERIALS: Record<DirtMaterial, { label: string; density: number | null; compaction: number }> = {
  fill: { label: 'Fill dirt (loose dry)', density: 76, compaction: 0.25 },
  topsoil: { label: 'Topsoil', density: 78, compaction: 0 },
  clayDry: { label: 'Clay, dry', density: 100, compaction: 0.25 },
  clayWet: { label: 'Clay, wet', density: 110, compaction: 0.25 },
  custom: { label: 'Custom', density: null, compaction: 0.25 },
};
export type DirtPriceUnit = 'yd3' | 'ton' | 'm3' | 'tonne';
export interface DirtInput {
  areaFt2: number;
  depthFt: number;
  density: number;
  compaction: number;
  waste?: number;
  truckYd3?: number;
  price?: number | null;
  priceUnit?: DirtPriceUnit;
}
export interface DirtResult {
  inPlaceFt3: number;
  inPlaceYd3: number;
  inPlaceM3: number;
  orderYd3: number;
  orderM3: number;
  tons: number;
  tonnes: number;
  trucks: number;
  cost: number | null;
  costQuantity: number | null;
  smallOrder: boolean;
}
export function calcDirt(i: DirtInput): DirtResult {
  const waste = i.waste ?? 0.1;
  const truck = i.truckYd3 ?? 10;
  const V = i.areaFt2 * i.depthFt;
  const order = (V / FT3_PER_YD3) * (1 + i.compaction) * (1 + waste);
  const tons = (order * FT3_PER_YD3 * i.density) / LB_PER_TON;
  const tonnes = tons * TONNE_PER_TON;
  const orderM3 = order * M3_PER_YD3;
  let cost: number | null = null;
  let qty: number | null = null;
  if (i.price !== null && i.price !== undefined && i.price > 0) {
    qty = { yd3: order, ton: tons, m3: orderM3, tonne: tonnes }[i.priceUnit ?? 'yd3'];
    cost = qty * i.price;
  }
  return {
    inPlaceFt3: V,
    inPlaceYd3: V / FT3_PER_YD3,
    inPlaceM3: V * M3_PER_FT3,
    orderYd3: order,
    orderM3,
    tons,
    tonnes,
    trucks: ceilTol(order / truck),
    cost,
    costQuantity: qty,
    smallOrder: order < 1,
  };
}

// ======================================================================
// GRAVEL (spec section 5.5)
// ======================================================================
export type GravelMaterial = 'loose' | 'base' | 'custom';
export const GRAVEL_MATERIALS: Record<GravelMaterial, { label: string; density: number | null }> = {
  loose: { label: 'Gravel / rock (loose)', density: 105 }, // Engineering ToolBox, "Gravel, dry"
  base: { label: 'Crushed stone base (compacted)', density: 140 }, // Iowa DOT Class A crushed stone
  custom: { label: 'Custom', density: null },
};
export type GravelPriceUnit = 'yd3' | 'ton' | 'bag' | 'm3' | 'tonne';
export interface GravelInput {
  areaFt2: number;
  depthIn: number;
  density: number;
  waste?: number;
  bagFt3?: number;
  price?: number | null;
  priceUnit?: GravelPriceUnit;
}
export interface GravelResult {
  netFt3: number;
  netYd3: number;
  netM3: number;
  orderFt3: number;
  orderYd3: number;
  orderM3: number;
  tons: number;
  tonnes: number;
  bags: number;
  coverageFt2PerYd3: number;
  cost: number | null;
  costQuantity: number | null;
}
export function calcGravel(i: GravelInput): GravelResult {
  const waste = i.waste ?? 0.1;
  const bag = i.bagFt3 ?? 0.5;
  const V = i.areaFt2 * (i.depthIn / 12);
  const Vo = V * (1 + waste);
  const tons = (Vo * i.density) / LB_PER_TON;
  const tonnes = tons * TONNE_PER_TON;
  const bags = ceilTol(Vo / bag);
  let cost: number | null = null;
  let qty: number | null = null;
  if (i.price !== null && i.price !== undefined && i.price > 0) {
    qty = { yd3: Vo / FT3_PER_YD3, ton: tons, bag: bags, m3: Vo * M3_PER_FT3, tonne: tonnes }[i.priceUnit ?? 'yd3'];
    cost = qty * i.price;
  }
  return {
    netFt3: V,
    netYd3: V / FT3_PER_YD3,
    netM3: V * M3_PER_FT3,
    orderFt3: Vo,
    orderYd3: Vo / FT3_PER_YD3,
    orderM3: Vo * M3_PER_FT3,
    tons,
    tonnes,
    bags,
    coverageFt2PerYd3: 324 / i.depthIn,
    cost,
    costQuantity: qty,
  };
}

// ======================================================================
// BRICK (spec section 3.5)
// ======================================================================
export type BrickSize = 'modular' | 'standard' | 'norman' | 'utility' | 'uk' | 'custom';
/** Actual (specified) sizes, inches, L × H × D. US sizes from BIA Technical Note 10. */
export const BRICK_SIZES: Record<Exclude<BrickSize, 'custom'>, { label: string; L: number; H: number; D: number; joint: number }> = {
  modular: { label: 'Modular (7 5/8 × 2 1/4 × 3 5/8 in)', L: 7.625, H: 2.25, D: 3.625, joint: 0.375 },
  standard: { label: 'Standard (8 × 2 1/4 × 3 5/8 in)', L: 8, H: 2.25, D: 3.625, joint: 0.375 },
  norman: { label: 'Norman (11 5/8 × 2 1/4 × 3 5/8 in)', L: 11.625, H: 2.25, D: 3.625, joint: 0.375 },
  utility: { label: 'Utility (11 5/8 × 3 5/8 × 3 5/8 in)', L: 11.625, H: 3.625, D: 3.625, joint: 0.375 },
  uk: { label: 'UK standard (215 × 65 × 102.5 mm)', L: 215 / MM_PER_IN, H: 65 / MM_PER_IN, D: 102.5 / MM_PER_IN, joint: 10 / MM_PER_IN },
};
/** Mortar per brick for the reference brick behind QUIKRETE's "37 standard bricks" figure.
 *  Disclosed assumption: BIA Standard 8 × 2 1/4 × 3 5/8 in with a 3/8 in joint. */
export const MORTAR_REF_IN3 = (8 + 2.25 + 0.375) * 0.375 * 3.625; // 14.443359375
export const BRICKS_PER_BAG = 37; // QUIKRETE Mason Mix data sheet, 80 lb bag, "up to"

export interface BrickInput {
  grossFt2: number;
  openingsFt2: number;
  L: number; // in
  H: number; // in
  D: number; // in
  joint: number; // in
  brickWaste?: number;
  mortarWaste?: number;
  bricksPerBag?: number;
  pricePerBrick?: number | null;
  pricePerBag?: number | null;
}
export type BrickResult =
  | { ok: false; error: 'openings' }
  | {
      ok: true;
      netFt2: number;
      bricksPerFt2: number;
      bricksPerM2: number;
      netBricks: number;
      bricksToBuy: number;
      mortarPerBrickIn3: number;
      mortarFt3: number;
      mortarM3: number;
      bagUnits: number;
      bags: number;
      cost: number | null;
    };
export function calcBrick(i: BrickInput): BrickResult {
  if (i.openingsFt2 >= i.grossFt2) return { ok: false, error: 'openings' };
  const bw = i.brickWaste ?? 0.05;
  const mw = i.mortarWaste ?? 0.2;
  const perBag = i.bricksPerBag ?? BRICKS_PER_BAG;
  const N = i.grossFt2 - i.openingsFt2;
  const b = 144 / ((i.L + i.joint) * (i.H + i.joint));
  const n = N * b;
  const buy = ceilTol(n * (1 + bw));
  const m = (i.L + i.H + i.joint) * i.joint * i.D;
  const mortarFt3 = ((n * m) / 1728) * (1 + mw);
  // Both mortar results start from the same net brick count n and the same mortar waste.
  const bagUnits = (n * (1 + mw) * (m / MORTAR_REF_IN3)) / perBag;
  const bags = ceilTol(bagUnits);
  const pb = i.pricePerBrick && i.pricePerBrick > 0 ? i.pricePerBrick : 0;
  const pg = i.pricePerBag && i.pricePerBag > 0 ? i.pricePerBag : 0;
  return {
    ok: true,
    netFt2: N,
    bricksPerFt2: b,
    bricksPerM2: b / M2_PER_FT2,
    netBricks: n,
    bricksToBuy: buy,
    mortarPerBrickIn3: m,
    mortarFt3,
    mortarM3: mortarFt3 * M3_PER_FT3,
    bagUnits,
    bags,
    cost: pb || pg ? buy * pb + bags * pg : null,
  };
}

// ======================================================================
// REBAR (spec section 4.5, Revision 3 cutting rule)
// ======================================================================
export type BarSize = 3 | 4 | 5 | 6;
/** ASTM A615 nominal diameter (in) and weight (lb/ft). */
export const BARS: Record<BarSize, { diameter: number; lbPerFt: number; kgPerM: number; metricLabel: string }> = {
  3: { diameter: 0.375, lbPerFt: 0.376, kgPerM: 0.56, metricLabel: '10 mm' },
  4: { diameter: 0.5, lbPerFt: 0.668, kgPerM: 0.994, metricLabel: '13 mm' },
  5: { diameter: 0.625, lbPerFt: 1.043, kgPerM: 1.552, metricLabel: '16 mm' },
  6: { diameter: 0.75, lbPerFt: 1.502, kgPerM: 2.235, metricLabel: '19 mm' },
};
const FIT_TOL = 0.001; // in, used when testing whether a piece fits in a stock bar

export interface RebarInput {
  lengthFt: number;
  widthFt: number;
  spacingIn: number;
  clearanceIn: number;
  size: BarSize;
  stockFt: number;
  lapIn: number;
  waste?: number;
  priceBar?: number | null;
  priceLb?: number | null;
}
export interface RebarDirection {
  count: number;
  cutIn: number; // cut length before laps
  actualSpacingIn: number;
  piecesPerRun: number;
  finalPieceIn: number;
  runInPlaceIn: number;
  onlyEdgeBars: boolean;
}
export interface CutPattern {
  bars: number; // number of stock bars cut this way
  pieces: number[]; // piece lengths (in), longest first
}
export type RebarResult =
  | { ok: false; error: 'clearance' | 'lap' }
  | {
      ok: true;
      alongLength: RebarDirection; // bars running along the slab length, spread across the width
      alongWidth: RebarDirection;
      cutList: { lengthIn: number; count: number }[];
      patterns: CutPattern[];
      totalPieces: number;
      requiredBars: number;
      barsToBuy: number;
      inPlaceFt: number;
      inPlaceLb: number;
      buyFt: number;
      buyLb: number;
      offcutFt: number;
      lapWarning: boolean;
      costBar: number | null;
      costLb: number | null;
    };

function direction(runDim: number, spreadDim: number, c: number, d: number, s: number, S: number, p: number): RebarDirection {
  const R = runDim - 2 * c;
  const D = spreadDim - 2 * c - d;
  const n = ceilTol(D / s) + 1;
  let m = 1;
  let f = R;
  if (R > S + FIT_TOL) {
    m = ceilTol((R - p) / (S - p));
    f = R - (m - 1) * (S - p);
  }
  return {
    count: n,
    cutIn: R,
    actualSpacingIn: D / (n - 1),
    piecesPerRun: m,
    finalPieceIn: f,
    runInPlaceIn: R + (m - 1) * p,
    onlyEdgeBars: D < s,
  };
}

/** First-fit decreasing: longest pieces first, each into the first started bar with room. */
export function packFirstFitDecreasing(pieces: number[], stock: number): number[][] {
  const bars: { used: number; pieces: number[] }[] = [];
  for (const pc of [...pieces].sort((a, b) => b - a)) {
    const bar = bars.find((b) => b.used + pc <= stock + FIT_TOL);
    if (bar) {
      bar.used += pc;
      bar.pieces.push(pc);
    } else {
      bars.push({ used: pc, pieces: [pc] });
    }
  }
  return bars.map((b) => b.pieces);
}

export function calcRebar(i: RebarInput): RebarResult {
  const bar = BARS[i.size];
  const L = i.lengthFt * 12;
  const W = i.widthFt * 12;
  const S = i.stockFt * 12;
  const c = i.clearanceIn;
  const p = i.lapIn;
  if (2 * c + bar.diameter >= Math.min(L, W)) return { ok: false, error: 'clearance' };
  if (p >= S) return { ok: false, error: 'lap' };

  const a = direction(L, W, c, bar.diameter, i.spacingIn, S, p);
  const b = direction(W, L, c, bar.diameter, i.spacingIn, S, p);

  // One cut list for both directions. Spliced runs add (m − 1) full stock pieces and one final piece.
  const pieces: number[] = [];
  for (const dir of [a, b]) {
    for (let k = 0; k < dir.count * (dir.piecesPerRun - 1); k++) pieces.push(S);
    for (let k = 0; k < dir.count; k++) pieces.push(dir.finalPieceIn);
  }
  // Group identical lengths (rounded to 0.001 in).
  const key = (x: number) => Math.round(x * 1000) / 1000;
  const groups = new Map<number, number>();
  for (const pc of pieces) groups.set(key(pc), (groups.get(key(pc)) ?? 0) + 1);
  const cutList = [...groups.entries()].sort((x, y) => y[0] - x[0]).map(([lengthIn, count]) => ({ lengthIn, count }));

  const packed = packFirstFitDecreasing(pieces.map(key), S);
  const patMap = new Map<string, CutPattern>();
  for (const pcs of packed) {
    const k = pcs.join('|');
    const e = patMap.get(k);
    if (e) e.bars += 1;
    else patMap.set(k, { bars: 1, pieces: pcs });
  }
  const requiredBars = packed.length;
  const barsToBuy = ceilTol(requiredBars * (1 + (i.waste ?? 0)));
  const inPlaceFt = (a.count * a.runInPlaceIn + b.count * b.runInPlaceIn) / 12;
  const buyFt = barsToBuy * i.stockFt;
  const buyLb = buyFt * bar.lbPerFt;
  return {
    ok: true,
    alongLength: a,
    alongWidth: b,
    cutList,
    patterns: [...patMap.values()],
    totalPieces: pieces.length,
    requiredBars,
    barsToBuy,
    inPlaceFt,
    inPlaceLb: inPlaceFt * bar.lbPerFt,
    buyFt,
    buyLb,
    offcutFt: buyFt - inPlaceFt,
    lapWarning: p === 0 && (a.piecesPerRun > 1 || b.piecesPerRun > 1),
    costBar: i.priceBar && i.priceBar > 0 ? barsToBuy * i.priceBar : null,
    costLb: i.priceLb && i.priceLb > 0 ? buyLb * i.priceLb : null,
  };
}

/** Feet-and-inches label, e.g. 114 → "9 ft 6 in", 240 → "20 ft". Inches to 1/8 in when not whole. */
export function ftIn(inches: number): string {
  let ft = Math.floor(inches / 12 + EPS);
  let rem = inches - ft * 12;
  let r = Math.round(rem * 8) / 8;
  if (r >= 12) {
    ft += 1;
    r = 0;
  }
  if (Math.abs(r) < EPS) return `${ft} ft`;
  const whole = Math.floor(r + EPS);
  const frac = r - whole;
  const fracStr = frac > EPS ? ` ${simplify(Math.round(frac * 8), 8)}` : '';
  return ft > 0 ? `${ft} ft ${whole}${fracStr} in`.replace(' 0 ', ' ') : `${whole}${fracStr} in`;
}
function simplify(num: number, den: number): string {
  const g = (x: number, y: number): number => (y ? g(y, x % y) : x);
  const k = g(num, den);
  return `${num / k}/${den / k}`;
}
