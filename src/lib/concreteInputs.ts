// Input handling for the five concrete calculators: reading values, checking them, converting
// metric input, and calling the calculation functions in calculations.ts.
//
// The calculator pages and any future chatbot call these same functions, so the same inputs
// always give the same result. Values can be strings (what a page form holds) or numbers.
import {
  calcConcrete, calcSlab, calcFootingRect, calcFootingCylindrical, calcCost,
  calcBags, calcBagsFromDimensions, calcCylindricalVolumeCuFt, M_PER_FT, CM_PER_IN,
  type ConcreteResult, type SlabResult, type FootingResult, type CostResult, type BagsResult,
} from './calculations.ts';

export type UnitSystem = 'imperial' | 'metric';
export type RawValue = string | number | null | undefined;

// kind 'dimension': the pages show no message and no result, as before.
// kind 'count' and 'money': the pages show the message under the field.
export interface InputError {
  field: string;
  kind: 'dimension' | 'count' | 'money' | 'waste';
  message: string;
}
export type Outcome<T> = { ok: true; result: T } | { ok: false; error: InputError };

const isEmpty = (raw: RawValue) => raw === null || raw === undefined || String(raw).trim() === '';
const fail = (field: string, kind: InputError['kind'], message: string): { ok: false; error: InputError } =>
  ({ ok: false, error: { field, kind, message } });

// ── Unit conversion (metric input is converted before calculating) ──

/** Length in metres (metric) or feet (imperial) → feet. */
export function lengthToFeet(value: number, unit: UnitSystem): number {
  return unit === 'metric' ? value / M_PER_FT : value;
}

/** Depth in centimetres (metric) or inches (imperial) → inches. */
export function depthToInches(value: number, unit: UnitSystem): number {
  return unit === 'metric' ? value / CM_PER_IN : value;
}

// ── Reading and checking values ──

/** A dimension must be a number greater than 0. Read like a form field (parseFloat). */
export function readDimension(raw: RawValue, field: string, label: string): number | InputError {
  const v = typeof raw === 'number' ? raw : parseFloat(String(raw ?? ''));
  if (!v || v <= 0 || !Number.isFinite(v)) {
    return { field, kind: 'dimension', message: `Enter a ${label.toLowerCase()} greater than 0.` };
  }
  return v;
}

/** A count (slabs, footings) must be a whole number of 1 or more. Empty means 1. */
export function readCount(raw: RawValue, field: string, label: string): number | InputError {
  if (isEmpty(raw)) return 1;
  const v = typeof raw === 'number' ? raw : Number(String(raw).trim());
  if (!Number.isInteger(v) || v < 1) {
    return { field, kind: 'count', message: `${label} must be a whole number of 1 or more.` };
  }
  return v;
}

/** A money value must be 0 or more. Empty gives `whenEmpty`. 0 is a real price. */
export function readMoney<E extends number | null>(raw: RawValue, field: string, label: string, whenEmpty: E): number | E | InputError {
  if (isEmpty(raw)) return whenEmpty;
  const v = typeof raw === 'number' ? raw : parseFloat(String(raw));
  if (!Number.isFinite(v) || v < 0) {
    return { field, kind: 'money', message: `${label} must be 0 or more.` };
  }
  return v;
}

/** Waste as a fraction: 0.10 = 10%. The pages offer 0, 0.05, 0.10 and 0.15. */
export function readWaste(raw: number): number | InputError {
  if (!Number.isFinite(raw) || raw < 0 || raw >= 1) {
    return { field: 'waste', kind: 'waste', message: 'Waste must be a fraction from 0 to less than 1 (0.10 = 10%).' };
  }
  return raw;
}

const isErr = (x: unknown): x is InputError => typeof x === 'object' && x !== null && 'message' in x;

// ── Concrete calculator (homepage) ──

