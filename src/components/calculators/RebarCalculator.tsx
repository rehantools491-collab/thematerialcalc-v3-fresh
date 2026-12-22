'use client';

import { useRef, useState } from 'react';
import { calcRebar, BARS, ftIn, type BarSize, M_PER_FT, MM_PER_IN, KG_PER_LB } from '@/lib/materialCalcs';
import { useUnitFields, rangeError, percentError, priceError, type Unit } from '@/components/materials/useUnitFields';
import { UnitToggle, Field, SelectField, Headline, Stats, Note, Breakdown, ResultActions, NextSteps, Features, fmt, fmtInt, money } from '@/components/materials/ui';

const DEFS = {
  length: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  width: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  spacing: { factor: MM_PER_IN, metricDecimals: 0, imperialDecimals: 2 },
  clearance: { factor: MM_PER_IN, metricDecimals: 0, imperialDecimals: 2 },
  stock: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  lap: { factor: MM_PER_IN, metricDecimals: 0, imperialDecimals: 2 },
  waste: { factor: 1, metricDecimals: 2, imperialDecimals: 2 },
  priceBar: { factor: 1, metricDecimals: 2, imperialDecimals: 2 },
  priceLb: { factor: 1 / KG_PER_LB, metricDecimals: 2, imperialDecimals: 2 },
};
const INITIAL = { clearance: '3', lap: '0', waste: '0' };
type StockChoice = '10' | '20' | '40' | 'custom';

