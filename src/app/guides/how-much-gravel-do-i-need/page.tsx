import type { Metadata } from 'next';
import Link from 'next/link';
import FAQ from '@/components/ui/FAQ';
import Breadcrumb from '@/components/layout/Breadcrumb';
import SchemaMarkup from '@/components/seo/SchemaMarkup';
import { getGuide, guidePath, GUIDES_PATH } from '@/lib/guides';
import {
  guideArticleSchema, guideMetadata, GuideHeader, QuickAnswer, Table, Source, Example,
  SourcesList, GuideFooterNav, p, h2, h3, a, ul, ol, ext,
} from '@/components/guides/GuideParts';

const GUIDE = getGuide('how-much-gravel-do-i-need');

// Sources (opened and checked for this guide, January 2027)
const SRC = {
  homeDepot: 'https://www.homedepot.com/c/ab/decorative-stones:-types-of-landscaping-rocks/9ba683603be9fa5395fab909779a2ea',
  icpi: 'https://www.icpi.org/s/Free_Guide-Building-Your-Interlocking-Concrete-Pavement-to-Last-a-Lifetime.pdf',
  cmha: 'https://www.cmha.org/news-and-insights/proper-concrete-paver-base-and-depth-what-to-know-and-why-it-matters/',
  angiPea: 'https://www.angi.com/articles/pea-gravel-patio-pros-and-cons.htm',
  angiDriveway: 'https://angi.com/articles/how-to-make-gravel-driveway.htm',
  lowes: 'https://www.lowes.com/n/how-to/diy-pea-gravel-patio',
};

export const metadata: Metadata = guideMetadata(GUIDE);

const FAQ_ITEMS = [
  {
    question: 'How much gravel do I need?',
    answer:
      'Multiply length (ft) by width (ft) by depth (in) and divide by 12 to get cubic feet. Divide by 27 for cubic yards and add about 10% for waste. For example, a 10 × 40 ft driveway at 4 inches needs 4.94 cubic yards, or about 5.4 with waste.',
  },
  {
    question: 'How much area does a yard of gravel cover?',
    answer:
      'Divide 324 by the depth in inches. One cubic yard covers about 162 sq ft at 2 inches, 108 sq ft at 3 inches, 81 sq ft at 4 inches and 54 sq ft at 6 inches.',
  },
  {
    question: 'How many tons of gravel are in a cubic yard?',
    answer:
      'About 1.4 tons for loose gravel at 105 lb per cubic foot, and about 1.9 tons for compacted crushed-stone base at 140 lb per cubic foot. These are the defaults in our Gravel Calculator. Stone types vary, so use your supplier’s figure when they give one.',
  },
  {
    question: 'How many bags of gravel make a cubic yard?',
    answer:
      'With the common 0.5 cubic foot bag, 54 bags make one cubic yard (27 ÷ 0.5). Home Depot notes that one 0.5 cu ft bag covers about 3 sq ft at 2 inches deep.',
  },
  {
    question: 'How much gravel do I need for a 10 × 10 area?',
    answer:
      'At 2 inches deep, 100 sq ft needs 16.7 cu ft (0.62 cu yd), or about 0.68 cu yd with 10% extra. At 4 inches it needs 1.23 cu yd, or 1.36 cu yd with waste.',
  },
  {
    question: 'Should I add extra gravel for waste?',
    answer:
      'Yes. Our calculator adds 10% by default to cover uneven ground, spreading losses and settling. Use more if the ground is very uneven, and remember that a compacted base needs more stone by weight than the loose depth suggests.',
  },
  {
    question: 'How deep should a gravel driveway be?',
    answer:
      'It depends on the soil and the traffic. Many guides describe a layered driveway with each layer about 4 to 6 inches deep, with coarse crushed stone at the bottom and smaller angular stone on top. On soft ground or for heavy vehicles, get local advice.',
  },
  {
    question: 'Is it cheaper to buy gravel by the ton or by the bag?',
    answer:
      'It depends on local prices and the size of the job. Bags are convenient for small beds and patches; for larger areas the bag count climbs quickly (54 bags of 0.5 cu ft per cubic yard). Compare your supplier’s bulk price plus delivery against the cost of the bags you would need.',
  },
];

