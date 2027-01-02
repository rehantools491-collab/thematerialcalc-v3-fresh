import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/layout/Breadcrumb';
import SchemaMarkup from '@/components/seo/SchemaMarkup';
import { SITE, OG_IMAGE, CALCULATOR_TOOLS } from '@/lib/constants';
import { GUIDES_PATH, guidePath, guidesNewestFirst, formatGuideDate } from '@/lib/guides';

const TITLE = 'Concrete and Construction Guides | MaterialCalc';
const DESCRIPTION =
  'Practical guides to concrete costs and construction materials: prices, worked examples and how to estimate your project, with links to free calculators.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: GUIDES_PATH },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: GUIDES_PATH,
    images: [OG_IMAGE],
  },
};

export default function GuidesPage() {
  const guides = guidesNewestFirst();

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${SITE.name} Guides`,
    description: DESCRIPTION,
    url: `${SITE.url}${GUIDES_PATH}`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: guides.map((g, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE.url}${guidePath(g.slug)}`,
        name: g.title,
      })),
    },
  };

  return (
    <>
      <SchemaMarkup schemas={[collectionSchema]} />
      <Breadcrumb items={[{ label: 'Guides' }]} />

      <section className="bg-white pt-4 pb-10">
        <div className="container-main">
          <h1 className="heading-1 mb-3">Guides</h1>
          <p className="text-base md:text-lg text-gray-400 max-w-2xl mb-8">
            Plain-English guides to planning and pricing concrete and construction projects,
            written to go with our free calculators.
          </p>

          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {guides.map((g) => {
              const href = guidePath(g.slug);
              return (
                <li key={g.slug}>
                  <article className="h-full flex flex-col border border-gray-100 rounded-xl overflow-hidden bg-white hover:border-orange transition-colors">
                    <Link href={href} tabIndex={-1} aria-hidden="true" className="block bg-gray-50 border-b border-gray-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={g.image}
                        alt=""
                        width={g.imageWidth}
                        height={g.imageHeight}
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-44 ${g.imageFit === 'cover' ? 'object-cover' : 'object-contain p-3'}`}
                      />
                    </Link>
                    <div className="flex flex-col flex-1 p-5">
                      <span className="inline-block self-start text-[11px] font-semibold uppercase tracking-wider text-orange bg-orange-light px-2 py-1 rounded mb-3">
                        {g.category}
                      </span>
                      <h2 className="text-lg font-bold text-navy leading-snug mb-2">
                        <Link href={href} className="hover:text-orange transition-colors">{g.title}</Link>
                      </h2>
                      <p className="text-sm text-gray-600 leading-relaxed mb-4 flex-1">{g.summary}</p>
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <time dateTime={g.dateModified}>Updated {formatGuideDate(g.dateModified)}</time>
                        <Link href={href} className="text-sm font-semibold text-orange hover:underline" aria-label={`Read the guide: ${g.title}`}>
                          Read guide →
                        </Link>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="bg-gray-50 section-padding">
        <div className="container-main">
          <h2 className="heading-2 mb-4">Free Concrete Calculators</h2>
          <p className="text-base text-gray-600 mb-5 max-w-2xl">
            Turn a guide into numbers for your own project with one of our calculators.
          </p>
          <ul className="flex flex-wrap gap-2">
            {CALCULATOR_TOOLS.map((t) => (
              <li key={t.slug}>
                <Link href={t.slug} className="inline-block px-3 py-2 bg-white border border-gray-100 rounded-lg text-sm font-medium text-orange hover:border-orange transition-colors">
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
