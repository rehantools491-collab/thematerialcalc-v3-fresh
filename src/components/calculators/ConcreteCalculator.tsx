'use client';

import { useState, useCallback, useRef } from 'react';
import { calcConcrete, formatNumber, type ConcreteResult } from '@/lib/calculations';
import { WASTE_OPTIONS } from '@/lib/constants';

type Unit = 'imperial' | 'metric';
type Field = 'length' | 'width' | 'depth';

// Unit conversions (exact definitions)
const M_PER_FT = 0.3048;
const CM_PER_IN = 2.54;
// Factor from imperial to metric for each field: ft -> m, in -> cm
const TO_METRIC: Record<Field, number> = { length: M_PER_FT, width: M_PER_FT, depth: CM_PER_IN };
const METRIC_DECIMALS: Record<Field, number> = { length: 2, width: 2, depth: 1 };

// Round for display in an input, without trailing zeros (e.g. 3.05, 10.2)
const toInput = (n: number, decimals: number) => String(parseFloat(n.toFixed(decimals)));

export default function ConcreteCalculator() {
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [depth, setDepth] = useState('4');
  const [waste, setWaste] = useState(0.10);
  const [unit, setUnit] = useState<Unit>('imperial');
  const [result, setResult] = useState<{ volume: ConcreteResult; waste: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const isMetric = unit === 'metric';
  const setters: Record<Field, (v: string) => void> = { length: setLength, width: setWidth, depth: setDepth };

  // The value the visitor last typed in each field, and its unit. Unit switches always
  // convert from this original value, so switching back and forth never adds rounding drift.
  const source = useRef<Partial<Record<Field, { value: string; unit: Unit }>>>({ depth: { value: '4', unit: 'imperial' } });

  const editField = (field: Field, value: string) => {
    setters[field](value);
    source.current[field] = { value, unit };
  };

  const inUnit = (field: Field, value: string, from: Unit, to: Unit) => {
    const v = parseFloat(value);
    if (from === to || !Number.isFinite(v) || v <= 0) return value;
    return to === 'metric'
      ? toInput(v * TO_METRIC[field], METRIC_DECIMALS[field])
      : toInput(v / TO_METRIC[field], 2);
  };

  // Switching units converts any values already entered, so nothing has to be retyped.
  // An existing result is shown again straight away in the new unit.
  const switchUnit = (next: Unit) => {
    if (next === unit) return;
    (['length', 'width', 'depth'] as const).forEach((field) => {
      const s = source.current[field];
      if (s) setters[field](inUnit(field, s.value, s.unit, next));
    });
    setUnit(next);
  };

  const calculate = useCallback(() => {
    const l = parseFloat(length);
    const w = parseFloat(width);
    const d = parseFloat(depth);
    if (!l || !w || !d || l <= 0 || w <= 0 || d <= 0) return;
    // The calculation works in feet and inches; convert metric input first
    const lFt = isMetric ? l / M_PER_FT : l;
    const wFt = isMetric ? w / M_PER_FT : w;
    const dIn = isMetric ? d / CM_PER_IN : d;
    setResult({ volume: calcConcrete(lFt, wFt, dIn, waste), waste });
  }, [length, width, depth, waste, isMetric]);

  const reset = () => {
    const defaultDepth = isMetric ? '10' : '4';
    source.current = { depth: { value: defaultDepth, unit } };
    setLength(''); setWidth(''); setDepth(defaultDepth);
    setWaste(0.10); setResult(null); setCopied(false);
  };

  const copyResults = () => {
    if (!result) return;
    const v = result.volume;
    const wastePct = result.waste * 100;
    const text = isMetric
      ? `Concrete Calculator Results\nVolume: ${formatNumber(v.cubicMeters)} m³ (${formatNumber(v.cubicYards)} cubic yards / ${formatNumber(v.cubicFeet)} cu ft)\nWith ${wastePct}% waste: ${formatNumber(v.withWaste.cubicMeters)} m³\nCalculated at thematerialcalc.com`
      : `Concrete Calculator Results\nVolume: ${formatNumber(v.cubicYards)} cubic yards (${formatNumber(v.cubicFeet)} cu ft / ${formatNumber(v.cubicMeters)} m³)\nWith ${wastePct}% waste: ${formatNumber(v.withWaste.cubicYards)} cubic yards\nCalculated at thematerialcalc.com`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="calc-card">
      {/* Unit Toggle */}
      <div className="flex justify-end mb-4">
        <div className="flex bg-gray-50 rounded-lg p-0.5 border border-gray-100" role="group" aria-label="Units">
          {(['imperial', 'metric'] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => switchUnit(u)}
              aria-pressed={unit === u}
              className={`px-4 py-1.5 rounded-md text-[13px] font-medium transition-all ${
                unit === u ? 'bg-navy text-white font-semibold' : 'text-gray-400'
              }`}
            >
              {u === 'imperial' ? 'Imperial' : 'Metric'}
            </button>
          ))}
        </div>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label htmlFor="c-length" className="input-label">Length</label>
          <div className="relative">
            <input
              id="c-length"
              type="number"
              min="0.1"
              step="any"
              value={length}
              onChange={(e) => editField('length', e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && calculate()}
              placeholder="Enter length"
              className="input-field pr-12"
              aria-label={`Length in ${unit === 'imperial' ? 'feet' : 'meters'}`}
            />
            <span className="absolute right-0 top-0 h-12 px-3 flex items-center text-[13px] text-gray-400 bg-gray-50 border-l border-gray-100 rounded-r-lg font-medium">
              {unit === 'imperial' ? 'ft' : 'm'}
            </span>
          </div>
        </div>
        <div>
          <label htmlFor="c-width" className="input-label">Width</label>
          <div className="relative">
            <input
              id="c-width"
              type="number"
              min="0.1"
              step="any"
              value={width}
              onChange={(e) => editField('width', e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && calculate()}
              placeholder="Enter width"
              className="input-field pr-12"
              aria-label={`Width in ${unit === 'imperial' ? 'feet' : 'meters'}`}
            />
            <span className="absolute right-0 top-0 h-12 px-3 flex items-center text-[13px] text-gray-400 bg-gray-50 border-l border-gray-100 rounded-r-lg font-medium">
              {unit === 'imperial' ? 'ft' : 'm'}
            </span>
          </div>
        </div>
        <div className="md:col-span-2">
          <label htmlFor="c-depth" className="input-label">Depth / Thickness</label>
          <div className="relative">
            <input
              id="c-depth"
              type="number"
              min={isMetric ? '1' : '0.5'}
              step="any"
              value={depth}
              onChange={(e) => editField('depth', e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && calculate()}
              placeholder="Enter depth"
              className="input-field pr-12"
              aria-label={`Depth in ${unit === 'imperial' ? 'inches' : 'centimeters'}`}
            />
            <span className="absolute right-0 top-0 h-12 px-3 flex items-center text-[13px] text-gray-400 bg-gray-50 border-l border-gray-100 rounded-r-lg font-medium">
              {unit === 'imperial' ? 'in' : 'cm'}
            </span>
          </div>
        </div>
      </div>

      {/* Waste Factor */}
      <div className="flex items-center gap-2 flex-wrap mb-5">
        <span className="text-sm font-medium text-navy">Waste factor:</span>
        {WASTE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setWaste(opt.value)}
            className={`pill ${waste === opt.value ? 'pill-active' : ''}`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Calculate Button */}
      <button onClick={calculate} className="btn-primary">
        Calculate Concrete
      </button>

      {/* Results */}
      {result && (
        <div className="result-area" aria-live="polite">
          <div className="text-xs font-semibold text-navy uppercase tracking-wider mb-4">Results</div>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="border-l-[3px] border-orange pl-3">
              <div className="text-2xl md:text-[28px] font-bold text-navy tabular-nums">{formatNumber(isMetric ? result.volume.cubicMeters : result.volume.cubicYards)}</div>
              <div className="text-xs font-medium text-gray-400">{isMetric ? 'Cubic meters' : 'Cubic yards'}</div>
            </div>
            <div>
              <div className="text-lg md:text-xl font-semibold text-gray-600 tabular-nums">{formatNumber(isMetric ? result.volume.cubicYards : result.volume.cubicFeet)}</div>
              <div className="text-xs text-gray-400">{isMetric ? 'Cubic yards' : 'Cubic feet'}</div>
            </div>
            <div>
              <div className="text-lg md:text-xl font-semibold text-gray-600 tabular-nums">{formatNumber(isMetric ? result.volume.cubicFeet : result.volume.cubicMeters)}</div>
              <div className="text-xs text-gray-400">{isMetric ? 'Cubic feet' : 'Cubic meters'}</div>
            </div>
          </div>
          {result.waste > 0 && (
            <div className="pt-3 border-t border-dashed border-gray-300 text-sm text-gray-400 flex items-center gap-1.5">
              <svg className="w-4 h-4 text-warning shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              With {result.waste * 100}% waste: <strong className="text-navy">{isMetric ? `${formatNumber(result.volume.withWaste.cubicMeters)} m³` : `${formatNumber(result.volume.withWaste.cubicYards)} cubic yards`}</strong>
            </div>
          )}
          <div className="flex gap-2 mt-4 justify-end">
            <button onClick={copyResults} className="btn-secondary">
              {copied ? '✓ Copied' : 'Copy'}
            </button>
            <button onClick={reset} className="btn-secondary">Reset</button>
          </div>
        </div>
      )}

      {/* Trust Bar */}
      <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-4 justify-center">
        {['Free forever', 'No signup', 'Industry accurate', 'Mobile friendly'].map((t) => (
          <span key={t} className="text-xs text-gray-400 flex items-center gap-1">
            <svg className="w-3.5 h-3.5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
