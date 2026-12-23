'use client';

import { useState, useCallback, useRef } from 'react';
import { formatNumber, M_PER_FT, CM_PER_IN, type SlabResult } from '@/lib/calculations';
import { slabFromInput, type UnitSystem } from '@/lib/concreteInputs';
import { WASTE_OPTIONS, SLAB_PRESETS } from '@/lib/constants';
import Link from 'next/link';
import BrandIcon from '@/components/ui/BrandIcon';

type Unit = UnitSystem;

// Round for display in an input, without trailing zeros (e.g. 3.05, 10.2)
const toInput = (n: number, decimals: number) => String(parseFloat(n.toFixed(decimals)));

type Field = 'length' | 'width' | 'thickness';
// Factor from imperial to metric for each field: ft -> m, in -> cm
const TO_METRIC: Record<Field, number> = { length: M_PER_FT, width: M_PER_FT, thickness: CM_PER_IN };
const METRIC_DECIMALS: Record<Field, number> = { length: 2, width: 2, thickness: 1 };

interface SlabCalcOutput {
  slab: SlabResult;
  slabs: number;
  waste: number;
}

export default function SlabCalculator() {
  const [unit, setUnit] = useState<Unit>('imperial');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [thickness, setThickness] = useState('4');
  const [numSlabs, setNumSlabs] = useState('1');
  const [waste, setWaste] = useState(0.10);
  const [preset, setPreset] = useState<string | null>(null);
  const [result, setResult] = useState<SlabCalcOutput | null>(null);
  const [copied, setCopied] = useState(false);
  const [countError, setCountError] = useState<string | null>(null);

  const isMetric = unit === 'metric';
  const setters: Record<Field, (v: string) => void> = { length: setLength, width: setWidth, thickness: setThickness };

  // The value the visitor last typed in each field, and its unit. Unit switches always
  // convert from this original value, so switching back and forth never adds rounding drift.
  const source = useRef<Partial<Record<Field, { value: string; unit: Unit }>>>({ thickness: { value: '4', unit: 'imperial' } });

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

  const applyPreset = (p: typeof SLAB_PRESETS[number]) => {
    setPreset(p.label);
    // Presets are defined in feet and inches
    (['length', 'width', 'thickness'] as const).forEach((field) => {
      const value = String(p[field]);
      source.current[field] = { value, unit: 'imperial' };
      setters[field](inUnit(field, value, 'imperial', unit));
    });
  };

  // Switching units converts any values already entered, so nothing has to be retyped
  const switchUnit = (next: Unit) => {
    if (next === unit) return;
    (['length', 'width', 'thickness'] as const).forEach((field) => {
      const s = source.current[field];
      if (s) setters[field](inUnit(field, s.value, s.unit, next));
    });
    setUnit(next);
  };

  const calculate = useCallback(() => {
    // Shared with the chatbot: checks the inputs, converts metric to ft and in, then calculates
    const out = slabFromInput({ length, width, thickness, count: numSlabs, unit, waste });
    if (!out.ok) {
      // Invalid dimensions show nothing, as before; an invalid slab count shows a message
      if (out.error.kind === 'count') { setCountError(out.error.message); setResult(null); }
      return;
    }
    setCountError(null);
    setResult({ slab: out.result, slabs: out.result.totalSlabs, waste });
  }, [length, width, thickness, numSlabs, waste, unit]);

  const reset = () => {
    const defaultThickness = isMetric ? '10' : '4';
    source.current = { thickness: { value: defaultThickness, unit } };
    setLength(''); setWidth(''); setThickness(defaultThickness); setNumSlabs('1');
    setWaste(0.10); setPreset(null); setResult(null); setCopied(false); setCountError(null);
  };

  // Display values: totals for all slabs, including waste
  const totals = result && {
    cuYd: result.slab.totals.cubicYards,
    cuFt: result.slab.totals.cubicFeet,
    cuM: result.slab.totals.cubicMeters,
    sqFt: result.slab.totals.areaSqFt,
    sqM: result.slab.totals.areaSqM,
  };

  const copyResults = () => {
    if (!result || !totals) return;
    const text = `Concrete Slab Calculator Results\nSlabs: ${result.slabs}\nVolume with ${result.waste * 100}% waste: ${formatNumber(totals.cuYd)} yd³ (${formatNumber(totals.cuFt)} ft³ / ${formatNumber(totals.cuM)} m³)\nArea: ${formatNumber(totals.sqFt)} sq ft (${formatNumber(totals.sqM)} m²)\nBags: ~${result.slab.bags80} × 80 lb or ~${result.slab.bags60} × 60 lb\nthematerialcalc.com`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="calc-card">
      {/* Presets */}
      <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Project type</div>
      <div className="flex flex-wrap gap-2 mb-5">
        {SLAB_PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => applyPreset(p)}
            className={`preset-btn ${preset === p.label ? 'preset-active' : ''}`}
          >
            {p.label}
          </button>
        ))}
      </div>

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
          <label htmlFor="s-length" className="input-label">Length</label>
          <div className="relative">
            <input id="s-length" type="number" min="0.1" step="any" value={length} onChange={(e) => { editField('length', e.target.value); setPreset(null); }} onKeyDown={(e) => e.key === 'Enter' && calculate()} placeholder="Enter length" className="input-field pr-12" />
            <span className="absolute right-0 top-0 h-12 px-3 flex items-center text-[13px] text-gray-400 bg-gray-50 border-l border-gray-100 rounded-r-lg font-medium">{isMetric ? 'm' : 'ft'}</span>
          </div>
        </div>
        <div>
          <label htmlFor="s-width" className="input-label">Width</label>
          <div className="relative">
            <input id="s-width" type="number" min="0.1" step="any" value={width} onChange={(e) => { editField('width', e.target.value); setPreset(null); }} onKeyDown={(e) => e.key === 'Enter' && calculate()} placeholder="Enter width" className="input-field pr-12" />
            <span className="absolute right-0 top-0 h-12 px-3 flex items-center text-[13px] text-gray-400 bg-gray-50 border-l border-gray-100 rounded-r-lg font-medium">{isMetric ? 'm' : 'ft'}</span>
          </div>
        </div>
        <div>
          <label htmlFor="s-thickness" className="input-label">Thickness</label>
          <div className="relative">
            <input id="s-thickness" type="number" min={isMetric ? '1' : '0.5'} step="any" value={thickness} onChange={(e) => { editField('thickness', e.target.value); setPreset(null); }} onKeyDown={(e) => e.key === 'Enter' && calculate()} placeholder="Enter thickness" className="input-field pr-12" />
            <span className="absolute right-0 top-0 h-12 px-3 flex items-center text-[13px] text-gray-400 bg-gray-50 border-l border-gray-100 rounded-r-lg font-medium">{isMetric ? 'cm' : 'in'}</span>
          </div>
          {preset && <p className="text-[11px] text-gray-400 mt-1">Recommended for {preset.toLowerCase()}</p>}
        </div>
        <div>
          <label htmlFor="s-numslabs" className="input-label">Number of slabs</label>
          <div className="relative">
            <input id="s-numslabs" type="number" min="1" step="1" value={numSlabs} onChange={(e) => setNumSlabs(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && calculate()} className={`input-field pr-12 ${countError ? 'border-error' : ''}`} aria-invalid={countError ? true : undefined} aria-describedby={countError ? 's-numslabs-err' : undefined} />
            <span className="absolute right-0 top-0 h-12 px-3 flex items-center text-[13px] text-gray-400 bg-gray-50 border-l border-gray-100 rounded-r-lg font-medium">#</span>
          </div>
          {countError && <p id="s-numslabs-err" className="text-[12px] text-error mt-1" role="alert">{countError}</p>}
        </div>
      </div>

      {/* Waste Factor */}
      <div className="flex items-center gap-2 flex-wrap mb-5">
        <span className="text-sm font-medium text-navy">Waste factor:</span>
        {WASTE_OPTIONS.map((opt) => (
          <button key={opt.value} onClick={() => setWaste(opt.value)} className={`pill ${waste === opt.value ? 'pill-active' : ''}`}>{opt.label}</button>
        ))}
      </div>

      <button onClick={calculate} className="btn-primary">Calculate Concrete</button>

      {/* Results */}
      {result && totals && (
        <div className="result-area" aria-live="polite">
          <div className="text-xs font-semibold text-navy uppercase tracking-wider mb-4">Results</div>
          <div className="border-l-[3px] border-orange pl-3 mb-3">
            <div className="text-2xl md:text-[28px] font-bold text-navy tabular-nums">
              {formatNumber(isMetric ? totals.cuM : totals.cuYd)}
            </div>
            <div className="text-xs font-medium text-gray-400">
              {isMetric ? 'Cubic meters' : 'Cubic yards'}
              {result.waste > 0 ? ` (with ${result.waste * 100}% waste)` : ''}
              {result.slabs > 1 ? ` · ${result.slabs} slabs` : ''}
            </div>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm mb-3">
            {isMetric ? (
              <div><span className="font-semibold text-gray-600 tabular-nums">{formatNumber(totals.cuYd)}</span> <span className="text-xs text-gray-400">yd³</span></div>
            ) : (
              <div><span className="font-semibold text-gray-600 tabular-nums">{formatNumber(totals.cuM)}</span> <span className="text-xs text-gray-400">m³</span></div>
            )}
            <div><span className="font-semibold text-gray-600 tabular-nums">{formatNumber(totals.cuFt)}</span> <span className="text-xs text-gray-400">ft³</span></div>
            <div><span className="font-semibold text-gray-600 tabular-nums">{formatNumber(isMetric ? totals.sqM : totals.sqFt)}</span> <span className="text-xs text-gray-400">{isMetric ? 'm²' : 'sq ft'}</span></div>
          </div>
          <div className="text-xs text-gray-400 mb-4">
            ~{result.slab.bags80} bags (80 lb) · ~{result.slab.bags60} bags (60 lb)
          </div>

          <div className="flex gap-2 justify-end">
            <button onClick={copyResults} className="btn-secondary">{copied ? '✓ Copied' : 'Copy'}</button>
            <button onClick={reset} className="btn-secondary">Reset</button>
          </div>
        </div>
      )}

      {/* Next steps: always rendered (outside the result panel) so these links are in the initial HTML */}
      <nav aria-label="Next steps" className="mt-4">
        <div className="text-xs font-semibold text-navy uppercase tracking-wider mb-2">Next steps</div>
        <div className="space-y-2">
          <Link href="/concrete-cost-calculator/" className="block p-3 border border-dashed border-gray-300 rounded-lg hover:bg-[#FFFBF5] hover:border-orange transition-colors">
            <span className="text-[13px] font-medium text-gray-600 inline-flex items-center gap-1.5"><BrandIcon name="dollar" size={18} />Estimate the cost of this project</span>
            <span className="text-xs font-semibold text-orange ml-2">Cost calculator →</span>
          </Link>
          <Link href="/concrete-bags-calculator/" className="block p-3 border border-dashed border-gray-300 rounded-lg hover:bg-[#FFFBF5] hover:border-orange transition-colors">
            <span className="text-[13px] font-medium text-gray-600 inline-flex items-center gap-1.5"><BrandIcon name="bag" size={18} />Buying bags instead?</span>
            <span className="text-xs font-semibold text-orange ml-2">Bags calculator →</span>
          </Link>
        </div>
      </nav>

      {/* Features */}
      <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-4 justify-center">
        {['Quick-select presets', 'Adjustable waste factor', 'Imperial & metric', 'No signup required'].map((t) => (
          <span key={t} className="text-xs text-gray-400 flex items-center gap-1">
            <svg className="w-3.5 h-3.5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
