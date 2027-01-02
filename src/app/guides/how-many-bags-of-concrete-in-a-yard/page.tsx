import type { Metadata } from 'next';
import Link from 'next/link';
import FAQ from '@/components/ui/FAQ';
import Breadcrumb from '@/components/layout/Breadcrumb';
import SchemaMarkup from '@/components/seo/SchemaMarkup';
import { getGuide, guidePath, GUIDES_PATH } from '@/lib/guides';
import {
  guideArticleSchema, guideMetadata, GuideHeader, QuickAnswer, Table, Source, Example,
  SourcesList, GuideFooterNav, p, h2, a, ul, ext,
} from '@/components/guides/GuideParts';

const GUIDE = getGuide('how-many-bags-of-concrete-in-a-yard');

// Sources (opened and checked for this guide, January 2027)
const SRC = {
  quikrete: 'https://www.quikrete.com/PDFs/DATA_SHEET-Concrete%20Mix%201101.pdf',
  quikreteCement: 'https://www.Quikrete.com/PDFs/DATA_SHEET-PortlandCement.pdf',
};

export const metadata: Metadata = guideMetadata(GUIDE);

const FAQ_ITEMS = [
  {
    question: 'How many 80 lb bags of concrete are in a yard?',
    answer:
      '45 bags. A cubic yard is 27 cubic feet and each 80 lb bag of standard concrete mix yields about 0.60 cubic feet (27 ÷ 0.60 = 45). With 10% extra for waste, buy 50 bags.',
  },
  {
    question: 'How many 60 lb bags of concrete are in a yard?',
    answer:
      '60 bags, because each 60 lb bag yields about 0.45 cubic feet. With 10% waste, buy 66 bags.',
  },
  {
    question: 'How many 50 lb bags of concrete make a yard?',
    answer:
      '72 bags at about 0.375 cubic feet per bag, or 80 bags with 10% extra for waste.',
  },
  {
    question: 'How many 40 lb bags of concrete are in a cubic yard?',
    answer:
      '90 bags at about 0.30 cubic feet per bag, or 99 bags with 10% extra for waste.',
  },
  {
    question: 'How much does a yard of bagged concrete weigh?',
    answer:
      'About 3,600 lb of dry mix, whichever bag size you use: 45 × 80 lb, 60 × 60 lb, 72 × 50 lb and 90 × 40 lb all come to 3,600 lb. That is why transport and lifting matter as much as the bag count.',
  },
  {
    question: 'How many bags of concrete do I need for half a yard?',
    answer:
      'Half a cubic yard is 13.5 cubic feet: 23 bags of 80 lb, 30 of 60 lb, 36 of 50 lb or 45 of 40 lb before waste. With 10% extra: 25, 33, 40 or 50 bags.',
  },
  {
    question: 'Should I use bags or ready-mix for a yard of concrete?',
    answer:
      'At about one cubic yard it is worth comparing both. Up to about half a yard, bags are usually the practical choice; at two yards or more (90+ bags of 80 lb), ready-mix delivery is usually the better option. Enter local bag prices in our Concrete Bag Calculator and compare the total with a ready-mix quote.',
  },
  {
    question: 'Do different brands yield the same amount per bag?',
    answer:
      'Close, but not always. The figures here are Quikrete’s published yields for its standard Concrete Mix. High-strength, fast-setting and specialty mixes can yield differently, so check the yield printed on the bag or the data sheet.',
  },
];

