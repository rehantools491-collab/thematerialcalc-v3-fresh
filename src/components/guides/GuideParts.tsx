// Shared building blocks for guide articles under /guides/.
// Used by the guides added in January 2027; the first guide keeps its own local copies.
import type { ReactNode } from 'react';
import Link from 'next/link';
import { SITE } from '@/lib/constants';
import { getGuide, guidePath, GUIDES_PATH, type Guide } from '@/lib/guides';

export const p = 'text-base text-gray-600 leading-relaxed mb-4';
export const h2 = 'heading-2 mb-4 mt-10';
export const h3 = 'text-lg font-semibold text-navy mb-2 mt-6';
export const a = 'text-orange hover:underline';
export const ul = 'list-disc pl-5 space-y-2 text-base text-gray-600 leading-relaxed mb-4';
export const ol = 'list-decimal pl-5 space-y-2 text-base text-gray-600 leading-relaxed mb-4';
export const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

/** Article schema for a guide, with its featured image first. */
export function guideArticleSchema(guide: Guide) {
  const path = guidePath(guide.slug);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.description,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE.url}${path}` },
    image: [
      {
        '@type': 'ImageObject',
        url: `${SITE.url}${guide.image}`,
        width: guide.imageWidth,
        height: guide.imageHeight,
        caption: guide.imageAlt,
      },
    ],
    author: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    publisher: {
      '@type': 'Organization',
      name: SITE.name,
      url: SITE.url,
      logo: { '@type': 'ImageObject', url: `${SITE.url}/images/logo.png` },
    },
    articleSection: guide.category,
    isPartOf: { '@type': 'CollectionPage', name: `${SITE.name} Guides`, url: `${SITE.url}${GUIDES_PATH}` },
    inLanguage: 'en-US',
  };
}

/** Page metadata shared by every guide: absolute title, canonical and Open Graph with the featured image. */
export function guideMetadata(guide: Guide) {
  const path = guidePath(guide.slug);
  return {
    title: { absolute: guide.title },
    description: guide.description,
    alternates: { canonical: path },
    openGraph: {
      type: 'article' as const,
      title: guide.title,
      description: guide.description,
      url: path,
      images: [{ url: guide.image, width: guide.imageWidth, height: guide.imageHeight, alt: guide.imageAlt }],
      publishedTime: guide.datePublished,
      modifiedTime: guide.dateModified,
    },
  };
}

export function Table({ head, rows, caption }: { head: string[]; rows: ReactNode[][]; caption?: string }) {
  return (
    <div className="border border-gray-100 rounded-lg overflow-x-auto mb-3">
      <table className="w-full text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="bg-navy text-white">
            {head.map((h) => (
              <th key={h} scope="col" className="text-left px-4 py-3 font-semibold text-xs">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
              {r.map((c, j) => (
                <td key={j} className={`px-4 py-3 ${j === 0 ? 'font-medium text-navy' : ''}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Source({ children }: { children: ReactNode }) {
  return <p className="text-xs text-gray-400 mb-6">{children}</p>;
}

export function QuickAnswer({ children }: { children: ReactNode }) {
  return (
    <div className="bg-orange-light border-l-4 border-orange rounded-r-lg p-5 mb-6">
      <h2 className="text-base font-semibold text-navy mb-2">Quick answer</h2>
      <div className="text-base text-gray-600 leading-relaxed">{children}</div>
    </div>
  );
}

export function Example({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="example-box mb-4">
      <h3 className="text-sm font-semibold text-navy mb-2">{title}</h3>
      <div className="text-sm text-gray-600 space-y-1">{children}</div>
    </div>
  );
}

/** Featured image shown under the H1. Loaded eagerly because it is above the fold. */
export function FeaturedImage({ guide }: { guide: Guide }) {
  return (
    <figure className="mb-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={guide.image}
        alt={guide.imageAlt}
        width={guide.imageWidth}
        height={guide.imageHeight}
        fetchPriority="high"
        decoding="async"
        className="w-full h-auto rounded-xl border border-gray-100"
      />
      <figcaption className="text-xs text-gray-400 mt-2">Illustrative image (AI-generated).</figcaption>
    </figure>
  );
}

export function GuideHeader({ guide, children }: { guide: Guide; children?: ReactNode }) {
  const updated = new Date(`${guide.dateModified}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  });
  return (
    <header className="max-w-content mx-auto px-6 pt-4">
      <h1 className="heading-1 mb-3">{guide.title}</h1>
      <p className="text-sm text-gray-400 mb-6">
        <Link href={GUIDES_PATH} className="text-orange hover:underline">{guide.category}</Link> · By {SITE.name} · Updated{' '}
        <time dateTime={guide.dateModified}>{updated}</time>
      </p>
      <FeaturedImage guide={guide} />
      {children}
    </header>
  );
}

export function SourcesList({ items }: { items: { label: string; href: string; note?: string }[] }) {
  return (
    <section className="max-w-content mx-auto px-6 mt-10">
      <h2 className="heading-2 mb-4">Sources</h2>
      <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600 leading-relaxed">
        {items.map((s) => (
          <li key={s.href}>
            <a href={s.href} className={a} {...ext}>{s.label}</a>
            {s.note ? ` ${s.note}` : ''}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Related guides and calculators at the foot of an article. */
export function GuideFooterNav({ guide, related }: { guide: Guide; related: string[] }) {
  const guides = related.map((slug) => getGuide(slug));
  return (
    <nav aria-label="Related" className="max-w-content mx-auto px-6 mt-10 border-t border-gray-100 pt-6">
      <h2 className="heading-2 mb-3">Related Guides</h2>
      <ul className="space-y-2 mb-6">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link href={guidePath(g.slug)} className="text-base font-medium text-orange hover:underline">{g.title}</Link>
          </li>
        ))}
      </ul>
      <h2 className="heading-2 mb-3">Related Calculators</h2>
      <ul className="flex flex-wrap gap-2 mb-6">
        {guide.relatedCalculators.map((c) => (
          <li key={c.href}>
            <Link href={c.href} className="inline-block px-3 py-2 border border-gray-100 rounded-lg text-sm font-medium text-orange hover:border-orange transition-colors">{c.label}</Link>
          </li>
        ))}
      </ul>
      <Link href={GUIDES_PATH} className="text-sm font-semibold text-orange hover:underline">← All guides</Link>
    </nav>
  );
}
