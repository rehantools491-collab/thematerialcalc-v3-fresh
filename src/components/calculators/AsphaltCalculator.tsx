'use client';

import { useState } from 'react';
import { calcAsphalt, ASPHALT_DENSITY, M_PER_FT, CM_PER_IN, M2_PER_FT2, KGM3_PER_LBFT3, TONNE_PER_TON } from '@/lib/materialCalcs';
import { useUnitFields, rangeError, percentError, priceError } from '@/components/materials/useUnitFields';
import { LENGTH_FT, AREA_FT2, ASPHALT_THICKNESS_IN, ASPHALT_DENSITY_LBFT3 } from '@/lib/materialLimits';
import { UnitToggle, Choice, Field, Headline, Stats, Note, Breakdown, ResultActions, NextSteps, Features, fmt, money } from '@/components/materials/ui';

const DEFS = {
  length: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  width: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  area: { factor: M2_PER_FT2, metricDecimals: 2, imperialDecimals: 2 },
  thickness: { factor: CM_PER_IN, metricDecimals: 1, imperialDecimals: 2 },
  density: { factor: KGM3_PER_LBFT3, metricDecimals: 0, imperialDecimals: 1 },
  waste: { factor: 1, metricDecimals: 2, imperialDecimals: 2 },
  price: { factor: 1 / TONNE_PER_TON, metricDecimals: 2, imperialDecimals: 2 },
};
const INITIAL = { density: String(ASPHALT_DENSITY), waste: '10' };
type Mode = 'rectangle' | 'area';