export interface ConcreteInput {
  length: RawValue; // ft, or m when metric
  width: RawValue;  // ft, or m when metric
  depth: RawValue;  // in, or cm when metric
  unit: UnitSystem;
  waste: number;
}

export function concreteFromInput(i: ConcreteInput): Outcome<ConcreteResult> {
  const l = readDimension(i.length, 'length', 'Length'); if (isErr(l)) return { ok: false, error: l };
  const w = readDimension(i.width, 'width', 'Width'); if (isErr(w)) return { ok: false, error: w };
  const d = readDimension(i.depth, 'depth', 'Depth'); if (isErr(d)) return { ok: false, error: d };
  const waste = readWaste(i.waste); if (isErr(waste)) return { ok: false, error: waste };
  return { ok: true, result: calcConcrete(lengthToFeet(l, i.unit), lengthToFeet(w, i.unit), depthToInches(d, i.unit), waste) };
}

// ── Slab calculator ──

export interface SlabInput {
  length: RawValue;    // ft, or m when metric
  width: RawValue;     // ft, or m when metric
  thickness: RawValue; // in, or cm when metric
  count: RawValue;     // number of slabs, empty = 1
  unit: UnitSystem;
  waste: number;
}

export function slabFromInput(i: SlabInput): Outcome<SlabResult> {
  const l = readDimension(i.length, 'length', 'Length'); if (isErr(l)) return { ok: false, error: l };
  const w = readDimension(i.width, 'width', 'Width'); if (isErr(w)) return { ok: false, error: w };
  const t = readDimension(i.thickness, 'thickness', 'Thickness'); if (isErr(t)) return { ok: false, error: t };
  const n = readCount(i.count, 'count', 'Number of slabs'); if (isErr(n)) return { ok: false, error: n };
  const waste = readWaste(i.waste); if (isErr(waste)) return { ok: false, error: waste };
  return { ok: true, result: calcSlab(lengthToFeet(l, i.unit), lengthToFeet(w, i.unit), depthToInches(t, i.unit), n, waste) };
}

// ── Footing calculator (imperial only, as on the page) ──

export interface FootingInput {
  shape: 'rectangular' | 'cylindrical';
  length?: RawValue;   // ft (rectangular)
  width?: RawValue;    // in (rectangular)
  diameter?: RawValue; // in (cylindrical)
  depth: RawValue;     // in
  count: RawValue;     // number of footings, empty = 1
  waste: number;
}

export function footingFromInput(i: FootingInput): Outcome<FootingResult> {
  const waste = readWaste(i.waste); if (isErr(waste)) return { ok: false, error: waste };
  if (i.shape === 'rectangular') {
    const l = readDimension(i.length, 'length', 'Length'); if (isErr(l)) return { ok: false, error: l };
    const w = readDimension(i.width, 'width', 'Width'); if (isErr(w)) return { ok: false, error: w };
    const d = readDimension(i.depth, 'depth', 'Depth'); if (isErr(d)) return { ok: false, error: d };
    const c = readCount(i.count, 'count', 'Number of footings'); if (isErr(c)) return { ok: false, error: c };
    return { ok: true, result: calcFootingRect(l, w, d, c, waste) };
  }
  const dia = readDimension(i.diameter, 'diameter', 'Diameter'); if (isErr(dia)) return { ok: false, error: dia };
  const d = readDimension(i.depth, 'depth', 'Depth'); if (isErr(d)) return { ok: false, error: d };
  const c = readCount(i.count, 'count', 'Number of footings'); if (isErr(c)) return { ok: false, error: c };
  return { ok: true, result: calcFootingCylindrical(dia, d, c, waste) };
}

// ── Cost calculator (imperial only, as on the page) ──

export interface CostInput {
  length: RawValue; // ft
  width: RawValue;  // ft
  depth: RawValue;  // in
  waste: number;
  pricePerYard: RawValue; // $ per yd³, empty = 0
  delivery: RawValue;     // $, empty = 0
  laborPerSqFt: RawValue; // $ per sq ft, empty = 0; ignored when labor is off
  laborOn: boolean;
}

