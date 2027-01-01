import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import FAQ from '@/components/ui/FAQ';
import Breadcrumb from '@/components/layout/Breadcrumb';
import SchemaMarkup from '@/components/seo/SchemaMarkup';
import { SITE, OG_IMAGE } from '@/lib/constants';
import { getGuide, guidePath, formatGuideDate, GUIDES_PATH } from '@/lib/guides';

const GUIDE = getGuide('concrete-cost-per-square-foot');
const PATH = guidePath(GUIDE.slug);
const TITLE = GUIDE.title;
const DESCRIPTION = GUIDE.description;
const PUBLISHED = GUIDE.datePublished;
const MODIFIED = GUIDE.dateModified;
const PRICES_CHECKED = 'January 1, 2027';

// Sources (opened and checked for this article)
const SRC = {
  angiSlab: 'https://angi.com/articles/concrete-slab-cost.htm',
  angiDriveway: 'https://angi.com/articles/how-much-does-concrete-driveway-cost.htm',
  angiPatio: 'https://angi.com/articles/concrete-patio-cost.htm',
  homeGuideDriveway: 'https://homeguide.com/costs/concrete-driveway-cost',
  concreteNetwork: 'https://www.concretenetwork.com/concrete-prices.html',
  quikrete: 'https://www.quikrete.com/PDFs/DATA_SHEET-Concrete%20Mix%201101.pdf',
  homeDepotBag: 'https://www.homedepot.com/p/Quikrete-80-lb-Concrete-Mix-110180/100318511',
  aceBag: 'https://www.acehardware.com/p/5606439',
};

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    type: 'article',
    title: TITLE,
    description: DESCRIPTION,
    url: PATH,
    images: [OG_IMAGE],
    publishedTime: PUBLISHED,
    modifiedTime: MODIFIED,
  },
};

