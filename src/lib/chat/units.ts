// Measurement units the chatbot accepts. Gemini passes each measurement exactly as the visitor
// wrote it ({ value, unit }); the server converts it here with exact factors. Gemini never converts.
import { M_PER_FT, CM_PER_IN, M2_PER_FT2, M3_PER_FT3 } from '../calculations.ts';

export const LENGTH_UNITS = ['ft', 'in', 'yd', 'm', 'cm', 'mm'] as const;
export const AREA_UNITS = ['sq_ft', 'sq_yd', 'sq_m'] as const;
export const VOLUME_UNITS = ['cu_ft', 'cu_yd', 'm3'] as const;
export type LengthUnit = (typeof LENGTH_UNITS)[number];
export type AreaUnit = (typeof AREA_UNITS)[number];
export type VolumeUnit = (typeof VOLUME_UNITS)[number];
export type AnyUnit = LengthUnit | AreaUnit | VolumeUnit;

export interface Measurement { value: unknown; unit: unknown }

const MM_PER_IN = CM_PER_IN * 10;

export const isMeasurement = (v: unknown): v is Measurement =>
  !!v && typeof v === 'object' && !Array.isArray(v) && 'value' in v && 'unit' in v;

/** Length → feet. Metres use the same expression as the calculator pages (m / 0.3048). */
export function toFeet(m: Measurement): number {
  const v = Number(m.value);
  switch (m.unit) {
    case 'ft': return v;
    case 'in': return v / 12;
    case 'yd': return v * 3;
    case 'm': return v / M_PER_FT;
    case 'cm': return v / 100 / M_PER_FT;
    case 'mm': return v / 1000 / M_PER_FT;
    default: return NaN;
  }
}

/** Length → inches. Centimetres use the same expression as the calculator pages (cm / 2.54). */
export function toInches(m: Measurement): number {
  const v = Number(m.value);
  switch (m.unit) {
    case 'in': return v;
    case 'ft': return v * 12;
    case 'yd': return v * 36;
    case 'cm': return v / CM_PER_IN;
    case 'mm': return v / MM_PER_IN;
    case 'm': return (v * 100) / CM_PER_IN;
    default: return NaN;
  }
}

export function toSqFt(m: Measurement): number {
  const v = Number(m.value);
  switch (m.unit) {
    case 'sq_ft': return v;
    case 'sq_yd': return v * 9;
    case 'sq_m': return v / M2_PER_FT2;
    default: return NaN;
  }
}

export function toCuFt(m: Measurement): number {
  const v = Number(m.value);
  switch (m.unit) {
    case 'cu_ft': return v;
    case 'cu_yd': return v * 27;
    case 'm3': return v / M3_PER_FT3;
    default: return NaN;
  }
}

export const isMetricUnit = (u: unknown) => u === 'm' || u === 'cm' || u === 'mm' || u === 'sq_m' || u === 'm3';

/** How a visitor may write each unit. Used to check the unit really came from the visitor. */
export const UNIT_PATTERNS: Record<AnyUnit, RegExp> = {
  ft: /\d\s*(ft|feet|foot|')(?![a-z])|\b(feet|foot|ft)\b/,
  in: /\d\s*(in|inch|inches|")(?![a-z])|\b(inch|inches)\b/,
  yd: /\d\s*(yd|yds|yards?)\b/,
  m: /\d\s*(m|meters?|metres?)\b|\b(meters?|metres?)\b/,
  cm: /\d\s*cm\b|\bcm\b|\bcentimet(er|re)s?\b/,
  mm: /\d\s*mm\b|\bmm\b|\bmillimet(er|re)s?\b/,
  sq_ft: /sq\.?\s*ft|square\s*f(ee|oo)t|ft²|ft2\b/,
  sq_yd: /sq\.?\s*yd|square\s*yards?/,
  sq_m: /sq\.?\s*m\b|square\s*met(er|re)s?|m²|m2\b/,
  cu_ft: /cu\.?\s*ft|cubic\s*f(ee|oo)t|ft³|ft3\b/,
  cu_yd: /cu\.?\s*yd|cubic\s*yards?|yd³|yd3\b|\byards? of\b/,
  m3: /m³|m3\b|cubic\s*met(er|re)s?|cu\.?\s*m\b/,
};