export function costFromInput(i: CostInput): Outcome<CostResult> {
  const l = readDimension(i.length, 'length', 'Length'); if (isErr(l)) return { ok: false, error: l };
  const w = readDimension(i.width, 'width', 'Width'); if (isErr(w)) return { ok: false, error: w };
  const d = readDimension(i.depth, 'depth', 'Depth'); if (isErr(d)) return { ok: false, error: d };
  const waste = readWaste(i.waste); if (isErr(waste)) return { ok: false, error: waste };
  const p = readMoney(i.pricePerYard, 'price', 'Price per cubic yard', 0); if (isErr(p)) return { ok: false, error: p };
  const del = readMoney(i.delivery, 'delivery', 'Delivery fee', 0); if (isErr(del)) return { ok: false, error: del };
  let lab = 0;
  if (i.laborOn) {
    const v = readMoney(i.laborPerSqFt, 'labor', 'Labor cost', 0); if (isErr(v)) return { ok: false, error: v };
    lab = v;
  }
  return { ok: true, result: calcCost(l, w, d, waste, p, del, lab) };
}

// ── Bags calculator (imperial only, as on the page) ──

export type BagSize = 40 | 50 | 60 | 80;

export interface BagsInput {
  mode: 'dimensions' | 'volume' | 'round';
  length?: RawValue; // ft
  width?: RawValue;  // ft
  depth?: RawValue;  // in (slab thickness, or hole depth in round mode)
  diameter?: RawValue; // in (round mode)
  count?: RawValue;    // number of identical holes (round mode); empty = 1
  volume?: RawValue; // cu ft, or cu yd when volumeUnit is 'cuyd'
  volumeUnit?: 'cuft' | 'cuyd'; // default 'cuft'
  waste: number;
  prices: Record<BagSize, RawValue>; // $ per bag; empty = no price
}

const CU_FT_PER_CU_YD = 27;

export function bagsFromInput(i: BagsInput): Outcome<BagsResult> {
  const prices: Record<number, number | null> = {};
  for (const size of [40, 50, 60, 80] as const) {
    const v = readMoney(i.prices[size], `price${size}`, `${size} lb bag price`, null);
    if (isErr(v)) return { ok: false, error: v };
    prices[size] = v;
  }
  const waste = readWaste(i.waste); if (isErr(waste)) return { ok: false, error: waste };
  if (i.mode === 'dimensions') {
    const l = readDimension(i.length, 'length', 'Length'); if (isErr(l)) return { ok: false, error: l };
    const w = readDimension(i.width, 'width', 'Width'); if (isErr(w)) return { ok: false, error: w };
    const d = readDimension(i.depth, 'depth', 'Depth'); if (isErr(d)) return { ok: false, error: d };
    return { ok: true, result: calcBagsFromDimensions(l, w, d, waste, prices) };
  }
  if (i.mode === 'round') {
    // Round post holes and Sonotubes: the same cylinder volume the footing calculator uses,
    // times the number of holes, then the unchanged bag calculation.
    const dia = readDimension(i.diameter, 'diameter', 'Diameter'); if (isErr(dia)) return { ok: false, error: dia };
    const d = readDimension(i.depth, 'depth', 'Depth'); if (isErr(d)) return { ok: false, error: d };
    const n = readCount(i.count, 'count', 'Number of holes'); if (isErr(n)) return { ok: false, error: n };
    return { ok: true, result: calcBags(calcCylindricalVolumeCuFt(dia, d) * n, waste, prices) };
  }
  const v = readDimension(i.volume, 'volume', 'Volume'); if (isErr(v)) return { ok: false, error: v };
  const cuFt = i.volumeUnit === 'cuyd' ? v * CU_FT_PER_CU_YD : v;
  return { ok: true, result: calcBags(cuFt, waste, prices) };
}
