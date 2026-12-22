'use client';

import { useCallback, useRef, useState } from 'react';

export type Unit = 'imperial' | 'metric';

export interface FieldDef {
  /** Multiply an imperial value by this to get the metric value (1 for unitless fields). */
  factor: number;
  /** Decimals shown when a value is converted for display. */
  metricDecimals: number;
  imperialDecimals: number;
}

// Round for display in an input, without trailing zeros (e.g. 3.05, 10.2)
const toInput = (n: number, decimals: number) => String(parseFloat(n.toFixed(decimals)));

/**
 * Number fields that keep the value the visitor last typed, together with its unit. Unit switches
 * always convert from that original value, so switching back and forth never adds rounding drift,
 * and calculations always read the full-precision value (same approach as the slab calculator).
 */
export function useUnitFields<K extends string>(defs: Record<K, FieldDef>, initial: Partial<Record<K, string>>, initialUnit: Unit = 'imperial') {
  const keys = Object.keys(defs) as K[];
  const blank = () => Object.fromEntries(keys.map((k) => [k, initial[k] ?? ''])) as Record<K, string>;
  const [unit, setUnit] = useState<Unit>(initialUnit);
  const [values, setValues] = useState<Record<K, string>>(blank);
  const source = useRef<Partial<Record<K, { value: string; unit: Unit }>>>(
    Object.fromEntries(keys.filter((k) => initial[k] !== undefined).map((k) => [k, { value: initial[k], unit: initialUnit }])) as Partial<Record<K, { value: string; unit: Unit }>>,
  );

  const convert = useCallback((k: K, value: string, from: Unit, to: Unit) => {
    const v = parseFloat(value);
    if (from === to || !Number.isFinite(v)) return value;
    const d = defs[k];
    return to === 'metric' ? toInput(v * d.factor, d.metricDecimals) : toInput(v / d.factor, d.imperialDecimals);
  }, [defs]);

  /** Visitor typed a value in the current unit. */
  const set = (k: K, value: string) => {
    setValues((s) => ({ ...s, [k]: value }));
    source.current[k] = { value, unit };
  };

  /** Program sets a value given in imperial units (presets, material defaults).
   *  Pass displayUnit when the unit is changing in the same event. */
  const setImperial = (k: K, n: number | null, displayUnit: Unit = unit) => {
    if (n === null) {
      source.current[k] = undefined;
      setValues((s) => ({ ...s, [k]: '' }));
      return;
    }
    const value = String(n);
    source.current[k] = { value, unit: 'imperial' };
    // Keep full precision in the source; round only what is shown in the input.
    const shown = displayUnit === 'metric' ? convert(k, value, 'imperial', 'metric') : toInput(n, defs[k].imperialDecimals);
    setValues((s) => ({ ...s, [k]: shown }));
  };

  const switchUnit = (next: Unit) => {
    if (next === unit) return;
    setValues((s) => {
      const out = { ...s };
      for (const k of keys) {
        const src = source.current[k];
        if (src) out[k] = convert(k, src.value, src.unit, next);
      }
      return out;
    });
    setUnit(next);
  };

  /** Full-precision value in imperial units, or NaN when empty or not a number. */
  const imperial = (k: K): number => {
    const src = source.current[k];
    if (!src || src.value.trim() === '') return NaN;
    const v = Number(src.value);
    if (!Number.isFinite(v)) return NaN;
    return src.unit === 'metric' ? v / defs[k].factor : v;
  };

  /** Restore defaults. Default values are always given in imperial units and shown in the current unit. */
  const reset = (next?: Partial<Record<K, string>>) => {
    const init = next ?? initial;
    source.current = Object.fromEntries(keys.filter((k) => init[k] !== undefined).map((k) => [k, { value: init[k], unit: 'imperial' as Unit }])) as Partial<Record<K, { value: string; unit: Unit }>>;
    setValues(Object.fromEntries(keys.map((k) => [k, init[k] === undefined ? '' : convert(k, init[k] as string, 'imperial', unit)])) as Record<K, string>);
  };

  return { unit, isMetric: unit === 'metric', values, set, setImperial, switchUnit, imperial, reset };
}

/** Range check in imperial units; the message shows the range in the visitor's unit. */
export function rangeError(v: number, min: number, max: number, opts: { factor?: number; metric?: boolean; unit: string; decimals?: number; allowZero?: boolean }): string | null {
  if (Number.isNaN(v)) return 'Enter a value';
  if (!opts.allowZero && v <= 0) return 'Must be greater than 0';
  if (opts.allowZero && v < 0) return 'Must be 0 or more';
  if (v < min - 1e-9 || v > max + 1e-9) {
    const f = opts.metric ? opts.factor ?? 1 : 1;
    const d = opts.decimals ?? 2;
    const fmt = (x: number) => parseFloat((x * f).toFixed(d)).toLocaleString('en-US');
    return `Enter ${fmt(min)} to ${fmt(max)} ${opts.unit}`.trim();
  }
  return null;
}

/** Percentage field check (0–50% by default). Value is a percentage number, e.g. 10. */
export function percentError(v: number, max = 50): string | null {
  if (Number.isNaN(v)) return 'Enter a value';
  if (v < 0 || v > max) return `Enter 0 to ${max}%`;
  return null;
}

/** Optional price: empty is fine; otherwise 0–max. */
export function priceError(raw: string, max = 10000): string | null {
  if (raw.trim() === '') return null;
  const v = Number(raw);
  if (!Number.isFinite(v)) return 'Enter a number';
  if (v < 0 || v > max) return `Enter 0 to ${max.toLocaleString('en-US')}`;
  return null;
}
