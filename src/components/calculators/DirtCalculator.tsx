'use client';

import { useState } from 'react';
import { calcDirt, areaFt2 as shapeArea, DIRT_MATERIALS, type DirtMaterial, type Shape, M_PER_FT, CM_PER_IN, M2_PER_FT2, KGM3_PER_LBFT3, M3_PER_YD3, TONNE_PER_TON } from '@/lib/materialCalcs';
import { useUnitFields, rangeError, percentError, priceError } from '@/components/materials/useUnitFields';
import { LENGTH_FT, DIAMETER_FT, AREA_FT2, DIRT_DEPTH_IN, DIRT_DEPTH_FT, DIRT_DENSITY_LBFT3, DIRT_TRUCK_YD3 } from '@/lib/materialLimits';
import { UnitToggle, Choice, Field, SelectField, Headline, Stats, Note, Breakdown, ResultActions, NextSteps, Features, fmt, fmtInt, money } from '@/components/materials/ui';

const DEFS = {
  length: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  width: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  diameter: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  area: { factor: M2_PER_FT2, metricDecimals: 2, imperialDecimals: 2 },
  depthIn: { factor: CM_PER_IN, metricDecimals: 1, imperialDecimals: 2 },
  depthFt: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  density: { factor: KGM3_PER_LBFT3, metricDecimals: 0, imperialDecimals: 1 },
  compaction: { factor: 1, metricDecimals: 2, imperialDecimals: 2 },
  waste: { factor: 1, metricDecimals: 2, imperialDecimals: 2 },
  truck: { factor: M3_PER_YD3, metricDecimals: 2, imperialDecimals: 2 },
  priceVol: { factor: 1 / M3_PER_YD3, metricDecimals: 2, imperialDecimals: 2 },
  priceWt: { factor: 1 / TONNE_PER_TON, metricDecimals: 2, imperialDecimals: 2 },
};
const INITIAL = { density: '76', compaction: '25', waste: '10', truck: '10' };
const SHAPES: { value: Shape; label: string }[] = [{ value: 'rectangle', label: 'Rectangle' }, { value: 'circle', label: 'Circle' }, { value: 'area', label: 'Known area' }];

