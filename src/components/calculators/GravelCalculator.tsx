'use client';

import { useState } from 'react';
import { calcGravel, areaFt2 as shapeArea, GRAVEL_MATERIALS, type GravelMaterial, type Shape, M_PER_FT, CM_PER_IN, M2_PER_FT2, KGM3_PER_LBFT3, M3_PER_YD3, TONNE_PER_TON, L_PER_FT3 } from '@/lib/materialCalcs';
import { useUnitFields, rangeError, percentError, priceError } from '@/components/materials/useUnitFields';
import { LENGTH_FT, DIAMETER_FT, AREA_FT2, GRAVEL_DEPTH_IN, GRAVEL_DENSITY_LBFT3, GRAVEL_BAG_FT3 } from '@/lib/materialLimits';
import { UnitToggle, Choice, Field, SelectField, Headline, Stats, Note, Breakdown, ResultActions, NextSteps, Features, fmt, fmtInt, money } from '@/components/materials/ui';

const DEFS = {
  length: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  width: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  diameter: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  area: { factor: M2_PER_FT2, metricDecimals: 2, imperialDecimals: 2 },
  depth: { factor: CM_PER_IN, metricDecimals: 1, imperialDecimals: 2 },
  density: { factor: KGM3_PER_LBFT3, metricDecimals: 0, imperialDecimals: 1 },
  waste: { factor: 1, metricDecimals: 2, imperialDecimals: 2 },
  bag: { factor: L_PER_FT3, metricDecimals: 1, imperialDecimals: 3 },
  priceYd: { factor: 1 / M3_PER_YD3, metricDecimals: 2, imperialDecimals: 2 },
  priceTon: { factor: 1 / TONNE_PER_TON, metricDecimals: 2, imperialDecimals: 2 },
  priceBag: { factor: 1, metricDecimals: 2, imperialDecimals: 2 },
};
const INITIAL = { density: '105', waste: '10', bag: '0.5' };
type Basis = 'yd3' | 'ton' | 'bag';
const SHAPES: { value: Shape; label: string }[] = [{ value: 'rectangle', label: 'Rectangle' }, { value: 'circle', label: 'Circle' }, { value: 'area', label: 'Known area' }];

