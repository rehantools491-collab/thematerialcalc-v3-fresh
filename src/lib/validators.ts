// Input checks shared by the material calculator pages (via useUnitFields) and the chatbot server.
// Moved unchanged from src/components/materials/useUnitFields.ts.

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
