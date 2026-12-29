'use client';

import { useState, useCallback, type KeyboardEvent } from 'react';
import { formatCurrency, formatNumber, type BagsResult } from '@/lib/calculations';
import { bagsFromInput, type InputError } from '@/lib/concreteInputs';
import { WASTE_OPTIONS, BAG_PRESETS } from '@/lib/constants';
import Link from 'next/link';
import BrandIcon from '@/components/ui/BrandIcon';

type Mode = 'dimensions' | 'round' | 'volume';

const MODES: { id: Mode; label: string }[] = [
  { id: 'dimensions', label: 'Slab / area' },
  { id: 'round', label: 'Round holes' },
  { id: 'volume', label: 'Known volume' },
];

const unitBox = 'absolute right-0 top-0 h-12 px-3 flex items-center text-[13px] text-gray-400 bg-gray-50 border-l border-gray-100 rounded-r-lg font-medium';

export default function BagsCalculator() {
  const [mode, setMode] = useState<Mode>('dimensions');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [depth, setDepth] = useState('4');
  const [diameter, setDiameter] = useState('');
  const [holeDepth, setHoleDepth] = useState('');
  const [count, setCount] = useState('1');
  const [volume, setVolume] = useState('');
  const [volumeUnit, setVolumeUnit] = useState<'cuft' | 'cuyd'>('cuft');
  const [waste, setWaste] = useState(0.10);
  const [preset, setPreset] = useState<string | null>(null);
  // Prices start empty: enter your local prices to compare cost by bag size.
  const [p40, setP40] = useState('');
  const [p50, setP50] = useState('');
  const [p60, setP60] = useState('');
  const [p80, setP80] = useState('');
  const [result, setResult] = useState<BagsResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [priceError, setPriceError] = useState<InputError | null>(null);
  const [countError, setCountError] = useState<string | null>(null);

  const applyPreset = (p: typeof BAG_PRESETS[number]) => {
    setPreset(p.label);
    if (p.shape === 'round') {
      setMode('round');
      setDiameter(String(p.diameter));
      setHoleDepth(String(p.depth));
      setCount(String(p.count));
    } else {
      setMode('dimensions');
      setLength(String(p.length));
      setWidth(String(p.width));
      setDepth(String(p.depth));
    }
  };

  const calculate = useCallback(() => {
    // Shared with the chatbot: checks the inputs and prices, then calculates.
    // An empty price means "no price"; $0 is a real price.
    const out = bagsFromInput({
      mode,
      length, width,
      depth: mode === 'round' ? holeDepth : depth,
      diameter, count,
      volume, volumeUnit,
      waste,
      prices: { 40: p40, 50: p50, 60: p60, 80: p80 },
    });
    if (!out.ok) {
      // Invalid dimensions show nothing, as before; a bad count or a negative price shows a message
      if (out.error.kind === 'money') { setPriceError(out.error); setCountError(null); setResult(null); }
      if (out.error.kind === 'count') { setCountError(out.error.message); setPriceError(null); setResult(null); }
      return;
    }
    setPriceError(null);
    setCountError(null);
    setResult(out.result);
  }, [mode, length, width, depth, holeDepth, diameter, count, volume, volumeUnit, waste, p40, p50, p60, p80]);

  const reset = () => {
    setLength(''); setWidth(''); setDepth('4'); setDiameter(''); setHoleDepth(''); setCount('1');
    setVolume(''); setVolumeUnit('cuft');
    setWaste(0.10); setPreset(null); setResult(null); setCopied(false); setPriceError(null); setCountError(null);
  };

  const hasCost = !!result && result.bags.some((b) => b.estimatedCost != null);

  const copyResults = () => {
    if (!result) return;
    const lines = result.bags.map((b) => `${b.label}: ${b.bagsNeeded} bags${b.estimatedCost != null ? ` (~${formatCurrency(b.estimatedCost)})` : ''}`);
    const text = `Concrete Bag Calculator\nVolume: ${formatNumber(result.cubicFeet)} cu ft (${formatNumber(result.cubicYards)} yd³)\n${lines.join('\n')}\nthematerialcalc.com`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const enter = (e: KeyboardEvent) => { if (e.key === 'Enter') calculate(); };

  return (
    <div className="calc-card">
      {/* Input Mode */}
      <div className="flex flex-wrap bg-gray-50 rounded-lg p-0.5 border border-gray-100 mb-4 w-fit" role="group" aria-label="Input mode">
        {MODES.map((m) => (
          <button key={m.id} onClick={() => setMode(m.id)} aria-pressed={mode === m.id} className={`px-4 py-2 rounded-md text-[13px] font-medium transition-all ${mode === m.id ? 'bg-navy text-white font-semibold' : 'text-gray-400'}`}>{m.label}</button>
        ))}
      </div>

      {/* Presets */}
      <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Quick select</div>
      <div className="flex flex-wrap gap-2 mb-5">
        {BAG_PRESETS.map((p) => (
          <button key={p.label} onClick={() => applyPreset(p)} className={`preset-btn ${preset === p.label ? 'preset-active' : ''}`}>{p.label}</button>
        ))}
      </div>

      {/* Inputs */}
      {mode === 'dimensions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="b-length" className="input-label">Length</label>
            <div className="relative">
              <input id="b-length" type="number" min="0.1" step="any" value={length} onChange={(e) => { setLength(e.target.value); setPreset(null); }} onKeyDown={enter} placeholder="Enter length" className="input-field pr-12" />
              <span className={unitBox}>ft</span>
            </div>
          </div>
          <div>
            <label htmlFor="b-width" className="input-label">Width</label>
            <div className="relative">
              <input id="b-width" type="number" min="0.1" step="any" value={width} onChange={(e) => { setWidth(e.target.value); setPreset(null); }} onKeyDown={enter} placeholder="Enter width" className="input-field pr-12" />
              <span className={unitBox}>ft</span>
            </div>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="b-depth" className="input-label">Depth / Thickness</label>
            <div className="relative">
              <input id="b-depth" type="number" min="0.5" step="any" value={depth} onChange={(e) => { setDepth(e.target.value); setPreset(null); }} onKeyDown={enter} className="input-field pr-12" />
              <span className={unitBox}>in</span>
            </div>
          </div>
        </div>
      )}

      {mode === 'round' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label htmlFor="b-diameter" className="input-label">Hole diameter</label>
            <div className="relative">
              <input id="b-diameter" type="number" min="1" step="any" value={diameter} onChange={(e) => { setDiameter(e.target.value); setPreset(null); }} onKeyDown={enter} placeholder="e.g. 8" className="input-field pr-12" />
              <span className={unitBox}>in</span>
            </div>
          </div>
          <div>
            <label htmlFor="b-hole-depth" className="input-label">Hole depth</label>
            <div className="relative">
              <input id="b-hole-depth" type="number" min="1" step="any" value={holeDepth} onChange={(e) => { setHoleDepth(e.target.value); setPreset(null); }} onKeyDown={enter} placeholder="e.g. 24" className="input-field pr-12" />
              <span className={unitBox}>in</span>
            </div>
          </div>
          <div>
            <label htmlFor="b-count" className="input-label">Number of holes</label>
            <input id="b-count" type="number" min="1" step="1" value={count} onChange={(e) => { setCount(e.target.value); setPreset(null); }} onKeyDown={enter} aria-invalid={countError ? true : undefined} aria-describedby={countError ? 'b-count-err' : undefined} className={`input-field ${countError ? 'border-error' : ''}`} />
            {countError && <p id="b-count-err" className="text-[12px] text-error mt-1" role="alert">{countError}</p>}
          </div>
          <p className="md:col-span-3 text-xs text-gray-400 -mt-1">For post holes and Sonotube forms. The result is for empty holes; a post in the hole takes up some of the space.</p>
        </div>
      )}

      {mode === 'volume' && (
        <div className="mb-4">
          <label htmlFor="b-volume" className="input-label">Known volume</label>
          <div className="flex gap-2">
            <input id="b-volume" type="number" min="0.01" step="any" value={volume} onChange={(e) => setVolume(e.target.value)} onKeyDown={enter} placeholder="Enter volume" className="input-field flex-1" />
            <label htmlFor="b-volume-unit" className="sr-only">Volume unit</label>
            <select id="b-volume-unit" value={volumeUnit} onChange={(e) => setVolumeUnit(e.target.value as 'cuft' | 'cuyd')} className="input-field w-32">
              <option value="cuft">cu ft</option>
              <option value="cuyd">cu yd</option>
            </select>
          </div>
        </div>
      )}

      {/* Bag Prices */}
      <details className="mb-4">
        <summary className="text-sm font-medium text-navy cursor-pointer hover:text-orange transition-colors">Bag prices (optional — enter your local prices to compare cost)</summary>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
          {[{ lb: '40', val: p40, set: setP40 }, { lb: '50', val: p50, set: setP50 }, { lb: '60', val: p60, set: setP60 }, { lb: '80', val: p80, set: setP80 }].map(({ lb, val, set }) => (
            <div key={lb}>
              <label htmlFor={`b-price${lb}`} className="text-xs text-gray-400">{lb} lb bag</label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-0 h-10 flex items-center text-xs text-gray-400">$</span>
                <input id={`b-price${lb}`} type="number" min="0" step="0.01" value={val} placeholder="0.00" onChange={(e) => set(e.target.value)} aria-invalid={priceError?.field === `price${lb}` ? true : undefined} aria-describedby={priceError?.field === `price${lb}` ? 'b-price-err' : undefined} className={`w-full h-10 border ${priceError?.field === `price${lb}` ? 'border-error' : 'border-gray-100'} rounded-md pl-6 pr-2 text-sm text-gray-600 focus:border-orange focus:ring-2 focus:ring-orange/10 focus:outline-none`} />
              </div>
            </div>
          ))}
        </div>
        {priceError && <p id="b-price-err" className="text-[12px] text-error mt-2" role="alert">{priceError.message}</p>}
      </details>

      {/* Waste */}
      <div className="flex items-center gap-2 flex-wrap mb-5">
        <span className="text-sm font-medium text-navy">Waste factor:</span>
        {WASTE_OPTIONS.map((opt) => (
          <button key={opt.value} onClick={() => setWaste(opt.value)} className={`pill ${waste === opt.value ? 'pill-active' : ''}`}>{opt.label}</button>
        ))}
      </div>

      <button onClick={calculate} className="btn-primary">Calculate Bags</button>

      {/* Results */}
      {result && (
        <div className="result-area" aria-live="polite">
          <div className="text-xs font-semibold text-navy uppercase tracking-wider mb-2">Bags Needed</div>
          <div className="text-xs text-gray-400 mb-4">Volume with waste: {formatNumber(result.cubicFeet)} cu ft ({formatNumber(result.cubicYards)} yd³)</div>
          <div className="overflow-x-auto -mx-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy text-white">
                  <th className="text-left px-3 py-2.5 rounded-tl-lg font-semibold text-xs">Size</th>
                  <th className="text-left px-3 py-2.5 font-semibold text-xs">Bags</th>
                  <th className={`text-left px-3 py-2.5 font-semibold text-xs ${hasCost ? '' : 'rounded-tr-lg'}`}>Yield</th>
                  {hasCost && <th className="text-left px-3 py-2.5 rounded-tr-lg font-semibold text-xs">Est. Cost</th>}
                </tr>
              </thead>
              <tbody>
                {result.bags.map((bag, i) => {
                  const best = hasCost && i === result.bestValueIndex;
                  return (
                    <tr
                      key={bag.size}
                      className={best
                        ? 'bg-orange-light border-l-[3px] border-orange font-semibold'
                        : i % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                      }
                    >
                      <td className="px-3 py-2.5 text-gray-600">
                        {bag.label}
                        {best && (
                          <span className="ml-2 bg-orange text-white text-[10px] font-bold px-1.5 py-0.5 rounded">Best value</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-navy font-semibold tabular-nums">{bag.bagsNeeded}</td>
                      <td className="px-3 py-2.5 text-gray-400 tabular-nums">{bag.yieldCuFt} ft³</td>
                      {hasCost && <td className="px-3 py-2.5 tabular-nums">{bag.estimatedCost != null ? formatCurrency(bag.estimatedCost) : '—'}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!hasCost && <p className="text-xs text-gray-400 mt-3">Add your local bag prices above to compare cost by bag size.</p>}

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
            <span className="text-[13px] font-medium text-gray-600 inline-flex items-center gap-1.5"><BrandIcon name="dollar" size={18} />Compare bag cost vs. truck delivery</span>
            <span className="text-xs font-semibold text-orange ml-2">Cost calculator →</span>
          </Link>
          <Link href="/" className="block p-3 border border-dashed border-gray-300 rounded-lg hover:bg-[#FFFBF5] hover:border-orange transition-colors">
            <span className="text-[13px] font-medium text-gray-600 inline-flex items-center gap-1.5"><BrandIcon name="cube" size={18} />Need full yards instead of bags?</span>
            <span className="text-xs font-semibold text-orange ml-2">Concrete calculator →</span>
          </Link>
        </div>
      </nav>

      <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-4 justify-center">
        {['All bag sizes', 'Round post holes', 'Your own prices', 'Free & instant'].map((t) => (
          <span key={t} className="text-xs text-gray-400 flex items-center gap-1">
            <svg className="w-3.5 h-3.5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