export default function HowMuchGravelPage() {
  return (
    <>
      <SchemaMarkup schemas={[guideArticleSchema(GUIDE)]} />
      <Breadcrumb items={[{ label: 'Guides', href: GUIDES_PATH }, { label: 'How Much Gravel Do I Need?' }]} />

      <article className="bg-white pb-12">
        <GuideHeader guide={GUIDE}>
          <QuickAnswer>
            <p>
              <strong>Cubic yards of gravel = length (ft) × width (ft) × depth (in) ÷ 12 ÷ 27</strong>, then add
              about 10% for waste. To get tons, multiply cubic yards by about <strong>1.4</strong> for loose
              gravel or <strong>1.9</strong> for compacted crushed-stone base. One cubic yard covers about 81 sq
              ft at 4 inches deep. For example, a 10 × 40 ft driveway at 4 inches needs about{' '}
              <strong>5.4 cubic yards (7.7 tons)</strong> including waste.
            </p>
          </QuickAnswer>
          <p className={p}>
            Below is the step-by-step method, a depth guide for common projects and four worked examples in
            yards, tons and bags. The numbers match our{' '}
            <Link href="/gravel-calculator/" className={a}>gravel calculator</Link>, so you can check your own
            project there in seconds.
          </p>
        </GuideHeader>

        <div className="max-w-content mx-auto px-6">
          <h2 className={h2}>How to Calculate How Much Gravel You Need</h2>
          <ol className={ol}>
            <li><strong>Measure the area.</strong> Measure length and width in feet. For odd shapes, split the area into rectangles, circles or triangles and add them up.</li>
            <li><strong>Choose the depth.</strong> Use the depth from your plans, or the guide below. Measure depth in inches.</li>
            <li><strong>Work out the volume.</strong> Area (sq ft) × depth (in) ÷ 12 = cubic feet. Divide by 27 to get cubic yards.</li>
            <li><strong>Add extra for waste.</strong> Multiply by 1.10 to add 10%.</li>
            <li><strong>Convert to what your supplier sells.</strong> Multiply cubic feet by the density (lb/cu ft) and divide by 2,000 for tons, or divide cubic feet by the bag size for bags.</li>
          </ol>
          <div className="formula-box mb-4">
            <p className="text-sm font-mono text-navy">Cubic yards = L (ft) × W (ft) × D (in) ÷ 12 ÷ 27 × 1.10</p>
            <p className="text-sm font-mono text-navy">Tons = cubic feet × density (lb/ft³) ÷ 2,000</p>
            <p className="text-sm font-mono text-navy">Bags = cubic feet ÷ bag size (ft³), rounded up</p>
          </div>

          <h3 className={h3}>Areas of other shapes</h3>
          <Table
            head={['Shape', 'Area formula']}
            rows={[
              ['Rectangle or square', 'length × width'],
              ['Circle', '3.1416 × radius × radius (radius = half the diameter)'],
              ['Triangle', 'base × height ÷ 2'],
              ['L-shape', 'Split into two rectangles and add'],
            ]}
          />

          <h2 className={h2}>How Deep Should Gravel Be?</h2>
          <p className={p}>
            Depth has the biggest effect on how much gravel you need: going from 2 to 4 inches doubles the order.
            The right depth depends on what the gravel is for, the soil and the load.
          </p>
          <Table
            caption="Typical gravel depth by project"
            head={['Project', 'Typical depth', 'Source']}
            rows={[
              ['Decorative cover, stone ½ in or smaller', 'About 2 in', 'Home Depot'],
              ['Decorative cover, stone ¾ in to 1 in', 'About 3 in', 'Home Depot'],
              ['Pea gravel walkway or patio', '2–3 in', 'Angi; Lowe’s'],
              ['Compacted base under patio or walkway pavers', 'At least 4 in', 'ICPI'],
              ['Compacted base under a paver driveway', 'At least 6 in', 'CMHA'],
              ['Gravel driveway', 'Several layers, each about 4–6 in', 'Angi'],
              ['Base under a concrete slab', 'As shown on your plans', 'Local code / engineer'],
            ]}
          />
          <Source>
            Sources: <a href={SRC.homeDepot} className="underline" {...ext}>Home Depot</a>,{' '}
            <a href={SRC.angiPea} className="underline" {...ext}>Angi (pea gravel)</a>,{' '}
            <a href={SRC.lowes} className="underline" {...ext}>Lowe&apos;s</a>,{' '}
            <a href={SRC.icpi} className="underline" {...ext}>ICPI</a>,{' '}
            <a href={SRC.cmha} className="underline" {...ext}>CMHA</a>,{' '}
            <a href={SRC.angiDriveway} className="underline" {...ext}>Angi (gravel driveway)</a>. Poor drainage or soft soil may need more.
          </Source>
          <p className={p}>
            For a base layer, enter the <strong>finished, compacted depth</strong>. Compaction squeezes the stone
            together, which is why the calculator uses a heavier density for compacted base. Not sure which stone
            to use? See our{' '}
            <Link href={guidePath('gravel-sizes')} className={a}>gravel sizes chart</Link>.
          </p>

          <h2 className={h2}>Gravel Coverage per Cubic Yard</h2>
          <p className={p}>
            One cubic yard is 27 cubic feet. Spread at 1 inch deep, that covers 324 sq ft, so divide 324 by your
            depth in inches.
          </p>
          <Table
            caption="Area covered by one cubic yard of gravel"
            head={['Depth', 'Coverage per cubic yard', 'Cubic yards per 100 sq ft']}
            rows={[
              ['2 in', '162 sq ft', '0.62'],
              ['3 in', '108 sq ft', '0.93'],
              ['4 in', '81 sq ft', '1.23'],
              ['6 in', '54 sq ft', '1.85'],
            ]}
          />
          <p className={p}>Figures are before the 10% waste allowance.</p>

          <h2 className={h2}>Converting Cubic Yards to Tons and Bags</h2>
          <p className={p}>
            Quarries usually sell by the ton, landscape yards often by the cubic yard, and stores by the bag. The
            conversion depends on the stone&apos;s density. Our Gravel Calculator uses two defaults:
          </p>
          <Table
            caption="Gravel weight and bag conversions"
            head={['Material', 'Density', 'Tons per cubic yard', '0.5 cu ft bags per cubic yard']}
            rows={[
              ['Loose gravel or rock', '105 lb/cu ft', 'About 1.42', '54'],
              ['Compacted crushed-stone base', '140 lb/cu ft', 'About 1.89', '54 (by volume)'],
            ]}
          />
          <p className={p}>
            Actual weight depends on the rock type, moisture and grading, so if your supplier quotes a
            tons-per-yard figure, use that. In the calculator, multiply tons per yard by 74.07 to enter it as
            lb/cu ft. For bags, Home Depot notes that a 0.5 cu ft bag covers about 3 sq ft at 2 inches.
          </p>

          <h2 className={h2}>Worked Examples</h2>
          <p className={p}>All examples include 10% extra for waste and use the calculator&apos;s default densities.</p>

          <Example title="1. Pea gravel path: 3 × 30 ft, 2 in deep (loose, 105 lb/cu ft)">
            <p>Volume: 3 × 30 × 2 ÷ 12 = 15 cu ft (0.56 cu yd).</p>
            <p>With waste: 16.5 cu ft = <strong>0.61 cu yd</strong>.</p>
            <p>Weight: 16.5 × 105 ÷ 2,000 = <strong>0.87 tons</strong>.</p>
            <p>Bags: 16.5 ÷ 0.5 = <strong>33 bags</strong> of 0.5 cu ft.</p>
          </Example>

          <Example title="2. Gravel driveway surface: 10 × 40 ft, 4 in deep (loose)">
            <p>Volume: 10 × 40 × 4 ÷ 12 = 133.3 cu ft (4.94 cu yd).</p>
            <p>With waste: 146.7 cu ft = <strong>5.43 cu yd</strong>.</p>
            <p>Weight: 146.7 × 105 ÷ 2,000 = <strong>7.70 tons</strong>.</p>
            <p>Bags would be 294, so order this one in bulk.</p>
          </Example>

          <Example title="3. Paver patio base: 12 × 16 ft, 4 in compacted (140 lb/cu ft)">
            <p>Volume: 12 × 16 × 4 ÷ 12 = 64 cu ft (2.37 cu yd).</p>
            <p>With waste: 70.4 cu ft = <strong>2.61 cu yd</strong>.</p>
            <p>Weight: 70.4 × 140 ÷ 2,000 = <strong>4.93 tons</strong>.</p>
          </Example>

          <Example title="4. River rock bed: 8 × 20 ft, 3 in deep (loose)">
            <p>Volume: 8 × 20 × 3 ÷ 12 = 40 cu ft (1.48 cu yd).</p>
            <p>With waste: 44 cu ft = <strong>1.63 cu yd</strong>.</p>
            <p>Weight: 44 × 105 ÷ 2,000 = <strong>2.31 tons</strong>; or <strong>88 bags</strong> of 0.5 cu ft.</p>
          </Example>

          <h3 className={h3}>Layered projects</h3>
          <p className={p}>
            For a driveway or patio built in layers, calculate each layer on its own with its own depth and
            density, then add them. For example, a 12 × 60 ft driveway with a 6-inch compacted base and a 3-inch
            loose top layer needs about 14.67 cu yd (27.7 tons) of base plus 7.33 cu yd (10.4 tons) of surface
            stone, both including 10% waste.
          </p>

          <h2 className={h2}>Common Mistakes</h2>
          <ul className={ul}>
            <li><strong>Forgetting to convert inches to feet.</strong> 4 inches is 0.333 ft, not 4 ft; divide inches by 12.</li>
            <li><strong>Using loose depth for a compacted base.</strong> Enter the finished depth and choose the compacted density.</li>
            <li><strong>Skipping the waste allowance.</strong> A second small delivery usually costs more than 10% extra stone.</li>
            <li><strong>Mixing up yards and tons.</strong> A cubic yard is volume; a ton is weight. Confirm which your supplier quotes.</li>
            <li><strong>Guessing odd shapes.</strong> Break curves and corners into simple shapes and add them.</li>
          </ul>

          <h2 className={h2}>Next Steps</h2>
          <p className={p}>
            Run your numbers in the <Link href="/gravel-calculator/" className={a}>gravel calculator</Link>, which
            handles metric units, custom density and bag sizes. If the area needs fill before the gravel, size it
            with the <Link href="/dirt-calculator/" className={a}>dirt calculator</Link>. Pouring concrete on top
            of your base? Use the <Link href="/concrete-slab-calculator/" className={a}>slab calculator</Link>{' '}
            and read{' '}
            <Link href={guidePath('how-long-does-concrete-take-to-cure')} className={a}>how long concrete takes to
            cure</Link>. Every tool is listed on the <Link href="/" className={a}>MaterialCalc homepage</Link>.
          </p>
        </div>

        <section className="max-w-content mx-auto px-6 mt-10">
          <FAQ items={FAQ_ITEMS} heading="How Much Gravel Do I Need — FAQs" />
        </section>

        <SourcesList
          items={[
            { label: 'Home Depot — Decorative Stones: Types of Landscaping Rocks (depth by stone size, bag coverage)', href: SRC.homeDepot },
            { label: 'Angi — Pros and Cons of Pea Gravel Patios', href: SRC.angiPea },
            { label: 'Lowe’s — How to Make a Pea Gravel Patio', href: SRC.lowes },
            { label: 'Angi — How to Make a Gravel Driveway', href: SRC.angiDriveway },
            { label: 'ICPI — Building Your Interlocking Concrete Pavement to Last a Lifetime', href: SRC.icpi },
            { label: 'Concrete Masonry and Hardscapes Association — Proper concrete paver base and depth', href: SRC.cmha },
          ]}
        />

        <GuideFooterNav guide={GUIDE} related={['gravel-sizes', 'how-long-does-concrete-take-to-cure', 'how-many-bags-of-concrete-in-a-yard']} />
      </article>
    </>
  );
}