const articleSchema = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: TITLE,
  description: DESCRIPTION,
  datePublished: PUBLISHED,
  dateModified: MODIFIED,
  mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE.url}${PATH}` },
  image: [
    `${SITE.url}/images/diagrams/diagram-concrete-cost-by-project.svg`,
    `${SITE.url}/images/diagrams/diagram-concrete-yard-coverage.svg`,
    `${SITE.url}${OG_IMAGE.url}`,
  ],
  author: { '@type': 'Organization', name: SITE.name, url: SITE.url },
  publisher: {
    '@type': 'Organization',
    name: SITE.name,
    url: SITE.url,
    logo: { '@type': 'ImageObject', url: `${SITE.url}/images/logo.png` },
  },
  articleSection: GUIDE.category,
  isPartOf: { '@type': 'CollectionPage', name: `${SITE.name} Guides`, url: `${SITE.url}${GUIDES_PATH}` },
  inLanguage: 'en-US',
};

const FAQ_ITEMS = [
  {
    question: 'How much does concrete cost per square foot?',
    answer:
      'A basic 4-inch concrete slab costs about $4 to $8 per square foot installed, including materials and labor, based on 2026 pricing from Angi. Driveways usually cost more ($8 to $20 per square foot) because they are thicker and often get decorative finishes, and house foundations run $12 to $18.',
  },
  {
    question: 'How much does a 10×10 concrete slab cost?',
    answer:
      'About $600 on average for a 100-square-foot slab, according to Angi. It needs about 1.23 cubic yards of concrete at 4 inches thick, or about 1.36 cubic yards with 10% extra for waste. Small jobs can cost more per square foot because many contractors have a minimum job price.',
  },
  {
    question: 'How much does a 20×20 concrete slab cost?',
    answer:
      'About $2,400 on average for 400 square feet, according to Angi, or $1,600 to $3,200 at the typical $4 to $8 per square foot. At 4 inches thick it takes about 4.94 cubic yards of concrete before waste.',
  },
  {
    question: 'How much does a concrete driveway cost per square foot?',
    answer:
      'Angi puts concrete driveways at $8 to $20 per square foot, with an average project of about $6,400. Plain concrete sits at the low end; stamped and stained finishes push the price toward the top of the range.',
  },
  {
    question: 'How much does the concrete itself cost per square foot?',
    answer:
      'With ready-mix at $160 to $195 per cubic yard (Concrete Network, July 2026), the concrete alone works out to about $1.98 to $2.41 per square foot at 4 inches thick and $2.96 to $3.61 at 6 inches, before delivery fees, waste, labor or reinforcement.',
  },
  {
    question: 'Is it cheaper to pour concrete yourself?',
    answer:
      'You can save the labor, which Angi estimates at about one-third to one-half of a slab project, but you take on forming, base preparation, mixing or placing, and finishing. For small pads and post holes, bagged concrete is practical. For slabs over about a cubic yard, a contractor with a ready-mix delivery is usually faster and gives a more even result.',
  },
  {
    question: 'How much more does stamped concrete cost?',
    answer:
      'Angi lists stamped concrete at $10 to $18 per square foot on slabs, compared with $1 to $3 (or included in the base price) for a standard broom finish. Angi’s patio guide gives a wider stamped range of $5 to $15, so get local quotes for the pattern you want.',
  },
  {
    question: 'Are 2027 concrete prices available yet?',
    answer: `Not as national averages. When this guide was checked on ${PRICES_CHECKED}, the major cost guides still showed 2026 pricing, so the figures here are the latest published 2026 data. Local quotes are always the final word.`,
  },
];

const th = 'text-left px-4 py-3 font-semibold text-xs';
const tableWrap = 'border border-gray-100 rounded-lg overflow-x-auto mb-3';
const p = 'text-base text-gray-600 leading-relaxed mb-4';
const h2 = 'heading-2 mb-4 mt-10';
const a = 'text-orange hover:underline';
const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className={tableWrap}>
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-navy text-white">
            {head.map((h) => (
              <th key={h} scope="col" className={th}>{h}</th>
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

function Source({ children }: { children: ReactNode }) {
  return <p className="text-xs text-gray-400 mb-6">{children}</p>;
}

export default function ConcreteCostPerSquareFootPage() {
  return (
    <>
      <SchemaMarkup schemas={[articleSchema]} />
      <Breadcrumb items={[{ label: 'Guides', href: GUIDES_PATH }, { label: 'Concrete Cost Per Square Foot' }]} />

      <article className="bg-white pb-12">
        <header className="max-w-content mx-auto px-6 pt-4">
          <h1 className="heading-1 mb-3">{TITLE}</h1>
          <p className="text-sm text-gray-400 mb-6">
            <Link href={GUIDES_PATH} className="text-orange hover:underline">{GUIDE.category}</Link> · By {SITE.name} · Updated <time dateTime={MODIFIED}>{formatGuideDate(MODIFIED)}</time> · Prices are the latest published 2026 figures
          </p>

          <div className="bg-orange-light border-l-4 border-orange rounded-r-lg p-5 mb-6">
            <h2 className="text-base font-semibold text-navy mb-2">Quick answer</h2>
            <p className="text-base text-gray-600 leading-relaxed">
              Concrete costs about <strong>$4 to $8 per square foot</strong> installed for a basic
              4-inch slab, based on Angi&apos;s 2026 pricing. Driveways typically run
              <strong> $8 to $20 per square foot</strong>, patios $4 to $30 depending on the finish,
              and house foundations $12 to $18. The concrete alone is roughly $2.00 to $2.40 per
              square foot at 4 inches thick; labor, site preparation and finishes make up the rest.
            </p>
          </div>

          <p className={p}>
            No national 2027 averages had been published when we checked the major cost guides on{' '}
            {PRICES_CHECKED}. Every price below is the most recent published figure, with its
            source and date. Use them to budget, then confirm with local quotes. To turn your own
            measurements into a number, use the{' '}
            <Link href="/concrete-cost-calculator/" className={a}>concrete cost calculator</Link>.
          </p>
        </header>

        <div className="max-w-content mx-auto px-6">
          <h2 className={h2}>Concrete Cost Per Square Foot at a Glance</h2>
          <p className={p}>
            The cost of concrete per square foot rises with thickness, reinforcement and finish. A walkway and a
            house foundation are both &quot;concrete slabs&quot;, but the foundation can cost three
            times as much per square foot.
          </p>
          <figure className="my-6 bg-white border border-gray-100 rounded-lg p-4 overflow-x-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/diagrams/diagram-concrete-cost-by-project.svg"
              alt="Bar chart of installed concrete cost per square foot: walkway about $6, patio $6 to $9, sidewalk $6 to $9, driveway $6 to $12, house foundation $12 to $18."
              width={960}
              height={400}
              loading="lazy"
              decoding="async"
              className="w-full h-auto min-w-[600px]"
            />
          </figure>
          <Table
            head={['Project', 'Typical thickness', 'Installed cost per sq ft']}
            rows={[
              ['Basic slab (plain finish)', '4 in', '$4–$8'],
              ['Walkway', '4 in', 'about $6'],
              ['Patio', '4–6 in', '$6–$9'],
              ['Sidewalk', '4–6 in', '$6–$9'],
              ['Driveway', '4–8 in', '$6–$12'],
              ['House foundation', '8–10 in', '$12–$18'],
            ]}
          />
          <Source>
            Source: <a href={SRC.angiSlab} className="underline" {...ext}>Angi, concrete slab cost guide</a> (2026 pricing).
          </Source>

          <h2 className={h2}>Concrete Slab Cost Per Square Foot</h2>
          <p className={p}>
            For a standard slab, the average cost of concrete per square foot is about $6 in
            Angi&apos;s size examples. The
            national average slab project is <strong>$5,400</strong>, and most homeowners pay
            $3,600 to $7,200. Thin walkways start near $4 per square foot, while a thick home
            foundation can reach $18.
          </p>
          <Table
            head={['Slab size', 'Area', 'Average cost']}
            rows={[
              ['10 × 10 ft', '100 sq ft', '$600'],
              ['20 × 20 ft', '400 sq ft', '$2,400'],
              ['30 × 30 ft', '900 sq ft', '$5,400'],
            ]}
          />
          <Source>
            Source: <a href={SRC.angiSlab} className="underline" {...ext}>Angi</a> (2026 pricing).
          </Source>
          <p className={p}>
            To see how much concrete a slab of your size needs, with waste included, use the{' '}
            <Link href="/concrete-slab-calculator/" className={a}>concrete slab calculator</Link>.
          </p>

          <h2 className={h2}>Concrete Driveway Cost Per Square Foot</h2>
          <p className={p}>
            Angi puts concrete driveways at <strong>$8 to $20 per square foot</strong>, with an
            average project of about <strong>$6,400</strong> and most projects between $2,700 and
            $14,500. Driveways usually cost more per square foot than patios: they carry vehicles, so they
            are often poured thicker, sit on a compacted base and get more reinforcement.
          </p>
          <Table
            head={['Driveway size', 'Area', 'Cost range', 'Average']}
            rows={[
              ['10 × 20 ft', '200 sq ft', '$1,600–$3,000', '$2,300'],
              ['12 × 24 ft', '288 sq ft', '$2,300–$4,300', '$3,300'],
              ['20 × 20 ft', '400 sq ft', '$3,200–$6,000', '$4,600'],
              ['24 × 24 ft (2-car)', '576 sq ft', '$4,600–$8,600', '$6,600'],
              ['24 × 36 ft', '864 sq ft', '$6,900–$13,000', '$9,950'],
            ]}
          />
          <Source>
            Source: <a href={SRC.angiDriveway} className="underline" {...ext}>Angi, concrete driveway cost guide</a> (2026 data).
          </Source>
          <p className={p}>
            Thickness depends on what will park there. Angi describes 4 inches as the common
            standard, 6 inches for heavier vehicles such as RVs, and 8 inches for very heavy vehicles
            or multi-car households. The finish matters just as much:
          </p>
          <Table
            head={['Driveway finish', 'Cost per sq ft', 'Average']}
            rows={[
              ['Plain', '$6–$8', '$7'],
              ['Broom, textured, colored or exposed aggregate', '$8–$12', '$10'],
              ['Stamped, slate or imprinted', '$12–$18', '$15'],
              ['Saw cut or stained', '$18–$20', '$19'],
            ]}
          />
          <Source>
            Source: <a href={SRC.angiDriveway} className="underline" {...ext}>Angi</a> (2026 data). HomeGuide puts a
            plain gray driveway at $6 to $10 per square foot (<a href={SRC.homeGuideDriveway} className="underline" {...ext}>HomeGuide</a>).
          </Source>

          <h2 className={h2}>Concrete Patio Cost Per Square Foot</h2>
          <p className={p}>
            A concrete patio costs <strong>$4 to $30 per square foot</strong>. The national average
            is about <strong>$3,557</strong>, and most homeowners pay $1,920 to $5,392, according to
            Angi. A plain broom or trowel finish costs $4 to $7 per square foot; color, stain and
            stamping are what push a patio toward the top of the range.
          </p>
          <Table
            head={['Patio size', 'Area', 'Typical cost']}
            rows={[
              ['8 × 10 ft', '80 sq ft', '$500–$1,300'],
              ['10 × 10 ft', '100 sq ft', '$600–$1,600'],
              ['12 × 14 ft', '168 sq ft', '$1,000–$2,700'],
              ['16 × 20 ft', '320 sq ft', '$1,900–$5,100'],
              ['20 × 20 ft', '400 sq ft', '$2,400–$6,400'],
            ]}
          />
          <Source>
            Source: <a href={SRC.angiPatio} className="underline" {...ext}>Angi, concrete patio cost guide</a> (2026 pricing).
          </Source>

          <h2 className={h2}>Concrete Cost by Project Size</h2>
          <p className={p}>
            Bigger projects cost more in total, but not always less per square foot. Two things pull
            in opposite directions. Many concrete contractors charge a minimum job price, so a small
            pad can cost more per square foot than a large one (HomeGuide). Larger jobs, on the other
            hand, spread the delivery, setup and finishing crew over more area. As a rough guide at
            the typical $4 to $8 per square foot for a basic slab:
          </p>
          <Table
            head={['Area', 'Example', 'Basic slab at $4–$8 per sq ft']}
            rows={[
              ['100 sq ft', '10 × 10 pad', '$400–$800'],
              ['200 sq ft', '10 × 20 walkway or pad', '$800–$1,600'],
              ['400 sq ft', '20 × 20 patio', '$1,600–$3,200'],
              ['576 sq ft', '24 × 24 driveway', '$2,304–$4,608'],
              ['900 sq ft', '30 × 30 slab', '$3,600–$7,200'],
            ]}
          />
          <p className={p}>
            These are plain 4-inch slabs. Driveways, thicker slabs and decorative finishes follow the
            higher ranges in the sections above.
          </p>

          <h2 className={h2}>Material vs Installation Costs</h2>
          <p className={p}>
            Concrete is sold by the cubic yard, not by the square foot. Ready-mix concrete costs
            about <strong>$160 to $195 per cubic yard</strong> nationwide, and Concrete Network
            reports an average of $179.95 per cubic yard for 2025 (page updated July 14, 2026).
            Delivery and short-load fees for small orders come on top and vary by supplier.
          </p>
          <figure className="my-6 bg-white border border-gray-100 rounded-lg p-4 overflow-x-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/diagrams/diagram-concrete-yard-coverage.svg"
              alt="One cubic yard of concrete covers about 81 square feet at 4 inches thick, 65 square feet at 5 inches and 54 square feet at 6 inches."
              width={960}
              height={360}
              loading="lazy"
              decoding="async"
              className="w-full h-auto min-w-[600px]"
            />
          </figure>
          <p className={p}>
            One cubic yard covers about 81 square feet at 4 inches thick and 54 square feet at 6
            inches. That turns the price per yard into a material cost per square foot:
          </p>
          <div className="formula-box mb-4">
            Material cost per sq ft = price per cubic yard ÷ square feet covered per yard
          </div>
          <Table
            head={['Slab thickness', 'Coverage per cubic yard', 'Concrete cost per sq ft*']}
            rows={[
              ['4 in', '81 sq ft', '$1.98–$2.41'],
              ['6 in', '54 sq ft', '$2.96–$3.61'],
            ]}
          />
          <Source>
            *At $160–$195 per cubic yard (<a href={SRC.concreteNetwork} className="underline" {...ext}>Concrete Network</a>),
            before waste, delivery fees, reinforcement and labor.
          </Source>
          <p className={p}>
            Compare that with the $4 to $8 installed price and most of the bill is clearly not the
            concrete. Angi estimates slab labor at about <strong>$2 to $3 per square foot</strong>,
            roughly one-third to one-half of the total. On driveways, labor is about half of the
            project, or $2 to $10 per square foot.
          </p>

          <h2 className={h2}>Labor and Site Preparation</h2>
          <p className={p}>
            Labor covers forming, placing, screeding, finishing and cutting control joints. Before
            any of that, the ground has to be ready, and this is where quotes differ most:
          </p>
          <ul className="list-disc pl-5 space-y-2 text-base text-gray-600 leading-relaxed mb-4">
            <li><strong>Removing old concrete:</strong> $2 to $6 per square foot (HomeGuide).</li>
            <li><strong>Grading:</strong> $3 to $8 per square foot, or $700 to $2,500 on average (HomeGuide).</li>
            <li><strong>Difficult sites:</strong> slopes, trees, large rocks and other obstructions all raise the price (Angi).</li>
            <li>
              <strong>Gravel base:</strong> most slabs and driveways sit on compacted gravel. The{' '}
              <Link href="/gravel-calculator/" className={a}>gravel calculator</Link> estimates how much base
              material you need.
            </li>
          </ul>

          <h2 className={h2}>Reinforcement and Finishing</h2>
          <p className={p}>
            Reinforcement helps control cracking. Angi lists rebar at an added $0.50 to $1 per
            square foot and fiber mesh at $2 to $3; HomeGuide puts rebar at $1 to $3 per square foot
            for driveways. The{' '}
            <Link href="/rebar-calculator/" className={a}>rebar calculator</Link> shows how many bars a
            slab grid needs.
          </p>
          <Table
            head={['Finish', 'Added cost per sq ft']}
            rows={[
              ['Broom or smooth trowel', '$1–$3 (often included)'],
              ['Polished', '$3–$12'],
              ['Exposed aggregate', '$7–$15'],
              ['Stained', '$8–$15'],
              ['Stamped', '$10–$18'],
            ]}
          />
          <Source>
            Source: <a href={SRC.angiSlab} className="underline" {...ext}>Angi, concrete slab cost guide</a> (2026 pricing).
            Sealing adds about $1 to $3 per square foot (<a href={SRC.homeGuideDriveway} className="underline" {...ext}>HomeGuide</a>).
          </Source>

          <h2 className={h2}>Ready-Mix vs Concrete Bags</h2>
          <p className={p}>
            An 80 lb bag of concrete mix yields about 0.60 cubic feet (Quikrete), so one cubic yard
            takes about 45 bags. When we checked in January 2027, an 80 lb bag of Quikrete Concrete
            Mix was listed at $5.91 at Home Depot and $9.99 at Ace Hardware. Store prices vary.
          </p>
          <Table
            head={['Option', 'Cost for 1 cubic yard', 'Best for']}
            rows={[
              ['Ready-mix delivered', '$160–$195 + delivery and short-load fees', 'Slabs, driveways, anything over about a yard'],
              ['80 lb bags (45 bags)', '$266–$450 before waste', 'Post holes, steps, small pads and repairs'],
            ]}
          />
          <p className={p}>
            Bags cost more per yard but avoid delivery minimums, so they win on small jobs. A
            10 × 10 ft pad at 4 inches needs about 62 bags of 80 lb concrete with 10% waste, about
            $366 to $619 at those prices, and a lot of mixing. The{' '}
            <Link href="/concrete-bags-calculator/" className={a}>concrete bag calculator</Link> gives the
            exact bag count for your project.
          </p>

          <h2 className={h2}>How to Calculate Concrete Cost for Your Project</h2>
          <ol className="list-decimal pl-5 space-y-2 text-base text-gray-600 leading-relaxed mb-4">
            <li>Measure the area: length × width in feet.</li>
            <li>Find the volume in cubic yards: length × width × (thickness in inches ÷ 12) ÷ 27.</li>
            <li>Add 5–10% for waste and uneven ground.</li>
            <li>Multiply by your local ready-mix price per cubic yard for the material cost.</li>
            <li>Add labor, site preparation, reinforcement and finishing for the installed cost.</li>
          </ol>
          <div className="example-box mb-4">
            <h3 className="text-sm font-semibold text-navy mb-2">Example: 20 × 20 ft patio, 4 inches thick</h3>
            <p className="text-sm text-gray-600">
              400 sq ft × (4 ÷ 12) ÷ 27 = 4.94 cubic yards; 5.43 with 10% waste. Concrete at
              $160–$195 per yard = $869–$1,059. Installed at $4–$8 per sq ft = $1,600–$3,200
              (Angi&apos;s average for a 20 × 20 slab is $2,400).
            </p>
          </div>
          <div className="example-box mb-4">
            <h3 className="text-sm font-semibold text-navy mb-2">Example: 24 × 24 ft two-car driveway</h3>
            <p className="text-sm text-gray-600">
              At 4 inches: 7.11 cubic yards, 7.82 with waste, so $1,252–$1,525 of concrete. At 6
              inches for heavier vehicles: 11.73 cubic yards with waste, $1,877–$2,288. Angi&apos;s
              installed range for this size is $4,600–$8,600.
            </p>
          </div>
          <p className={p}>
            The <Link href="/concrete-cost-calculator/" className={a}>concrete cost calculator</Link>{' '}
            runs these steps with your own prices for concrete, delivery and labor.
          </p>

          <h2 className={h2}>Ways to Reduce Concrete Costs</h2>
          <ul className="list-disc pl-5 space-y-2 text-base text-gray-600 leading-relaxed mb-4">
            <li><strong>Choose a plain broom finish.</strong> It is often included in the base price, while stamping adds $10 to $18 per square foot.</li>
            <li><strong>Match thickness to the job.</strong> A 4-inch patio or walkway needs about a third less concrete than a 6-inch slab.</li>
            <li><strong>Order the right amount once.</strong> Measure carefully and add 5–10%; a second small delivery can bring another short-load fee.</li>
            <li><strong>Do the prep you can do safely.</strong> Clearing the site or removing a small old pad yourself reduces the labor you pay for.</li>
            <li><strong>Use bags only for small pours.</strong> Past about a cubic yard, ready-mix is usually cheaper per yard and far less work.</li>
            <li><strong>Get at least three itemized quotes.</strong> Compare the same thickness, base depth, reinforcement and finish in each.</li>
          </ul>
        </div>

        <section className="max-w-content mx-auto px-6 mt-10">
          <FAQ items={FAQ_ITEMS} heading="Concrete Cost Per Square Foot — FAQs" />
        </section>

        <section className="max-w-content mx-auto px-6 mt-10">
          <h2 className="heading-2 mb-4">Sources</h2>
          <ul className="list-disc pl-5 space-y-1 text-sm text-gray-600 leading-relaxed">
            <li><a href={SRC.angiSlab} className={a} {...ext}>Angi — How Much Does a Concrete Slab Cost?</a> (2026 pricing)</li>
            <li><a href={SRC.angiDriveway} className={a} {...ext}>Angi — How Much Does a Concrete Driveway Cost?</a> (2026 data)</li>
            <li><a href={SRC.angiPatio} className={a} {...ext}>Angi — How Much Does a Concrete Patio Cost?</a> (2026 pricing)</li>
            <li><a href={SRC.homeGuideDriveway} className={a} {...ext}>HomeGuide — Concrete Driveway Cost</a></li>
            <li><a href={SRC.concreteNetwork} className={a} {...ext}>Concrete Network — Concrete Prices</a> (updated July 14, 2026)</li>
            <li><a href={SRC.quikrete} className={a} {...ext}>Quikrete — Concrete Mix data sheet</a> (bag yields)</li>
            <li><a href={SRC.homeDepotBag} className={a} {...ext}>Home Depot — Quikrete 80 lb Concrete Mix</a> and <a href={SRC.aceBag} className={a} {...ext}>Ace Hardware — Quikrete Concrete Mix 80 lb</a> (prices checked January 2027)</li>
          </ul>
          <p className="text-xs text-gray-400 mt-4">
            Prices are national averages and ranges from the sources above, checked on {PRICES_CHECKED}.
            Your local price depends on region, access, season and contractor.
          </p>
        </section>

        <nav aria-label="Related" className="max-w-content mx-auto px-6 mt-10 border-t border-gray-100 pt-6">
          <h2 className="heading-2 mb-3">Related Calculators</h2>
          <ul className="flex flex-wrap gap-2 mb-6">
            {GUIDE.relatedCalculators.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="inline-block px-3 py-2 border border-gray-100 rounded-lg text-sm font-medium text-orange hover:border-orange transition-colors">{c.label}</Link>
              </li>
            ))}
          </ul>
          <Link href={GUIDES_PATH} className="text-sm font-semibold text-orange hover:underline">← All guides</Link>
        </nav>
      </article>
    </>
  );
}