export default function AsphaltCalculator() {
  const f = useUnitFields(DEFS, INITIAL);
  const [mode, setMode] = useState<Mode>('rectangle');
  const [submitted, setSubmitted] = useState(false);
  const M = f.isMetric;

  const L = f.imperial('length'), W = f.imperial('width'), A = f.imperial('area');
  const t = f.imperial('thickness'), rho = f.imperial('density'), w = f.imperial('waste');
  const price = f.values.price.trim() === '' ? null : Number(f.values.price);

  const errors: Record<string, string | null> = {
    length: mode === 'rectangle' ? rangeError(L, LENGTH_FT.min, LENGTH_FT.max, { factor: M_PER_FT, metric: M, unit: M ? 'm' : 'ft' }) : null,
    width: mode === 'rectangle' ? rangeError(W, LENGTH_FT.min, LENGTH_FT.max, { factor: M_PER_FT, metric: M, unit: M ? 'm' : 'ft' }) : null,
    area: mode === 'area' ? rangeError(A, AREA_FT2.min, AREA_FT2.max, { factor: M2_PER_FT2, metric: M, unit: M ? 'm²' : 'ft²', decimals: 1 }) : null,
    thickness: (() => {
      const e = rangeError(t, ASPHALT_THICKNESS_IN.min, ASPHALT_THICKNESS_IN.max, { factor: CM_PER_IN, metric: M, unit: M ? 'cm' : 'in', decimals: 1 });
      return e && e.startsWith('Enter 0.5') && !M ? 'Most paving is under 12 in. Enter 0.5 to 12 in.' : e;
    })(),
    density: (() => {
      const e = rangeError(rho, ASPHALT_DENSITY_LBFT3.min, ASPHALT_DENSITY_LBFT3.max, { factor: KGM3_PER_LBFT3, metric: M, unit: M ? 'kg/m³' : 'lb/ft³', decimals: 0 });
      return e && e.startsWith('Enter') ? `${e}. Ask your plant for its mix density.` : e;
    })(),
    waste: percentError(w),
    price: priceError(f.values.price),
  };
  const valid = Object.values(errors).every((e) => !e);
  const areaFt2 = mode === 'rectangle' ? L * W : A;
  const r = submitted && valid ? calcAsphalt({ areaFt2, thicknessIn: t, density: rho, waste: w / 100, metric: M, price }) : null;
  const err = (k: string) => (submitted ? errors[k] : null);

  const reset = () => { f.reset(INITIAL); setMode('rectangle'); setSubmitted(false); };
  const tonU = M ? 'tonnes' : 'tons';
  const coverage = r ? (M ? r.coverageFt2PerTon * M2_PER_FT2 / TONNE_PER_TON : r.coverageFt2PerTon) : 0;
  const showBoth = r && r.costSuggested !== null && Math.abs(r.suggested - (M ? r.tonnesOrder : r.tonsOrder)) > 1e-9;

  const steps = r ? [
    `Area: ${fmt(areaFt2)} ft²${M ? ` (${fmt(areaFt2 * M2_PER_FT2)} m²)` : ''}`,
    `Volume: ${fmt(areaFt2)} × ${fmt(t, 3)} in ÷ 12 = ${fmt(r.volumeFt3)} ft³ (${fmt(r.netYd3)} yd³)`,
    `Tons before waste: ${fmt(r.volumeFt3)} × ${fmt(rho, 1)} lb/ft³ ÷ 2,000 = ${fmt(r.tonsNet)} tons`,
    `With ${fmt(w, 0)}% waste: ${fmt(r.tonsNet)} × ${fmt(1 + w / 100, 2)} = ${fmt(r.tonsOrder)} tons (${fmt(r.tonnesOrder)} tonnes)`,
    `Suggested order: rounded up to the next 0.5 ${M ? 'tonne' : 'ton'} = ${fmt(r.suggested, 1)} ${tonU}`,
  ] : [];
  const copyText = r ? [
    'Asphalt Calculator Results',
    `Suggested order: ${fmt(r.suggested, 1)} ${tonU}`,
    `With ${fmt(w, 0)}% waste: ${fmt(r.tonsOrder)} tons (${fmt(r.tonnesOrder)} tonnes)`,
    `Before waste: ${fmt(r.tonsNet)} tons`,
    `Volume with waste: ${fmt(r.orderYd3)} yd³ / ${fmt(r.orderM3)} m³`,
    r.costSuggested !== null ? `Cost for suggested order (${fmt(r.suggested, 1)} ${tonU}): ${money(r.costSuggested)}` : '',
    'thematerialcalc.com',
  ].filter(Boolean).join('\n') : '';

  return (
    <div className="calc-card text-left">
      <UnitToggle unit={f.unit} onChange={f.switchUnit} />
      <Choice label="Area" value={mode} onChange={setMode} options={[{ value: 'rectangle', label: 'Length × width' }, { value: 'area', label: 'Known area' }]} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {mode === 'rectangle' ? (
          <>
            <Field id="as-length" label="Length" value={f.values.length} onChange={(v) => f.set('length', v)} suffix={M ? 'm' : 'ft'} placeholder="e.g. 50" error={err('length')} onEnter={() => setSubmitted(true)} />
            <Field id="as-width" label="Width" value={f.values.width} onChange={(v) => f.set('width', v)} suffix={M ? 'm' : 'ft'} placeholder="e.g. 12" error={err('width')} onEnter={() => setSubmitted(true)} />
          </>
        ) : (
          <Field id="as-area" label="Area" value={f.values.area} onChange={(v) => f.set('area', v)} suffix={M ? 'm²' : 'ft²'} error={err('area')} onEnter={() => setSubmitted(true)} />
        )}
        <Field id="as-thickness" label="Compacted thickness" value={f.values.thickness} onChange={(v) => f.set('thickness', v)} suffix={M ? 'cm' : 'in'} placeholder="e.g. 3" hint="Finished depth after rolling" error={err('thickness')} onEnter={() => setSubmitted(true)} />
        <Field id="as-waste" label="Waste allowance" value={f.values.waste} onChange={(v) => f.set('waste', v)} suffix="%" hint="Planning allowance. Change it to match your supplier." error={err('waste')} onEnter={() => setSubmitted(true)} />
        <Field id="as-price" label={`Price per ${M ? 'tonne' : 'ton'} (optional)`} value={f.values.price} onChange={(v) => f.set('price', v)} suffix="$" hint="Enter your local quote to see the cost" error={err('price')} onEnter={() => setSubmitted(true)} />
      </div>
      <details className="mb-5 border border-gray-100 rounded-lg px-4 py-3">
        <summary className="text-sm font-medium text-navy cursor-pointer">Advanced: mix density</summary>
        <div className="mt-3 max-w-xs">
          <Field id="as-density" label="Density of the mix" value={f.values.density} onChange={(v) => f.set('density', v)} suffix={M ? 'kg/m³' : 'lb/ft³'} hint="Default 145 lb/ft³ (Iowa DOT). Use your plant's figure if you have it." error={err('density')} onEnter={() => setSubmitted(true)} />
        </div>
      </details>

      <button type="button" onClick={() => setSubmitted(true)} className="btn-primary">Calculate Asphalt</button>
      {submitted && !valid && <p className="text-sm text-error mt-3" role="alert">Check the highlighted fields.</p>}

      {r && (
        <div className="result-area" aria-live="polite">
          <div className="text-xs font-semibold text-navy uppercase tracking-wider mb-4">Results</div>
          <Headline value={`Order about ${fmt(r.suggested, 1)} ${tonU}`} label={`Suggested order, rounded up to the next 0.5 ${M ? 'tonne' : 'ton'}`} />
          <Stats items={[
            { label: `Tons with ${fmt(w, 0)}% waste`, value: `${fmt(r.tonsOrder)} tons` },
            { label: 'Metric tonnes with waste', value: `${fmt(r.tonnesOrder)} t` },
            { label: 'Tons before waste', value: `${fmt(r.tonsNet)} tons` },
            { label: 'Volume with waste', value: `${fmt(r.orderYd3)} yd³` },
            { label: 'Volume with waste (metric)', value: `${fmt(r.orderM3)} m³` },
            { label: 'Volume with waste (cubic feet)', value: `${fmt(r.orderFt3)} ft³` },
            { label: M ? '1 tonne covers about' : '1 ton covers about', value: `${fmt(coverage, 0)} ${M ? 'm²' : 'ft²'}` },
          ]} />
          {r.costSuggested !== null && (
            <Stats items={[
              { label: `Cost for suggested order (${fmt(r.suggested, 1)} ${tonU})`, value: money(r.costSuggested) },
              ...(showBoth ? [{ label: `Cost for calculated quantity (${fmt(M ? r.tonnesOrder : r.tonsOrder)} ${tonU}, before rounding up)`, value: money(r.costCalculated as number) }] : []),
            ]} />
          )}
          {r.costSuggested !== null && <p className="text-[12px] text-gray-400 mb-3">Prices vary by region and supplier. Enter your local quote.</p>}
          {r.smallJob && <Note>Small quantities may be sold as cold patch in bags instead.</Note>}
          <Breakdown steps={steps} />
          <ResultActions copyText={copyText} onReset={reset} />
        </div>
      )}

      <NextSteps links={[
        { href: '/gravel-calculator/', icon: 'construction', text: 'Size the crushed stone base', cta: 'Gravel calculator' },
        { href: '/concrete-cost-calculator/', icon: 'dollar', text: 'Compare with a concrete driveway', cta: 'Cost calculator' },
      ]} />
      <Features items={['Tons, tonnes and cubic yards', 'Editable density and waste', 'Imperial & metric', 'No signup required']} />
    </div>
  );
}
