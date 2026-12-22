'use client';

import { useRef, useState } from 'react';
import { calcBrick, BRICK_SIZES, BRICKS_PER_BAG, type BrickSize, M_PER_FT, MM_PER_IN, M2_PER_FT2 } from '@/lib/materialCalcs';
import { useUnitFields, rangeError, percentError, priceError, type Unit } from '@/components/materials/useUnitFields';
import { UnitToggle, Choice, Field, SelectField, Headline, Stats, Note, Breakdown, ResultActions, NextSteps, Features, fmt, fmtInt, money } from '@/components/materials/ui';

const DEFS = {
  length: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  height: { factor: M_PER_FT, metricDecimals: 2, imperialDecimals: 2 },
  area: { factor: M2_PER_FT2, metricDecimals: 2, imperialDecimals: 2 },
  cL: { factor: MM_PER_IN, metricDecimals: 1, imperialDecimals: 3 },
  cH: { factor: MM_PER_IN, metricDecimals: 1, imperialDecimals: 3 },
  cD: { factor: MM_PER_IN, metricDecimals: 1, imperialDecimals: 3 },
  joint: { factor: MM_PER_IN, metricDecimals: 1, imperialDecimals: 3 },
  brickWaste: { factor: 1, metricDecimals: 2, imperialDecimals: 2 },
  mortarWaste: { factor: 1, metricDecimals: 2, imperialDecimals: 2 },
  perBag: { factor: 1, metricDecimals: 2, imperialDecimals: 2 },
  priceBrick: { factor: 1, metricDecimals: 2, imperialDecimals: 2 },
  priceBag: { factor: 1, metricDecimals: 2, imperialDecimals: 2 },
};
const INITIAL = { joint: '0.375', brickWaste: '5', mortarWaste: '20', perBag: String(BRICKS_PER_BAG) };
const SIZE_OPTIONS = ([...Object.keys(BRICK_SIZES), 'custom'] as BrickSize[]).map((k) => ({ value: k, label: k === 'custom' ? 'Custom size' : BRICK_SIZES[k as Exclude<BrickSize, 'custom'>].label }));

interface Src { value: string; unit: Unit }
interface OpeningRow { id: number; w?: Src; h?: Src; count: string }
const toInput = (n: number, d: number) => String(parseFloat(n.toFixed(d)));
const show = (s: Src | undefined, unit: Unit) => {
  if (!s) return '';
  const v = parseFloat(s.value);
  if (s.unit === unit || !Number.isFinite(v)) return s.value;
  return unit === 'metric' ? toInput(v * M_PER_FT, 2) : toInput(v / M_PER_FT, 2);
};
const ftOf = (s: Src | undefined) => {
  if (!s || s.value.trim() === '') return NaN;
  const v = Number(s.value);
  return s.unit === 'metric' ? v / M_PER_FT : v;
};