export default function RebarCalculator() {
  const f = useUnitFields(DEFS, INITIAL);
  const [size, setSize] = useState<BarSize>(4);
  const [stockChoice, setStockChoice] = useState<StockChoice>('20');
  const [basis, setBasis] = useState<'bar' | 'weight'>('bar');
  const clearanceTouched = useRef(false);
  const [submitted, setSubmitted] = useState(false);
  const M = f.isMetric;
  const go = () => setSubmitted(true);

  const switchUnit = (u: Unit) => {
    f.switchUnit(u);
    // An untouched clearance shows the spec defaults: 3 in, or 75 mm in Metric.
    if (!clearanceTouched.current) f.setImperial('clearance', u === 'metric' ? 75 / MM_PER_IN : 3, u);
  };

  const L = f.imperial('length'), W = f.imperial('width'), s = f.imperial('spacing'), c = f.imperial('clearance');
  const lap = f.imperial('lap'), w = f.imperial('waste');
  const stockFt = stockChoice === 'custom' ? f.imperial('stock') : Number(stockChoice);
  const priceRaw = basis === 'bar' ? f.values.priceBar : f.values.priceLb;
  const priceNum = priceRaw.trim() === '' ? null : Number(priceRaw);
  const lenOpts = { factor: M_PER_FT, metric: M, unit: M ? 'm' : 'ft' };
  const mm = { factor: MM_PER_IN, metric: M, unit: M ? 'mm' : 'in', decimals: M ? 0 : 2 };

  const errors: Record<string, string | null> = {
    length: rangeError(L, 1, 500, lenOpts),
    width: rangeError(W, 1, 500, lenOpts),
    spacing: rangeError(s, 2, 48, mm),
    clearance: rangeError(c, 0, 12, { ...mm, allowZero: true }),
    stock: stockChoice === 'custom' ? rangeError(stockFt, 4, 60, lenOpts) : null,
    lap: rangeError(lap, 0, 120, { ...mm, allowZero: true }),
    waste: percentError(w),
    price: priceError(priceRaw),
  };
  const valid = Object.values(errors).every((e) => !e);
  const res = submitted && valid ? calcRebar({
    lengthFt: L, widthFt: W, spacingIn: s, clearanceIn: c, size, stockFt, lapIn: lap, waste: w / 100,
    priceBar: basis === 'bar' ? priceNum : null,
    // $/kg in Metric is converted to $/lb for the calculation
    priceLb: basis === 'weight' && priceNum !== null ? (M ? priceNum * KG_PER_LB : priceNum) : null,
  }) : null;
  const r = res && res.ok ? res : null;
  const err = (k: string) => (submitted ? errors[k] : null);
  const reset = () => { f.reset(INITIAL); if (M) f.setImperial('clearance', 75 / MM_PER_IN); clearanceTouched.current = false; setSize(4); setStockChoice('20'); setBasis('bar'); setSubmitted(false); };

  const bar = BARS[size];
  const sizeLabel = M ? `#${size} (${bar.metricLabel})` : `#${size}`;
  const len = (inches: number) => (M ? `${fmt((inches / 12) * M_PER_FT, 3)} m` : ftIn(inches));
  const spc = (inches: number) => (M ? `${fmt(inches * MM_PER_IN, 0)} mm` : `${fmt(inches)} in`);
  const lenFt = (ft: number) => (M ? `${fmt(ft * M_PER_FT, 1)} m` : `${fmt(ft, 1)} ft`);
  const wt = (lb: number) => (M ? `${fmt(lb * KG_PER_LB, 1)} kg` : `${fmt(lb, 1)} lb`);
  const stockLabel = M ? `${fmt(stockFt * M_PER_FT, 2)} m` : `${fmt(stockFt, stockFt % 1 ? 2 : 0)} ft`;
  const patternText = (p: { bars: number; pieces: number[] }) => {
    const groups = new Map<number, number>();
    p.pieces.forEach((x) => groups.set(x, (groups.get(x) ?? 0) + 1));
    const parts = [...groups.entries()].map(([l, n]) => (n > 1 ? `${n} × ${len(l)}` : len(l))).join(' + ');
    return `${fmtInt(p.bars)} bar${p.bars === 1 ? '' : 's'} cut ${parts}`;
  };
  const costLabel = r ? (basis === 'bar' ? `Cost for ${fmtInt(r.barsToBuy)} bars` : `Cost for ${wt(r.buyLb)}`) : '';
  const cost = r ? (basis === 'bar' ? r.costBar : r.costLb) : null;

  const steps = r ? [
    `Bars along the length: ceiling((${fmt(W * 12)} − 2 × ${fmt(c)} − ${bar.diameter}) ÷ ${fmt(s)}) + 1 = ${r.alongLength.count}, spaced ${fmt(r.alongLength.actualSpacingIn)} in`,
    `Bars along the width: ceiling((${fmt(L * 12)} − 2 × ${fmt(c)} − ${bar.diameter}) ÷ ${fmt(s)}) + 1 = ${r.alongWidth.count}, spaced ${fmt(r.alongWidth.actualSpacingIn)} in`,
    `Cut lengths: ${ftIn(r.alongLength.cutIn)} and ${ftIn(r.alongWidth.cutIn)}${r.alongLength.piecesPerRun > 1 || r.alongWidth.piecesPerRun > 1 ? `, spliced with ${fmt(lap)} in laps` : ''}`,
    `Cut list: ${r.cutList.map((g) => `${g.count} × ${ftIn(g.lengthIn)}`).join(', ')} (${r.totalPieces} pieces from both directions)`,
    `Packed longest first into ${fmt(stockFt, 0)} ft bars: ${r.requiredBars} bars; with ${fmt(w, 0)}% waste, rounded up: ${r.barsToBuy}`,
    `Steel in place: ${fmt(r.inPlaceFt, 1)} ft × ${bar.lbPerFt} lb/ft = ${fmt(r.inPlaceLb, 1)} lb`,
    `Bars to buy: ${r.barsToBuy} × ${fmt(stockFt, 0)} ft × ${bar.lbPerFt} lb/ft = ${fmt(r.buyLb, 1)} lb`,
  ] : [];
  const copyText = r ? [
    'Rebar Calculator Results',
    `Buy ${r.barsToBuy} bars of ${sizeLabel} rebar, ${stockLabel} long`,
    `${r.alongLength.count} bars at ${len(r.alongLength.cutIn)} (spacing ${spc(r.alongLength.actualSpacingIn)})`,
    `${r.alongWidth.count} bars at ${len(r.alongWidth.cutIn)} (spacing ${spc(r.alongWidth.actualSpacingIn)})`,
    `Cutting plan: ${r.patterns.map(patternText).join('; ')}`,
    `Steel in place: ${lenFt(r.inPlaceFt)}, ${wt(r.inPlaceLb)}`,
    `Bars to buy: ${lenFt(r.buyFt)}, ${wt(r.buyLb)}`,
    cost !== null ? `${costLabel}: ${money(cost)}` : '',
    'Quantity estimate only. Bar size, spacing, cover and laps must come from your plans or engineer.',
    'thematerialcalc.com',
  ].filter(Boolean).join('\n') : '';

  return (
    <div className="calc-card text-left">
      <UnitToggle unit={f.unit} onChange={switchUnit} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <Field id="rb-length" label="Slab length" value={f.values.length} onChange={(v) => f.set('length', v)} suffix={M ? 'm' : 'ft'} placeholder="e.g. 20" error={err('length')} onEnter={go} />
        <Field id="rb-width" label="Slab width" value={f.values.width} onChange={(v) => f.set('width', v)} suffix={M ? 'm' : 'ft'} placeholder="e.g. 20" error={err('width')} onEnter={go} />
        <SelectField id="rb-size" label="Bar size" value={String(size) as '3' | '4' | '5' | '6'} onChange={(v) => setSize(Number(v) as BarSize)}
          options={([3, 4, 5, 6] as BarSize[]).map((n) => ({ value: String(n) as '3' | '4' | '5' | '6', label: M ? `#${n} (${BARS[n].metricLabel})` : `#${n} (${['3/8', '1/2', '5/8', '3/4'][n - 3]} in)` }))} />
        <Field id="rb-spacing" label="Spacing on center (maximum)" value={f.values.spacing} onChange={(v) => f.set('spacing', v)} suffix={M ? 'mm' : 'in'} placeholder={M ? 'e.g. 300' : 'e.g. 12'} hint="Use the spacing on your plans" error={err('spacing')} onEnter={go} />
        <Field id="rb-clearance" label="Edge clearance" value={f.values.clearance} onChange={(v) => { clearanceTouched.current = true; f.set('clearance', v); }} suffix={M ? 'mm' : 'in'}
          hint="From your plans. 3 in matches ACI cover for concrete cast against soil; formed edges may differ." error={err('clearance')} onEnter={go} />
        <div>
          <SelectField id="rb-stock" label="Stock bar length" value={stockChoice} onChange={setStockChoice} hint="Check your supplier"
            options={[{ value: '10', label: M ? '10 ft (3.05 m)' : '10 ft' }, { value: '20', label: M ? '20 ft (6.10 m)' : '20 ft' }, { value: '40', label: M ? '40 ft (12.19 m)' : '40 ft' }, { value: 'custom', label: 'Custom' }]} />
          {stockChoice === 'custom' && <div className="mt-2"><Field id="rb-stock-custom" label="Custom stock length" value={f.values.stock} onChange={(v) => f.set('stock', v)} suffix={M ? 'm' : 'ft'} error={err('stock')} onEnter={go} /></div>}
        </div>
        <Field id="rb-lap" label="Lap length" value={f.values.lap} onChange={(v) => f.set('lap', v)} suffix={M ? 'mm' : 'in'} hint="From your plans. Needed only when a run is longer than a stock bar." error={err('lap')} onEnter={go} />
        <Field id="rb-waste" label="Waste" value={f.values.waste} onChange={(v) => f.set('waste', v)} suffix="%" hint="Applied to the number of stock bars" error={err('waste')} onEnter={go} />
        <div className="md:col-span-2">
          {basis === 'bar'
            ? <Field id="rb-price" label="Price per bar (optional)" value={f.values.priceBar} onChange={(v) => f.set('priceBar', v)} suffix="$" error={err('price')} onEnter={go} />
            : <Field id="rb-price" label={`Price per ${M ? 'kg' : 'lb'} (optional)`} value={f.values.priceLb} onChange={(v) => f.set('priceLb', v)} suffix="$" error={err('price')} onEnter={go} />}
          <div className="flex gap-1 mt-1.5" role="group" aria-label="Price basis">
            {(['bar', 'weight'] as const).map((b) => (
              <button key={b} type="button" onClick={() => setBasis(b)} aria-pressed={basis === b} className={`text-[12px] px-2 py-0.5 rounded border ${basis === b ? 'bg-navy text-white border-navy' : 'border-gray-100 text-gray-400'}`}>
                {b === 'bar' ? 'per bar' : M ? 'per kg' : 'per lb'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button type="button" onClick={go} className="btn-primary">Calculate Rebar</button>
      {submitted && !valid && <p className="text-sm text-error mt-3" role="alert">Check the highlighted fields.</p>}
      {res && !res.ok && (
        <p className="alert-error text-sm text-gray-600 mt-3" role="alert">
          {res.error === 'clearance' ? 'Edge clearance is too large for this slab.' : 'Lap must be shorter than the stock bar.'}
        </p>
      )}

      {r && (
        <div className="result-area" aria-live="polite">
          <div className="text-xs font-semibold text-navy uppercase tracking-wider mb-4">Results</div>
          <Headline value={`Buy ${fmtInt(r.barsToBuy)} bars of ${sizeLabel} rebar, ${stockLabel} long`} label={w > 0 ? `${r.requiredBars} required + ${fmt(w, 0)}% waste, rounded up` : 'Stock bars needed for the cutting plan'} />
          <Stats items={[
            { label: `Bars along the length (${len(r.alongLength.cutIn)} each)`, value: `${r.alongLength.count} at ${spc(r.alongLength.actualSpacingIn)}` },
            { label: `Bars along the width (${len(r.alongWidth.cutIn)} each)`, value: `${r.alongWidth.count} at ${spc(r.alongWidth.actualSpacingIn)}` },
            ...(r.alongLength.piecesPerRun > 1 ? [{ label: 'Splices per bar along the length', value: `${r.alongLength.piecesPerRun - 1}, final piece ${len(r.alongLength.finalPieceIn)}` }] : []),
            ...(r.alongWidth.piecesPerRun > 1 ? [{ label: 'Splices per bar along the width', value: `${r.alongWidth.piecesPerRun - 1}, final piece ${len(r.alongWidth.finalPieceIn)}` }] : []),
            { label: 'Steel in place', value: `${lenFt(r.inPlaceFt)} · ${wt(r.inPlaceLb)}` },
            { label: 'Bars to buy', value: `${lenFt(r.buyFt)} · ${wt(r.buyLb)}` },
            { label: 'Weight of bars to buy (tons)', value: `${fmt(r.buyLb / 2000, 3)} tons` },
            { label: 'Offcuts', value: lenFt(r.offcutFt) },
          ]} />
          <div className="bg-white/70 rounded-lg px-4 py-3 mb-3">
            <div className="text-sm font-semibold text-navy mb-1">Cutting plan</div>
            <ul className="text-[13px] text-gray-600 space-y-0.5 list-disc pl-5">
              {r.cutList.map((g) => <li key={g.lengthIn}>{g.count} piece{g.count === 1 ? '' : 's'} at {len(g.lengthIn)}</li>)}
            </ul>
            <ul className="text-[13px] text-gray-600 space-y-0.5 list-disc pl-5 mt-2">
              {r.patterns.map((p, i) => <li key={i}>{patternText(p)}</li>)}
            </ul>
          </div>
          {cost !== null && <Stats items={[{ label: costLabel, value: money(cost) }]} />}
          {cost !== null && <p className="text-[12px] text-gray-400 mb-3">Prices vary by region and supplier. Enter your local quote.</p>}
          {(r.alongLength.onlyEdgeBars || r.alongWidth.onlyEdgeBars) && <Note>Only the two edge bars fit at this spacing.</Note>}
          {r.lapWarning && <Note tone="warning">Runs are longer than one stock bar. Enter the lap length from your plans.</Note>}
          <Note>The cutting plan is an estimate. It cuts the longest pieces first and may occasionally use one more stock bar than the mathematical minimum. Quantity estimate only. Bar size, spacing, cover and laps must come from your plans or engineer.</Note>
          <Breakdown steps={steps} />
          <ResultActions copyText={copyText} onReset={reset} />
        </div>
      )}

      <NextSteps links={[
        { href: '/concrete-slab-calculator/', icon: 'slab', text: 'Concrete for the same slab', cta: 'Slab calculator' },
        { href: '/concrete-bags-calculator/', icon: 'bag', text: 'Mixing the concrete from bags?', cta: 'Bags calculator' },
      ]} />
      <Features items={['Bars each way and cut list', 'Stock bars, laps and weight', 'Imperial & metric', 'No signup required']} />
    </div>
  );
}
