import Link from 'next/link';
import type { ReactNode } from 'react';

/** Tools used in the Related sections of the five material pages only.
 *  The header, footer, homepage and existing pages are unchanged in Phase 3. */
export const MATERIAL_TOOLS = {
  asphalt: { name: 'Asphalt Calculator', slug: '/asphalt-calculator/', shortDesc: 'Tons of hot mix for driveways and lots' },
  dirt: { name: 'Dirt Calculator', slug: '/dirt-calculator/', shortDesc: 'Fill dirt and topsoil in yards and tons' },
  brick: { name: 'Brick Calculator', slug: '/brick-calculator/', shortDesc: 'Bricks and mortar for a wall' },
  rebar: { name: 'Rebar Calculator', slug: '/rebar-calculator/', shortDesc: 'Bars, length and weight for a slab' },
  gravel: { name: 'Gravel Calculator', slug: '/gravel-calculator/', shortDesc: 'Yards, tons and bags of stone' },
  concrete: { name: 'Concrete Calculator', slug: '/', shortDesc: 'General volume calculator' },
  slab: { name: 'Concrete Slab Calculator', slug: '/concrete-slab-calculator/', shortDesc: 'Patios, driveways, garage floors' },
  cost: { name: 'Concrete Cost Calculator', slug: '/concrete-cost-calculator/', shortDesc: 'Materials, delivery, labor costs' },
  footing: { name: 'Concrete Footing Calculator', slug: '/concrete-footing-calculator/', shortDesc: 'Deck posts, piers, columns' },
  bags: { name: 'Concrete Bags Calculator', slug: '/concrete-bags-calculator/', shortDesc: '40, 60, 80 lb bag counts' },
} as const;
export type MaterialToolKey = keyof typeof MATERIAL_TOOLS;

export function Hero({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <section className="bg-white pt-4 pb-0">
      <div className="container-main text-center">
        <h1 className="heading-1 mb-2">{title}</h1>
        <p className="text-base md:text-lg text-gray-400 max-w-2xl mx-auto mb-6">{intro}</p>
        {children}
      </div>
    </section>
  );
}

export function Section({ children, tone = 'gray' }: { children: ReactNode; tone?: 'gray' | 'white' }) {
  return (
    <section className={`${tone === 'gray' ? 'bg-gray-50' : 'bg-white'} section-padding`}>
      <div className="max-w-content mx-auto px-6">{children}</div>
    </section>
  );
}

export const H2 = ({ children }: { children: ReactNode }) => <h2 className="heading-2 mb-4 mt-10 first:mt-0">{children}</h2>;
export const H3 = ({ children }: { children: ReactNode }) => <h3 className="heading-3 mb-2 mt-6">{children}</h3>;
export const P = ({ children }: { children: ReactNode }) => <p className="text-base text-gray-600 leading-relaxed mb-4">{children}</p>;
export const A = ({ href, children }: { href: string; children: ReactNode }) => <Link href={href} className="text-orange hover:underline">{children}</Link>;

export function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="list-decimal pl-6 space-y-2 text-base text-gray-600 leading-relaxed mb-4">
      {items.map((it, i) => <li key={i}>{it}</li>)}
    </ol>
  );
}

export function Formula({ lines }: { lines: string[] }) {
  return <div className="formula-box mb-4 space-y-1">{lines.map((l) => <div key={l}>{l}</div>)}</div>;
}

export function Figure({ src, alt, width, height }: { src: string; alt: string; width: number; height: number }) {
  return (
    <figure className="my-6 bg-white border border-gray-100 rounded-lg p-4 overflow-x-auto">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" className="w-full h-auto min-w-[520px]" />
    </figure>
  );
}

export function Example({ title, intro, steps, note }: { title: string; intro: string; steps: string[]; note?: string }) {
  return (
    <div className="example-box mb-4">
      <p className="text-sm text-gray-600 mb-2"><span className="font-semibold text-navy">{title}</span> {intro}</p>
      <ol className="list-decimal pl-5 space-y-1 text-sm text-gray-600">
        {steps.map((s) => <li key={s}>{s}</li>)}
      </ol>
      {note && <p className="text-sm text-gray-600 mt-2">{note}</p>}
    </div>
  );
}

export function DataTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="border border-gray-100 rounded-lg overflow-x-auto mb-4">
      <table className="w-full text-sm">
        <thead><tr className="bg-navy text-white">{head.map((h) => <th key={h} scope="col" className="text-left px-4 py-3 font-semibold text-xs">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
              {r.map((c, j) => <td key={j} className={`px-4 py-3 ${j === 0 ? 'font-medium text-navy' : ''}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Related({ keys }: { keys: MaterialToolKey[] }) {
  return (
    <Section>
      <h2 className="heading-2 mb-4">Related Calculators</h2>
      <div className="space-y-2">
        {keys.map((k) => {
          const t = MATERIAL_TOOLS[k];
          return (
            <Link key={k} href={t.slug} className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg bg-white hover:border-orange transition-colors">
              <span className="text-sm font-semibold text-orange">{t.name}</span>
              <span className="text-xs text-gray-400">— {t.shortDesc}</span>
            </Link>
          );
        })}
      </div>
    </Section>
  );
}