export default function BagsPerYardPage() {
  return (
    <>
      <SchemaMarkup schemas={[guideArticleSchema(GUIDE)]} />
      <Breadcrumb items={[{ label: 'Guides', href: GUIDES_PATH }, { label: 'Bags of Concrete in a Yard' }]} />

      <article className="bg-white pb-12">
        <GuideHeader guide={GUIDE}>
          <QuickAnswer>
            <p>
              One cubic yard (27 cu ft) of concrete takes <strong>45 bags of 80 lb</strong>,{' '}
              <strong>60 bags of 60 lb</strong>, <strong>72 bags of 50 lb</strong> or{' '}
              <strong>90 bags of 40 lb</strong> standard concrete mix. Add about 10% for waste: 50, 66, 80 or 99
              bags. These counts use Quikrete&apos;s published yields of 0.60, 0.45, 0.375 and 0.30 cubic feet per
              bag, the same figures our concrete bag calculator uses.
            </p>
          </QuickAnswer>
          <p className={p}>
            Below you&apos;ll find bag counts for part yards and multiple yards, what the bags weigh, how much area
            a bag covers and when ordering ready-mix makes more sense. For your exact project, the{' '}
            <Link href="/concrete-bags-calculator/" className={a}>concrete bag calculator</Link> does the math for
            slabs, round holes and known volumes.
          </p>
        </GuideHeader>

        <div className="max-w-content mx-auto px-6">
          <h2 className={h2}>Bags of Concrete per Cubic Yard by Bag Size</h2>
          <p className={p}>
            The bag count is simply 27 cubic feet divided by the bag&apos;s yield. Bigger bags yield more
            concrete, so you need fewer of them.
          </p>
          <Table
            caption="Bags of concrete per cubic yard"
            head={['Bag size', 'Yield per bag', 'Bags per cubic yard', 'With 10% waste']}
            rows={[
              ['80 lb', '0.60 cu ft', '45', '50'],
              ['60 lb', '0.45 cu ft', '60', '66'],
              ['50 lb', '0.375 cu ft', '72', '80'],
              ['40 lb', '0.30 cu ft', '90', '99'],
            ]}
          />
          <Source>
            Yields: <a href={SRC.quikrete} className="underline" {...ext}>Quikrete Concrete Mix (No. 1101) data sheet</a>.
            Counts are rounded up to whole bags.
          </Source>

          <h2 className={h2}>Bags for Part Yards and Multiple Yards</h2>
          <p className={p}>
            Most small projects need less than a yard. This table gives bag counts before waste; the next one adds
            10%.
          </p>
          <Table
            caption="Bags of concrete needed by volume, before waste"
            head={['Volume', 'Cubic feet', '80 lb', '60 lb', '50 lb', '40 lb']}
            rows={[
              ['¼ yd³', '6.75', '12', '15', '18', '23'],
              ['½ yd³', '13.5', '23', '30', '36', '45'],
              ['¾ yd³', '20.25', '34', '45', '54', '68'],
              ['1 yd³', '27', '45', '60', '72', '90'],
              ['1½ yd³', '40.5', '68', '90', '108', '135'],
              ['2 yd³', '54', '90', '120', '144', '180'],
              ['3 yd³', '81', '135', '180', '216', '270'],
            ]}
          />
          <Table
            caption="Bags of concrete needed by volume, with 10% waste"
            head={['Volume', 'Cubic feet + 10%', '80 lb', '60 lb', '50 lb', '40 lb']}
            rows={[
              ['¼ yd³', '7.43', '13', '17', '20', '25'],
              ['½ yd³', '14.85', '25', '33', '40', '50'],
              ['¾ yd³', '22.28', '38', '50', '60', '75'],
              ['1 yd³', '29.7', '50', '66', '80', '99'],
              ['1½ yd³', '44.55', '75', '99', '119', '149'],
              ['2 yd³', '59.4', '99', '132', '159', '198'],
              ['3 yd³', '89.1', '149', '198', '238', '297'],
            ]}
          />
          <p className={p}>
            One cubic yard is about 0.76 cubic metres. If you think in metric, the calculator accepts metres and
            centimetres too.
          </p>

          <h2 className={h2}>How Much Do the Bags Weigh?</h2>
          <p className={p}>
            Whatever size you choose, a cubic yard of bagged concrete is about <strong>3,600 lb of dry mix</strong>{' '}
            (45 × 80 lb = 60 × 60 lb = 72 × 50 lb = 90 × 40 lb). Water adds more once mixed.
          </p>
          <Table
            head={['Volume', 'Dry mix weight (before waste)']}
            rows={[
              ['¼ yd³', 'About 900 lb'],
              ['½ yd³', 'About 1,800 lb'],
              ['1 yd³', 'About 3,600 lb'],
              ['2 yd³', 'About 7,200 lb'],
            ]}
          />
          <p className={p}>
            Check your vehicle&apos;s rated payload before loading: 18 bags of 80 lb already weigh 1,440 lb.
            Smaller bags do not reduce the total weight, but they are easier to lift one at a time.
          </p>

          <h2 className={h2}>How Much Area Does One Bag Cover?</h2>
          <p className={p}>
            Divide the bag yield by the slab thickness in feet. At 4 inches (0.333 ft):
          </p>
          <Table
            caption="Area covered by one bag of concrete"
            head={['Bag size', 'At 4 in thick', 'At 6 in thick']}
            rows={[
              ['80 lb', '1.8 sq ft', '1.2 sq ft'],
              ['60 lb', '1.35 sq ft', '0.9 sq ft'],
              ['50 lb', '1.13 sq ft', '0.75 sq ft'],
              ['40 lb', '0.9 sq ft', '0.6 sq ft'],
            ]}
          />

          <h2 className={h2}>Worked Examples</h2>
          <Example title="10 × 10 ft patio slab, 4 in thick">
            <p>Volume: 10 × 10 × 4 ÷ 12 = 33.3 cu ft (1.23 yd³).</p>
            <p>With 10% waste: 36.7 cu ft.</p>
            <p>Bags: <strong>62 × 80 lb</strong>, 82 × 60 lb, 98 × 50 lb or 123 × 40 lb.</p>
            <p>That is about 4,960 lb of 80 lb bags, so compare the bag total with a ready-mix quote.</p>
          </Example>
          <Example title="10 fence posts in 8 in holes, 24 in deep">
            <p>Each hole: 3.1416 × (4 ÷ 12)² × 2 = 0.70 cu ft. Ten holes: 6.98 cu ft.</p>
            <p>With 10% waste: 7.68 cu ft.</p>
            <p>Bags: <strong>13 × 80 lb</strong>, 18 × 60 lb, 21 × 50 lb or 26 × 40 lb.</p>
          </Example>
          <p className={p}>
            Both examples match the calculator&apos;s &quot;Slab / area&quot; and &quot;Round holes&quot; modes.
            For larger slabs, get the volume from the{' '}
            <Link href="/concrete-slab-calculator/" className={a}>concrete slab calculator</Link> first.
          </p>

          <h2 className={h2}>Bags or Ready-Mix?</h2>
          <p className={p}>
            Bagged concrete suits pours you can mix and place in one go. As the volume grows, so does the work:
            a full yard means opening, mixing and placing 45 to 90 bags in one session.
          </p>
          <Table
            caption="Bags or ready-mix by volume"
            head={['Volume', '80 lb bags', 'Usual choice']}
            rows={[
              ['Up to ½ yd³', 'Up to 23', 'Bags'],
              ['About 1 yd³', '45', 'Compare both'],
              ['2 yd³ or more', '90+', 'Usually ready-mix'],
            ]}
          />
          <p className={p}>
            Prices vary by area, so enter your local bag prices in the{' '}
            <Link href="/concrete-bags-calculator/" className={a}>bag calculator</Link> and compare with a
            ready-mix quote. The <Link href="/concrete-cost-calculator/" className={a}>concrete cost calculator</Link>{' '}
            estimates ready-mix material, delivery and labor, and our{' '}
            <Link href={guidePath('concrete-cost-per-square-foot')} className={a}>concrete cost per square foot
            guide</Link> shows typical installed prices.
          </p>

          <h2 className={h2}>Tips for Buying and Using Bagged Concrete</h2>
          <ul className={ul}>
            <li><strong>Check the yield on the bag.</strong> High-strength and fast-setting mixes can yield differently from standard mix.</li>
            <li><strong>Buy a few extra.</strong> 10% covers uneven ground and spills, and running short in the middle of a pour is hard to fix.</li>
            <li><strong>Keep bags dry.</strong> Store them off the ground and covered; do not use mix that has set into hard lumps.</li>
            <li><strong>Plan the curing.</strong> Keep the new concrete moist for at least 5 to 7 days. See <Link href={guidePath('how-long-does-concrete-take-to-cure')} className={a}>how long concrete takes to cure</Link>.</li>
            <li><strong>Know what is in the bag.</strong> Concrete mix already contains cement, sand and gravel. Our <Link href={guidePath('concrete-vs-cement')} className={a}>concrete vs. cement guide</Link> explains the difference.</li>
          </ul>
          <p className={p}>
            Preparing a gravel base under the slab? See{' '}
            <Link href={guidePath('how-much-gravel-do-i-need')} className={a}>how much gravel you need</Link>, or
            find every tool on the <Link href="/" className={a}>MaterialCalc homepage</Link>.
          </p>
        </div>

        <section className="max-w-content mx-auto px-6 mt-10">
          <FAQ items={FAQ_ITEMS} heading="Bags of Concrete per Yard — FAQs" />
        </section>

        <SourcesList
          items={[
            { label: 'Quikrete — Concrete Mix (No. 1101) data sheet (bag yields, curing, strength)', href: SRC.quikrete },
            { label: 'Quikrete — Portland Cement data sheet', href: SRC.quikreteCement },
          ]}
        />

        <GuideFooterNav guide={GUIDE} related={['concrete-vs-cement', 'how-long-does-concrete-take-to-cure', 'how-much-gravel-do-i-need']} />
      </article>
    </>
  );
}