export default function DirtCalculator() {
  const f = useUnitFields(DEFS, INITIAL);
  const [shape, setShape] = useState<Shape>('rectangle');
  const [depthUnit, setDepthUnit] = useState<'small' | 'large'>('small');
  const [material, setMaterial] = useState<DirtMaterial>('fill');
  const [basis, setBasis] = useState<'volume' | 'weight'>('volume');
  const [submitted, setSubmitted] = useState(false);
  const M = f.isMetric;
  const go = () => setSubmitted(true);

  const chooseMaterial = (m: DirtMaterial) => {
    setMaterial(m);
    const d = DIRT_MATERIALS[m];
    if (d.density !== null) f.setImperial('density', d.density);
    f.setImperial('compaction', d.compaction * 100);
  };
  const switchDepthUnit = (u: 'small' | 'large') => {
    if (u === depthUnit) return;
    const cur = depthUnit === 'small' ? f.imperial('depthIn') / 12 : f.imperial('depthFt');
    if (Number.isFinite(cur)) {
      if (u === 'small') f.setImperial('depthIn', cur * 12);
      else f.setImperial('depthFt', cur);
    }
    setDepthUnit(u);
  };

  const dims = { length: f.imperial('length'), width: f.imperial('width'), diameter: f.imperial('diameter'), area: f.imperial('area') };
  const depthFt = depthUnit === 'small' ? f.imperial('depthIn') / 12 : f.imperial('depthFt');
  const rho = f.imperial('density'), comp = f.imperial('compaction'), w = f.imperial('waste'), truck = f.imperial('truck');
  const priceRaw = basis === 'volume' ? f.values.priceVol : f.values.priceWt;
  const price = priceRaw.trim() === '' ? null : Number(priceRaw);
  const lenOpts = { factor: M_PER_FT, metric: M, unit: M ? 'm' : 'ft' };

  const errors: Record<string, string | null> = {
    length: shape === 'rectangle' ? rangeError(dims.length, LENGTH_FT.min, LENGTH_FT.max, lenOpts) : null,
    width: shape === 'rectangle' ? rangeError(dims.width, LENGTH_FT.min, LENGTH_FT.max, lenOpts) : null,
    diameter: shape === 'circle' ? rangeError(dims.diameter, DIAMETER_FT.min, DIAMETER_FT.max, lenOpts) : null,
    area: shape === 'area' ? rangeError(dims.area, AREA_FT2.min, AREA_FT2.max, { factor: M2_PER_FT2, metric: M, unit: M ? 'm²' : 'ft²', decimals: 1 }) : null,
    depth: depthUnit === 'small'
      ? rangeError(depthFt * 12, DIRT_DEPTH_IN.min, DIRT_DEPTH_IN.max, { factor: CM_PER_IN, metric: M, unit: M ? 'cm' : 'in', decimals: 1 })
      : rangeError(depthFt, DIRT_DEPTH_FT.min, DIRT_DEPTH_FT.max, { factor: M_PER_FT, metric: M, unit: M ? 'm' : 'ft', decimals: 2 }),
    density: rangeError(rho, DIRT_DENSITY_LBFT3.min, DIRT_DENSITY_LBFT3.max, { factor: KGM3_PER_LBFT3, metric: M, unit: M ? 'kg/m³' : 'lb/ft³', decimals: 0 }),
    compaction: percentError(comp),
    waste: percentError(w),
    truck: rangeError(truck, DIRT_TRUCK_YD3.min, DIRT_TRUCK_YD3.max, { factor: M3_PER_YD3, metric: M, unit: M ? 'm³' : 'yd³', decimals: 2 }),
    price: priceError(priceRaw),
  };
  const valid = Object.values(errors).every((e) => !e);
  const area = shapeArea(shape, dims);
  const priceUnit = basis === 'volume' ? (M ? 'm3' : 'yd3') : (M ? 'tonne' : 'ton');
  const r = submitted && valid ? calcDirt({ areaFt2: area, depthFt, density: rho, compaction: comp / 100, waste: w / 100, truckYd3: truck, price, priceUnit }) : null;
  const err = (k: string) => (submitted ? errors[k] : null);
  const reset = () => { f.reset(INITIAL); setShape('rectangle'); setDepthUnit('small'); setMaterial('fill'); setBasis('volume'); setSubmitted(false); };

  const qtyLabel = r && r.costQuantity !== null
    ? `${fmt(r.costQuantity)} ${{ yd3: 'yd³', m3: 'm³', ton: 'tons', tonne: 'tonnes' }[priceUnit]}` : '';
  const steps = r ? [
    `Area: ${fmt(area)} ft² · depth ${fmt(depthFt, 3)} ft`,
    `Volume of the space: ${fmt(area)} × ${fmt(depthFt, 3)} = ${fmt(r.inPlaceFt3)} ft³ = ${fmt(r.inPlaceYd3)} yd³`,
    `Compaction allowance (${fmt(comp, 0)}%, planning estimate): × ${fmt(1 + comp / 100, 2)}`,
    `Waste allowance (${fmt(w, 0)}%): × ${fmt(1 + w / 100, 2)} = ${fmt(r.orderYd3)} yd³ to order`,
    `Weight: ${fmt(r.orderYd3)} × 27 × ${fmt(rho, 1)} lb/ft³ ÷ 2,000 = ${fmt(r.tons)} tons`,
    `Truckloads: ${fmt(r.orderYd3)} ÷ ${fmt(truck)} yd³ = ${fmt(r.orderYd3 / truck)}, rounded up to ${r.trucks}`,
  ] : [];
  const copyText = r ? [
    'Dirt Calculator Results',
    `Material: ${DIRT_MATERIALS[material].label}`,
    `Order: ${fmt(r.orderYd3)} yd³ (${fmt(r.orderM3)} m³)`,
    `Weight: ${fmt(r.tons)} tons (${fmt(r.tonnes)} tonnes)`,
    `Truckloads: ${r.trucks}`,
    `Volume of the space: ${fmt(r.inPlaceYd3)} yd³ (${fmt(r.inPlaceM3)} m³)`,
    r.cost !== null ? `Cost for ${qtyLabel}: ${money(r.cost)}` : '',
    'thematerialcalc.com',
  ].filter(Boolean).join('\n') : '';

  return (
    <div className="calc-card text-left">
      <UnitToggle unit={f.unit} onChange={f.switchUnit} />
      <Choice label="Shape" value={shape} onChange={setShape} options={SHAPES} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {shape === 'rectangle' && (<>
          <Field id="di-length" label="Length" value={f.values.length} onChange={(v) => f.set('length', v)} suffix={M ? 'm' : 'ft'} placeholder="e.g. 30" error={err('length')} onEnter={go} />
          <Field id="di-width" label="Width" value={f.values.width} onChange={(v) => f.set('width', v)} suffix={M ? 'm' : 'ft'} placeholder="e.g. 20" error={err('width')} onEnter={go} />
        </>)}
        {shape === 'circle' && <Field id="di-diameter" label="Diameter" value={f.values.diameter} onChange={(v) => f.set('diameter', v)} suffix={M ? 'm' : 'ft'} error={err('diameter')} onEnter={go} />}
        {shape === 'area' && <Field id="di-area" label="Area" value={f.values.area} onChange={(v) => f.set('area', v)} suffix={M ? 'm²' : 'ft²'} error={err('area')} onEnter={go} />}
        <div>
          {depthUnit === 'small'
            ? <Field id="di-depth" label="Depth (finished, compacted)" value={f.values.depthIn} onChange={(v) => f.set('depthIn', v)} suffix={M ? 'cm' : 'in'} placeholder={M ? 'e.g. 15' : 'e.g. 6'} error={err('depth')} onEnter={go} />
            : <Field id="di-depth" label="Depth (finished, compacted)" value={f.values.depthFt} onChange={(v) => f.set('depthFt', v)} suffix={M ? 'm' : 'ft'} placeholder="e.g. 1" error={err('depth')} onEnter={go} />}
          <div className="flex gap-1 mt-1.5" role="group" aria-label="Depth unit">
            {(['small', 'large'] as const).map((u) => (
              <button key={u} type="button" onClick={() => switchDepthUnit(u)} aria-pressed={depthUnit === u} className={`text-[12px] px-2 py-0.5 rounded border ${depthUnit === u ? 'bg-navy text-white border-navy' : 'border-gray-100 text-gray-400'}`}>
                {u === 'small' ? (M ? 'cm' : 'inches') : (M ? 'm' : 'feet')}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <SelectField id="di-material" label="Material" value={material} onChange={chooseMaterial}
          options={(Object.keys(DIRT_MATERIALS) as DirtMaterial[]).map((k) => ({ value: k, label: DIRT_MATERIALS[k].label }))}
          hint={material === 'topsoil' ? 'No published topsoil density was found, so this uses the loose moist dirt figure.' : 'Sets the density and a starting compaction allowance.'} />
        <Field id="di-density" label="Density" value={f.values.density} onChange={(v) => f.set('density', v)} suffix={M ? 'kg/m³' : 'lb/ft³'} disabled={material !== 'custom'} hint={material === 'custom' ? "Your supplier's figure" : 'Engineering ToolBox value. Choose Custom to edit.'} error={err('density')} onEnter={go} />
        <Field id="di-compaction" label="Compaction allowance (planning estimate)" value={f.values.compaction} onChange={(v) => f.set('compaction', v)} suffix="%" hint="Soil varies. Use your supplier's or engineer's figure if you have one." error={err('compaction')} onEnter={go} />
        <Field id="di-waste" label="Waste allowance" value={f.values.waste} onChange={(v) => f.set('waste', v)} suffix="%" hint="Planning allowance. Change it to match your supplier." error={err('waste')} onEnter={go} />
        <Field id="di-truck" label="Truck load size" value={f.values.truck} onChange={(v) => f.set('truck', v)} suffix={M ? 'm³' : 'yd³'} hint="Ask your hauler" error={err('truck')} onEnter={go} />
        <div>
          {basis === 'volume'
            ? <Field id="di-price" label={`Price per ${M ? 'm³' : 'cubic yard'} (optional)`} value={f.values.priceVol} onChange={(v) => f.set('priceVol', v)} suffix="$" error={err('price')} onEnter={go} />
            : <Field id="di-price" label={`Price per ${M ? 'tonne' : 'ton'} (optional)`} value={f.values.priceWt} onChange={(v) => f.set('priceWt', v)} suffix="$" error={err('price')} onEnter={go} />}
          <div className="flex gap-1 mt-1.5" role="group" aria-label="Price basis">
            {(['volume', 'weight'] as const).map((b) => (
              <button key={b} type="button" onClick={() => setBasis(b)} aria-pressed={basis === b} className={`text-[12px] px-2 py-0.5 rounded border ${basis === b ? 'bg-navy text-white border-navy' : 'border-gray-100 text-gray-400'}`}>
                {b === 'volume' ? (M ? 'per m³' : 'per yd³') : (M ? 'per tonne' : 'per ton')}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button type="button" onClick={go} className="btn-primary">Calculate Dirt</button>
      {submitted && !valid && <p className="text-sm text-error mt-3" role="alert">Check the highlighted fields.</p>}

      {r && (
        <div className="result-area" aria-live="polite">
          <div className="text-xs font-semibold text-navy uppercase tracking-wider mb-4">Results</div>
          <Headline value={M ? `Order about ${fmt(r.orderM3)} m³` : `Order about ${fmt(r.orderYd3)} cubic yards`} label={`Loose volume to order, with ${fmt(comp, 0)}% compaction and ${fmt(w, 0)}% waste allowances`} />
          <Stats items={[
            { label: M ? 'Order (cubic yards)' : 'Order (cubic meters)', value: M ? `${fmt(r.orderYd3)} yd³` : `${fmt(r.orderM3)} m³` },
            { label: 'Weight', value: `${fmt(r.tons)} tons` },
            { label: 'Weight (metric)', value: `${fmt(r.tonnes)} tonnes` },
            { label: `Truckloads (${fmt(M ? truck * M3_PER_YD3 : truck)} ${M ? 'm³' : 'yd³'} each)`, value: fmtInt(r.trucks) },
            { label: 'Volume of the space', value: `${fmt(r.inPlaceYd3)} yd³ (${fmt(r.inPlaceM3)} m³)` },
          ]} />
          {r.cost !== null && <Stats items={[{ label: `Cost for ${qtyLabel}`, value: money(r.cost) }]} />}
          {r.cost !== null && <p className="text-[12px] text-gray-400 mb-3">Prices vary by region and supplier. Enter your local quote.</p>}
          <Note>The {fmt(comp, 0)}% compaction allowance is a planning estimate, not an engineering value. Fill that must carry a load should follow your plans or engineer.</Note>
          {depthFt > 10 && <Note tone="warning">Deep fills need engineered compaction in lifts. Talk to a contractor.</Note>}
          {r.smallOrder && <Note>Small amounts are often cheaper in bags.</Note>}
          <Breakdown steps={steps} />
          <ResultActions copyText={copyText} onReset={reset} />
        </div>
      )}

      <NextSteps links={[
        { href: '/gravel-calculator/', icon: 'construction', text: 'Add a stone base over the fill', cta: 'Gravel calculator' },
        { href: '/concrete-slab-calculator/', icon: 'slab', text: 'Pouring a slab on the new pad?', cta: 'Slab calculator' },
      ]} />
      <Features items={['Cubic yards, tons and truckloads', 'Editable compaction and waste', 'Imperial & metric', 'No signup required']} />
    </div>
  );
}