export default function GravelCalculator() {
  const f = useUnitFields(DEFS, INITIAL);
  const [shape, setShape] = useState<Shape>('rectangle');
  const [material, setMaterial] = useState<GravelMaterial>('loose');
  const [basis, setBasis] = useState<Basis>('yd3');
  const [submitted, setSubmitted] = useState(false);
  const M = f.isMetric;
  const go = () => setSubmitted(true);

  const chooseMaterial = (m: GravelMaterial) => {
    setMaterial(m);
    const d = GRAVEL_MATERIALS[m].density;
    if (d !== null) f.setImperial('density', d);
  };

  const dims = { length: f.imperial('length'), width: f.imperial('width'), diameter: f.imperial('diameter'), area: f.imperial('area') };
  const depth = f.imperial('depth'), rho = f.imperial('density'), w = f.imperial('waste'), bag = f.imperial('bag');
  const priceKey = basis === 'yd3' ? 'priceYd' : basis === 'ton' ? 'priceTon' : 'priceBag';
  const priceRaw = f.values[priceKey];
  const price = priceRaw.trim() === '' ? null : Number(priceRaw);
  const lenOpts = { factor: M_PER_FT, metric: M, unit: M ? 'm' : 'ft' };

  const errors: Record<string, string | null> = {
    length: shape === 'rectangle' ? rangeError(dims.length, LENGTH_FT.min, LENGTH_FT.max, lenOpts) : null,
    width: shape === 'rectangle' ? rangeError(dims.width, LENGTH_FT.min, LENGTH_FT.max, lenOpts) : null,
    diameter: shape === 'circle' ? rangeError(dims.diameter, DIAMETER_FT.min, DIAMETER_FT.max, lenOpts) : null,
    area: shape === 'area' ? rangeError(dims.area, AREA_FT2.min, AREA_FT2.max, { factor: M2_PER_FT2, metric: M, unit: M ? 'm²' : 'ft²', decimals: 1 }) : null,
    depth: rangeError(depth, GRAVEL_DEPTH_IN.min, GRAVEL_DEPTH_IN.max, { factor: CM_PER_IN, metric: M, unit: M ? 'cm' : 'in', decimals: 1 }),
    density: rangeError(rho, GRAVEL_DENSITY_LBFT3.min, GRAVEL_DENSITY_LBFT3.max, { factor: KGM3_PER_LBFT3, metric: M, unit: M ? 'kg/m³' : 'lb/ft³', decimals: 0 }),
    waste: percentError(w),
    bag: rangeError(bag, GRAVEL_BAG_FT3.min, GRAVEL_BAG_FT3.max, { factor: L_PER_FT3, metric: M, unit: M ? 'L' : 'ft³', decimals: 2 }),
    price: priceError(priceRaw),
  };
  const valid = Object.values(errors).every((e) => !e);
  const area = shapeArea(shape, dims);
  const priceUnit = basis === 'bag' ? 'bag' : basis === 'yd3' ? (M ? 'm3' : 'yd3') : (M ? 'tonne' : 'ton');
  const r = submitted && valid ? calcGravel({ areaFt2: area, depthIn: depth, density: rho, waste: w / 100, bagFt3: bag, price, priceUnit }) : null;
  const err = (k: string) => (submitted ? errors[k] : null);
  const reset = () => { f.reset(INITIAL); setShape('rectangle'); setMaterial('loose'); setBasis('yd3'); setSubmitted(false); };

  const qtyLabel = r && r.costQuantity !== null
    ? (priceUnit === 'bag' ? `${fmtInt(r.costQuantity)} bags` : `${fmt(r.costQuantity)} ${{ yd3: 'yd³', m3: 'm³', ton: 'tons', tonne: 'tonnes' }[priceUnit]}`) : '';
  const bagLabel = M ? `${fmt(bag * L_PER_FT3, 1)} L` : `${fmt(bag, 2)} ft³`;
  const steps = r ? [
    `Area: ${fmt(area)} ft²`,
    `Net volume: ${fmt(area)} × ${fmt(depth, 3)} in ÷ 12 = ${fmt(r.netFt3)} ft³ (${fmt(r.netYd3)} yd³)`,
    `With ${fmt(w, 0)}% waste: ${fmt(r.orderFt3)} ft³ = ${fmt(r.orderYd3)} yd³`,
    `Weight: ${fmt(r.orderFt3)} ft³ × ${fmt(rho, 1)} lb/ft³ ÷ 2,000 = ${fmt(r.tons)} tons`,
    `Bags: ${fmt(r.orderFt3)} ft³ ÷ ${fmt(bag, 2)} ft³ = ${fmt(r.orderFt3 / bag)}, rounded up to ${fmtInt(r.bags)}`,
  ] : [];
  const copyText = r ? [
    'Gravel Calculator Results',
    `Material: ${GRAVEL_MATERIALS[material].label}`,
    `Order: ${fmt(r.orderYd3)} yd³ (${fmt(r.orderM3)} m³)`,
    `Weight: ${fmt(r.tons)} tons (${fmt(r.tonnes)} tonnes)`,
    `Bags (${bagLabel}): ${fmtInt(r.bags)}`,
    r.cost !== null ? `Cost for ${qtyLabel}: ${money(r.cost)}` : '',
    'thematerialcalc.com',
  ].filter(Boolean).join('\n') : '';

  return (
    <div className="calc-card text-left">
      <UnitToggle unit={f.unit} onChange={f.switchUnit} />
      <Choice label="Shape" value={shape} onChange={setShape} options={SHAPES} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {shape === 'rectangle' && (<>
          <Field id="gr-length" label="Length" value={f.values.length} onChange={(v) => f.set('length', v)} suffix={M ? 'm' : 'ft'} placeholder="e.g. 40" error={err('length')} onEnter={go} />
          <Field id="gr-width" label="Width" value={f.values.width} onChange={(v) => f.set('width', v)} suffix={M ? 'm' : 'ft'} placeholder="e.g. 10" error={err('width')} onEnter={go} />
        </>)}
        {shape === 'circle' && <Field id="gr-diameter" label="Diameter" value={f.values.diameter} onChange={(v) => f.set('diameter', v)} suffix={M ? 'm' : 'ft'} error={err('diameter')} onEnter={go} />}
        {shape === 'area' && <Field id="gr-area" label="Area" value={f.values.area} onChange={(v) => f.set('area', v)} suffix={M ? 'm²' : 'ft²'} error={err('area')} onEnter={go} />}
        <Field id="gr-depth" label="Depth" value={f.values.depth} onChange={(v) => f.set('depth', v)} suffix={M ? 'cm' : 'in'} placeholder={M ? 'e.g. 10' : 'e.g. 4'} error={err('depth')} onEnter={go} />
        <SelectField id="gr-material" label="Material" value={material} onChange={chooseMaterial}
          options={(Object.keys(GRAVEL_MATERIALS) as GravelMaterial[]).map((k) => ({ value: k, label: GRAVEL_MATERIALS[k].label }))}
          hint="Pea gravel and river rock use the loose setting" />
        <Field id="gr-density" label="Density" value={f.values.density} onChange={(v) => f.set('density', v)} suffix={M ? 'kg/m³' : 'lb/ft³'} disabled={material !== 'custom'}
          hint={material === 'custom' ? 'Supplier gives tons per yd³? Multiply by 74.07 for lb/ft³.' : 'Choose Custom to enter your supplier\u2019s figure.'} error={err('density')} onEnter={go} />
        <Field id="gr-waste" label="Waste allowance" value={f.values.waste} onChange={(v) => f.set('waste', v)} suffix="%" hint="Planning allowance. Change it to match your supplier." error={err('waste')} onEnter={go} />
        <Field id="gr-bag" label="Bag size" value={f.values.bag} onChange={(v) => f.set('bag', v)} suffix={M ? 'L' : 'ft³'} hint="Check the bag label" error={err('bag')} onEnter={go} />
        <div className="md:col-span-2">
          {basis === 'yd3' && <Field id="gr-price" label={`Price per ${M ? 'm³' : 'cubic yard'} (optional)`} value={f.values.priceYd} onChange={(v) => f.set('priceYd', v)} suffix="$" error={err('price')} onEnter={go} />}
          {basis === 'ton' && <Field id="gr-price" label={`Price per ${M ? 'tonne' : 'ton'} (optional)`} value={f.values.priceTon} onChange={(v) => f.set('priceTon', v)} suffix="$" error={err('price')} onEnter={go} />}
          {basis === 'bag' && <Field id="gr-price" label="Price per bag (optional)" value={f.values.priceBag} onChange={(v) => f.set('priceBag', v)} suffix="$" error={err('price')} onEnter={go} />}
          <div className="flex gap-1 mt-1.5" role="group" aria-label="Price basis">
            {(['yd3', 'ton', 'bag'] as const).map((b) => (
              <button key={b} type="button" onClick={() => setBasis(b)} aria-pressed={basis === b} className={`text-[12px] px-2 py-0.5 rounded border ${basis === b ? 'bg-navy text-white border-navy' : 'border-gray-100 text-gray-400'}`}>
                {b === 'yd3' ? (M ? 'per m³' : 'per yd³') : b === 'ton' ? (M ? 'per tonne' : 'per ton') : 'per bag'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button type="button" onClick={go} className="btn-primary">Calculate Gravel</button>
      {submitted && !valid && <p className="text-sm text-error mt-3" role="alert">Check the highlighted fields.</p>}

      {r && (
        <div className="result-area" aria-live="polite">
          <div className="text-xs font-semibold text-navy uppercase tracking-wider mb-4">Results</div>
          <Headline value={M ? `Order about ${fmt(r.orderM3)} m³ (${fmt(r.tonnes)} tonnes)` : `Order about ${fmt(r.orderYd3)} cubic yards (${fmt(r.tons)} tons)`} label={`${GRAVEL_MATERIALS[material].label}, with ${fmt(w, 0)}% waste`} />
          <Stats items={[
            { label: 'Cubic yards with waste', value: `${fmt(r.orderYd3)} yd³` },
            { label: 'Cubic meters with waste', value: `${fmt(r.orderM3)} m³` },
            { label: 'Net volume before waste', value: `${fmt(r.netYd3)} yd³ (${fmt(r.netM3)} m³)` },
            { label: 'Weight', value: `${fmt(r.tons)} tons` },
            { label: 'Weight (metric)', value: `${fmt(r.tonnes)} tonnes` },
            { label: `Bags (${bagLabel})`, value: fmtInt(r.bags) },
            { label: '1 cubic yard covers', value: `${fmt(r.coverageFt2PerYd3, 0)} ft² at this depth` },
          ]} />
          {r.cost !== null && <Stats items={[{ label: `Cost for ${qtyLabel}`, value: money(r.cost) }]} />}
          {r.cost !== null && <p className="text-[12px] text-gray-400 mb-3">Prices vary by region and supplier. Enter your local quote.</p>}
          {r.bags > 54 && <Note>For more than about 1 yd³, bulk delivery is usually cheaper.</Note>}
          {material === 'loose' && depth > 12 && <Note tone="warning">Thick layers are usually placed as compacted base. Consider the crushed stone base setting.</Note>}
          <Breakdown steps={steps} />
          <ResultActions copyText={copyText} onReset={reset} />
        </div>
      )}

      <NextSteps links={[
        { href: '/concrete-slab-calculator/', icon: 'slab', text: 'Pouring a slab on this base?', cta: 'Slab calculator' },
        { href: '/rebar-calculator/', icon: 'construction', text: 'Reinforcing the slab?', cta: 'Rebar calculator' },
        { href: '/asphalt-calculator/', icon: 'construction', text: 'Paving over the base?', cta: 'Asphalt calculator' },
      ]} />
      <Features items={['Cubic yards, tons and bags', 'Loose or compacted stone', 'Imperial & metric', 'No signup required']} />
    </div>
  );
}
