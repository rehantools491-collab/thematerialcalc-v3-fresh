'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import BrandIcon, { type BrandIconName } from '@/components/ui/BrandIcon';
import type { Unit } from './useUnitFields';

export const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const fmtInt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });
export const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function UnitToggle({ unit, onChange }: { unit: Unit; onChange: (u: Unit) => void }) {
  return (
    <div className="flex justify-end mb-4">
      <div className="flex bg-gray-50 rounded-lg p-0.5 border border-gray-100" role="group" aria-label="Units">
        {(['imperial', 'metric'] as const).map((u) => (
          <button key={u} type="button" onClick={() => onChange(u)} aria-pressed={unit === u}
            className={`px-4 py-1.5 rounded-md text-[13px] font-medium transition-all ${unit === u ? 'bg-navy text-white font-semibold' : 'text-gray-400'}`}>
            {u === 'imperial' ? 'Imperial' : 'Metric'}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Button group for a small set of options (shape, wall mode). */
export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="mb-4">
      <div className="input-label" id={`lbl-${label.replace(/\W+/g, '-')}`}>{label}</div>
      <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`lbl-${label.replace(/\W+/g, '-')}`}>
        {options.map((o) => (
          <button key={o.value} type="button" onClick={() => onChange(o.value)} aria-pressed={value === o.value} className={`pill ${value === o.value ? 'pill-active' : ''}`}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}

interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  suffix?: string;
  error?: string | null;
  hint?: ReactNode;
  placeholder?: string;
  onEnter?: () => void;
  disabled?: boolean;
}
export function Field({ id, label, value, onChange, suffix, error, hint, placeholder, onEnter, disabled }: FieldProps) {
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className="input-label">{label}</label>
      <div className="relative">
        <input id={id} type="number" inputMode="decimal" step="any" value={value} disabled={disabled}
          onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && onEnter?.()}
          placeholder={placeholder} aria-invalid={error ? true : undefined} aria-describedby={describedBy}
          className={`input-field ${suffix ? 'pr-16' : ''} ${error ? 'border-error' : ''} disabled:bg-gray-50 disabled:text-gray-400`} />
        {suffix && <span className="absolute right-0 top-0 h-12 px-3 flex items-center text-[13px] text-gray-400 bg-gray-50 border-l border-gray-100 rounded-r-lg font-medium">{suffix}</span>}
      </div>
      {hint && <p id={`${id}-hint`} className="text-[12px] text-gray-400 mt-1">{hint}</p>}
      {error && <p id={`${id}-err`} className="text-[12px] text-error mt-1" role="alert">{error}</p>}
    </div>
  );
}

export function SelectField<T extends string>({ id, label, value, options, onChange, hint }: { id: string; label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; hint?: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="input-label">{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} aria-describedby={hint ? `${id}-hint` : undefined} className="input-field appearance-none bg-white">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {hint && <p id={`${id}-hint`} className="text-[12px] text-gray-400 mt-1">{hint}</p>}
    </div>
  );
}

export function Headline({ value, label }: { value: string; label: string }) {
  return (
    <div className="border-l-[3px] border-orange pl-3 mb-3">
      <div className="text-2xl md:text-[28px] font-bold text-navy tabular-nums">{value}</div>
      <div className="text-xs font-medium text-gray-400">{label}</div>
    </div>
  );
}

export function Stats({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm mb-3">
      {items.map((it) => (
        <div key={it.label} className="flex justify-between gap-3 border-b border-white/70 py-1">
          <dt className="text-gray-400">{it.label}</dt>
          <dd className="font-semibold text-gray-600 tabular-nums text-right">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Note({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'warning' }) {
  return <p className={`${tone === 'warning' ? 'alert-warning' : 'alert-info'} text-[13px] text-gray-600 mb-3`}>{children}</p>;
}

export function Breakdown({ steps }: { steps: string[] }) {
  return (
    <details className="mb-4 bg-white/70 rounded-lg px-4 py-3">
      <summary className="text-sm font-semibold text-navy cursor-pointer">Show the calculation</summary>
      <ol className="list-decimal pl-5 mt-2 space-y-1 text-[13px] text-gray-600">
        {steps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>
    </details>
  );
}

export function ResultActions({ copyText, onReset }: { copyText: string; onReset: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="flex gap-2 justify-end">
      <button type="button" onClick={copy} className="btn-secondary">{copied ? '✓ Copied' : 'Copy results'}</button>
      <button type="button" onClick={onReset} className="btn-secondary">Reset</button>
      <span className="sr-only" aria-live="polite">{copied ? 'Results copied to clipboard' : ''}</span>
    </div>
  );
}

export function NextSteps({ links }: { links: { href: string; icon: BrandIconName; text: string; cta: string }[] }) {
  return (
    <nav aria-label="Next steps" className="mt-4">
      <div className="text-xs font-semibold text-navy uppercase tracking-wider mb-2">Next steps</div>
      <div className="space-y-2">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="block p-3 border border-dashed border-gray-300 rounded-lg hover:bg-[#FFFBF5] hover:border-orange transition-colors">
            <span className="text-[13px] font-medium text-gray-600 inline-flex items-center gap-1.5"><BrandIcon name={l.icon} size={18} />{l.text}</span>
            <span className="text-xs font-semibold text-orange ml-2">{l.cta} →</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function Features({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1.5 mt-4 justify-center">
      {items.map((t) => (
        <span key={t} className="text-xs text-gray-400 flex items-center gap-1">
          <svg className="w-3.5 h-3.5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
          {t}
        </span>
      ))}
    </div>
  );
}