export default function BrickCalculator() {
  const f = useUnitFields(DEFS, INITIAL);
  const [mode, setMode] = useState<'lh' | 'area'>('lh');
  const [size, setSize] = useState<BrickSize>('modular');
  const sizeTouched = useRef(false);
  const [rows, setRows] = useState<OpeningRow[]>([]);
  const nextId = useRef(1);
  const [submitted, setSubmitted] = useState(false);
  const M = f.isMetric;
  const go = () => setSubmitted(true);

  const chooseSize = (s: BrickSize, touched = true) => {
    if (touched) sizeTouched.current = true;
    setSize(s);
    if (s !== 'custom') f.setImperial('joint', BRICK_SIZES[s].joint);
  };
  const switchUnit = (u: Unit) => {
    f.switchUnit(u);
    // The unit toggle changes only the default brick, never the visitor's own choice.
    if (!sizeTouched.current) {
      const s: BrickSize = u === 'metric' ? 'uk' : 'modular';
      setSize(s);
      f.setImperial('joint', BRICK_SIZES[s].joint, u);
    }
  };
  const editRow = (id: number, key: 'w' | 'h' | 'count', value: string) =>
    setRows((rs) => rs.map((r) => (r.id !== id ? r : key === 'count' ? { ...r, count: value } : { ...r, [key]: { value, unit: f.unit } })));

  const L = f.imperial('length'), H = f.imperial('height'), A = f.imperial('area');
  const dims = size === 'custom'
    ? { L: f.imperial('cL'), H: f.imperial('cH'), D: f.imperial('cD') }
    : { L: BRICK_SIZES[size].L, H: BRICK_SIZES[size].H, D: BRICK_SIZES[size].D };
  const joint = f.imperial('joint'), bw = f.imperial('brickWaste'), mw = f.imperial('mortarWaste'), perBag = f.imperial('perBag');
  const lenOpts = { factor: M_PER_FT, metric: M, unit: M ? 'm' : 'ft' };
  const mmOpts = (u: string) => ({ factor: MM_PER_IN, metric: M, unit: M ? 'mm' : u, decimals: M ? 0 : 3 });

  const rowErrors = rows.map((r) => {
    const w = rangeError(ftOf(r.w), 0.1, 100, lenOpts);
    const h = rangeError(ftOf(r.h), 0.1, 100, lenOpts);
    const c = Number(r.count);
    const ce = r.count.trim() === '' ? 'Enter a value' : !Number.isInteger(c) || c < 1 || c > 50 ? 'Enter 1 to 50' : null;
    return { w, h, c: ce };
  });
  const openingsFt2 = rows.reduce((s, r) => s + ftOf(r.w) * ftOf(r.h) * Number(r.count), 0);
  const grossFt2 = mode === 'lh' ? L * H : A;

  const errors: Record<string, string | null> = {
    length: mode === 'lh' ? rangeError(L, 0.5, 1000, lenOpts) : null,
    height: mode === 'lh' ? rangeError(H, 0.5, 100, lenOpts) : null,
    area: mode === 'area' ? rangeError(A, 1, 100_000, { factor: M2_PER_FT2, metric: M, unit: M ? 'm²' : 'ft²', decimals: 1 }) : null,
    cL: size === 'custom' ? rangeError(dims.L, 3, 24, mmOpts('in')) : null,
    cH: size === 'custom' ? rangeError(dims.H, 1, 8, mmOpts('in')) : null,
    cD: size === 'custom' ? rangeError(dims.D, 2, 12, mmOpts('in')) : null,
    joint: rangeError(joint, 0.125, 1, mmOpts('in')),
    brickWaste: percentError(bw),
    mortarWaste: percentError(mw),
    perBag: rangeError(perBag, 10, 60, { unit: 'bricks', decimals: 0 }),
    priceBrick: priceError(f.values.priceBrick, 100),
    priceBag: priceError(f.values.priceBag, 200),
  };
  const valid = Object.values(errors).every((e) => !e) && rowErrors.every((e) => !e.w && !e.h && !e.c);
  const res = submitted && valid ? calcBrick({
    grossFt2, openingsFt2, L: dims.L, H: dims.H, D: dims.D, joint, brickWaste: bw / 100, mortarWaste: mw / 100, bricksPerBag: perBag,
    pricePerBrick: f.values.priceBrick.trim() ? Number(f.values.priceBrick) : null,
    pricePerBag: f.values.priceBag.trim() ? Number(f.values.priceBag) : null,
  }) : null;
  const r = res && res.ok ? res : null;
  const err = (k: string) => (submitted ? errors[k] : null);
  const reset = () => { f.reset(INITIAL); setMode('lh'); sizeTouched.current = false; setSize(M ? 'uk' : 'modular'); if (M) f.setImperial('joint', BRICK_SIZES.uk.joint); setRows([]); setSubmitted(false); };

  const steps = r ? [
    `Gross area ${fmt(grossFt2)} ft² − openings ${fmt(openingsFt2)} ft² = net ${fmt(r.netFt2)} ft²`,
    `Bricks per ft²: 144 ÷ ((${fmt(dims.L, 3)} + ${fmt(joint, 3)}) × (${fmt(dims.H, 3)} + ${fmt(joint, 3)})) = ${fmt(r.bricksPerFt2, 3)}`,
    `Net bricks: ${fmt(r.netFt2)} × ${fmt(r.bricksPerFt2, 3)} = ${fmt(r.netBricks, 1)}; with ${fmt(bw, 0)}% waste, rounded up: ${fmtInt(r.bricksToBuy)}`,
    `Mortar per brick: (${fmt(dims.L, 3)} + ${fmt(dims.H, 3)} + ${fmt(joint, 3)}) × ${fmt(joint, 3)} × ${fmt(dims.D, 3)} = ${fmt(r.mortarPerBrickIn3)} in³`,
    `Mortar volume: ${fmt(r.netBricks, 1)} × ${fmt(r.mortarPerBrickIn3)} ÷ 1,728 × ${fmt(1 + mw / 100, 2)} = ${fmt(r.mortarFt3)} ft³`,
    `Bags: ${fmt(r.netBricks, 1)} × ${fmt(1 + mw / 100, 2)} × (${fmt(r.mortarPerBrickIn3)} ÷ 14.44) ÷ ${fmt(perBag, 0)} = ${fmt(r.bagUnits)}, rounded up to ${fmtInt(r.bags)}`,
  ] : [];
  const copyText = r ? [
    'Brick Calculator Results',
    `Bricks to buy: ${fmtInt(r.bricksToBuy)} (${fmt(r.netBricks, 1)} before ${fmt(bw, 0)}% waste)`,
    `Mortar: ${fmt(r.mortarFt3)} ft³ (${fmt(r.mortarM3, 3)} m³), with ${fmt(mw, 0)}% waste`,
    `80 lb mortar bags (minimum estimate): ${fmtInt(r.bags)}`,
    `Net wall area: ${fmt(r.netFt2)} ft² (${fmt(r.netFt2 * M2_PER_FT2)} m²)`,
    r.cost !== null ? `Cost for ${fmtInt(r.bricksToBuy)} bricks and ${fmtInt(r.bags)} bags: ${money(r.cost)}` : '',
    'Single wythe, running bond. thematerialcalc.com',
  ].filter(Boolean).join('\n') : '';

  return (
    <div className="calc-card text-left">
      <UnitToggle unit={f.unit} onChange={switchUnit} />
      <Choice label="Wall" value={mode} onChange={setMode} options={[{ value: 'lh', label: 'Length × height' }, { value: 'area', label: 'Known area' }]} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {mode === 'lh' ? (<>
          <Field id="br-length" label="Wall length" value={f.values.length} onChange={(v) => f.set('length', v)} suffix={M ? 'm' : 'ft'} placeholder="e.g. 30" error={err('length')} onEnter={go} />
          <Field id="br-height" label="Wall height" value={f.values.height} onChange={(v) => f.set('height', v)} suffix={M ? 'm' : 'ft'} placeholder="e.g. 8" error={err('height')} onEnter={go} />
        </>) : (
          <Field id="br-area" label="Wall area" value={f.values.area} onChange={(v) => f.set('area', v)} suffix={M ? 'm²' : 'ft²'} error={err('area')} onEnter={go} />
        )}
        <SelectField id="br-size" label="Brick size (actual dimensions)" value={size} onChange={(v) => chooseSize(v)} options={SIZE_OPTIONS} />
        <Field id="br-joint" label="Mortar joint" value={f.values.joint} onChange={(v) => f.set('joint', v)} suffix={M ? 'mm' : 'in'} hint={M ? 'UK standard: 10 mm' : 'U.S. brickwork usually uses 3/8 in (0.375)'} error={err('joint')} onEnter={go} />
      </div>
      {size === 'custom' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <Field id="br-cl" label="Brick length" value={f.values.cL} onChange={(v) => f.set('cL', v)} suffix={M ? 'mm' : 'in'} error={err('cL')} onEnter={go} />
          <Field id="br-ch" label="Brick height" value={f.values.cH} onChange={(v) => f.set('cH', v)} suffix={M ? 'mm' : 'in'} error={err('cH')} onEnter={go} />
          <Field id="br-cd" label="Brick depth" value={f.values.cD} onChange={(v) => f.set('cD', v)} suffix={M ? 'mm' : 'in'} error={err('cD')} onEnter={go} />
        </div>
      )}

      <fieldset className="mb-4 border border-gray-100 rounded-lg p-4">
        <legend className="input-label px-1">Doors, windows and other openings</legend>
        {rows.length === 0 && <p className="text-[13px] text-gray-400 mb-2">No openings added.</p>}
        {rows.map((row, i) => (
          <div key={row.id} className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_90px_auto] gap-3 items-start mb-3">
            <Field id={`br-ow-${row.id}`} label={`Opening ${i + 1} width`} value={show(row.w, f.unit)} onChange={(v) => editRow(row.id, 'w', v)} suffix={M ? 'm' : 'ft'} error={submitted ? rowErrors[i].w : null} />
            <Field id={`br-oh-${row.id}`} label={`Opening ${i + 1} height`} value={show(row.h, f.unit)} onChange={(v) => editRow(row.id, 'h', v)} suffix={M ? 'm' : 'ft'} error={submitted ? rowErrors[i].h : null} />
            <Field id={`br-oc-${row.id}`} label="Count" value={row.count} onChange={(v) => editRow(row.id, 'count', v)} error={submitted ? rowErrors[i].c : null} />
            <button type="button" onClick={() => setRows((rs) => rs.filter((r) => r.id !== row.id))} className="btn-secondary sm:mt-7" aria-label={`Remove opening ${i + 1}`}>Remove</button>
          </div>
        ))}
        <button type="button" onClick={() => setRows((rs) => [...rs, { id: nextId.current++, count: '1' }])} className="btn-link">+ Add opening</button>
      </fieldset>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
        <Field id="br-bw" label="Brick waste" value={f.values.brickWaste} onChange={(v) => f.set('brickWaste', v)} suffix="%" hint="BIA recommends at least 5%" error={err('brickWaste')} onEnter={go} />
        <Field id="br-mw" label="Mortar waste" value={f.values.mortarWaste} onChange={(v) => f.set('mortarWaste', v)} suffix="%" hint="BIA suggests 15 to 25%" error={err('mortarWaste')} onEnter={go} />
        <Field id="br-perbag" label="Bricks per 80 lb bag, for an 8 in standard brick" value={f.values.perBag} onChange={(v) => f.set('perBag', v)} hint="QUIKRETE Mason Mix: up to 37" error={err('perBag')} onEnter={go} />
        <div />
        <Field id="br-pbrick" label="Price per brick (optional)" value={f.values.priceBrick} onChange={(v) => f.set('priceBrick', v)} suffix="$" error={err('priceBrick')} onEnter={go} />
        <Field id="br-pbag" label="Price per bag (optional)" value={f.values.priceBag} onChange={(v) => f.set('priceBag', v)} suffix="$" error={err('priceBag')} onEnter={go} />
      </div>

      <button type="button" onClick={go} className="btn-primary">Calculate Bricks</button>
      {submitted && !valid && <p className="text-sm text-error mt-3" role="alert">Check the highlighted fields.</p>}
      {res && !res.ok && <p className="alert-error text-sm text-gray-600 mt-3" role="alert">Openings can&apos;t be larger than the wall.</p>}

      {r && (
        <div className="result-area" aria-live="polite">
          <div className="text-xs font-semibold text-navy uppercase tracking-wider mb-4">Results</div>
          <Headline value={`Buy ${fmtInt(r.bricksToBuy)} bricks`} label={`Includes ${fmt(bw, 0)}% brick waste · single wythe, running bond`} />
          <Stats items={[
            { label: 'Net bricks (before waste)', value: fmt(r.netBricks, 1) },
            { label: M ? 'Bricks per m²' : 'Bricks per ft²', value: M ? fmt(r.bricksPerM2) : fmt(r.bricksPerFt2, 3) },
            { label: `Mortar in the joints (with ${fmt(mw, 0)}% waste)`, value: `${fmt(r.mortarFt3)} ft³ (${fmt(r.mortarM3, 3)} m³)` },
            { label: '80 lb mortar bags (minimum)', value: fmtInt(r.bags) },
            { label: 'Net wall area', value: M ? `${fmt(r.netFt2 * M2_PER_FT2)} m²` : `${fmt(r.netFt2)} ft²` },
          ]} />
          {r.cost !== null && <Stats items={[{ label: `Cost for ${fmtInt(r.bricksToBuy)} bricks and ${fmtInt(r.bags)} bags`, value: money(r.cost) }]} />}
          {r.cost !== null && <p className="text-[12px] text-gray-400 mb-3">Prices vary by region and supplier. Enter your local quote.</p>}
          <Note>The bag count is a minimum estimate. It uses QUIKRETE&apos;s published coverage of up to 37 standard bricks per 80 lb bag, taken to mean an 8 in standard brick with a 3/8 in joint, plus your mortar waste. The manufacturer doesn&apos;t publish a confirmed cubic-foot yield, so the bag count can&apos;t be worked out from the mortar volume.</Note>
          {joint > 0.75 && <Note tone="warning">Joints this wide are unusual. Check your spec.</Note>}
          <Breakdown steps={steps} />
          <ResultActions copyText={copyText} onReset={reset} />
        </div>
      )}

      <NextSteps links={[
        { href: '/concrete-footing-calculator/', icon: 'footing', text: 'Size the footing under the wall', cta: 'Footing calculator' },
        { href: '/concrete-bags-calculator/', icon: 'bag', text: 'Concrete for the footing in bags', cta: 'Bags calculator' },
      ]} />
      <Features items={['U.S. and UK brick sizes', 'Doors and windows deducted', 'Imperial & metric', 'No signup required']} />
    </div>
  );
}
