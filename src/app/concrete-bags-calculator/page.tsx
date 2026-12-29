import type { Metadata } from 'next';
import Link from 'next/link';
import BagsCalculator from '@/components/calculators/BagsCalculator';
import FAQ from '@/components/ui/FAQ';
import Breadcrumb from '@/components/layout/Breadcrumb';
import SchemaMarkup, { webAppSchema } from '@/components/seo/SchemaMarkup';
import { CALCULATOR_TOOLS, OG_IMAGE } from '@/lib/constants';

const TITLE = 'Concrete Bag Calculator: How Many Bags Do I Need?';
const DESCRIPTION =
  'Free concrete bag calculator: find how many 40, 60 or 80 lb bags of concrete you need for a slab, fence posts or footings, plus bags per cubic yard and cost.';

// Manufacturer yield sources (approximate yields per bag)
const QUIKRETE_DATA_SHEET = 'https://www.quikrete.com/PDFs/DATA_SHEET-Concrete%20Mix%201101.pdf';
const SAKRETE_PRODUCT_SHEET = 'https://images.homedepot-static.com/catalog/pdfImages/7a/7a5865fd-a5f8-4e04-af0f-d01f20b52faa.pdf';
const LAST_REVIEWED = '29 December 2026';

export const metadata: Metadata = {
  // Full title without the " | MaterialCalc" template suffix, so it fits in Google results
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/concrete-bags-calculator/' },
  openGraph: { images: [OG_IMAGE],
    title: TITLE,
    description: DESCRIPTION,
    url: '/concrete-bags-calculator/',
  },
};

const FAQ_ITEMS = [
  {
    question: 'How many bags of concrete do I need?',
    answer:
      'Work out your volume in cubic feet (length × width × thickness, all in feet), then divide by the bag yield: about 0.30 cu ft for a 40 lb bag, 0.45 cu ft for 60 lb and 0.60 cu ft for 80 lb. Round up to a whole bag and add about 10% for waste. The concrete bag calculator above does this for slabs, round post holes or a known volume.',
  },
  {
    question: 'How many 80 lb bags of concrete are in a cubic yard?',
    answer:
      'About 45. A cubic yard is 27 cubic feet and an 80 lb bag yields about 0.60 cubic feet (27 ÷ 0.60 = 45), before any allowance for waste.',
  },
  {
    question: 'How many 60 lb bags of concrete are in a cubic yard?',
    answer:
      'About 60. Each 60 lb bag yields about 0.45 cubic feet (27 ÷ 0.45 = 60), before waste.',
  },
  {
    question: 'How much does an 80 lb bag of concrete cover?',
    answer:
      'An 80 lb bag makes about 0.60 cubic feet of concrete. That covers about 3.6 square feet at 2 inches thick, 2.4 square feet at 3 inches and 1.8 square feet at 4 inches (roughly a 16 in × 16 in square).',
  },
  {
    question: 'Should I use 40, 60 or 80 lb concrete bags?',
    answer:
      'They all make the same concrete; only the amount per bag differs. 80 lb bags mean the fewest bags to buy and mix. 40 and 60 lb bags are easier to lift, carry and mix by hand. Enter your local prices in the calculator to see which size costs least for your project.',
  },
  {
    question: 'How many bags of concrete for a fence post?',
    answer:
      'An empty 8 in round hole 24 in deep holds about 0.70 cubic feet, which is 2 bags of 80 lb or 2 bags of 60 lb. With a 4×4 post standing in the hole, the concrete needed drops to about 0.53 cubic feet, about one 80 lb bag. For ten empty holes, plan on 13 bags of 80 lb including 10% waste.',
  },
  {
    question: 'How many bags of concrete for a 10×10 slab?',
    answer:
      'A 10×10 ft slab at 4 inches thick is 33.33 cubic feet: 56 bags of 80 lb, 75 bags of 60 lb or 112 bags of 40 lb before waste (62, 82 or 123 with 10% waste). At this size, a ready-mix delivery is worth pricing.',
  },
  {
    question: 'How many bags of concrete for deck footings?',
    answer:
      'One 12 in diameter footing 36 in deep holds about 2.36 cubic feet: 4 bags of 80 lb or 6 bags of 60 lb. Four such footings need 16 bags of 80 lb before waste.',
  },
  {
    question: 'Is bagged concrete or ready-mix better?',
    answer:
      'Bagged concrete suits small jobs such as post holes, footings, steps and small pads that you can mix and place in one go. Around 1 cubic yard (about 45 bags of 80 lb), mixing by hand becomes heavy work and a ready-mix delivery is often more practical. Compare a local ready-mix quote, including any delivery charges, with your bag cost from the calculator.',
  },
  {
    question: 'How many bags of concrete fit in a pickup truck?',
    answer:
      "It depends on your truck's rated payload, not the bed size. Divide the payload by the bag weight: for example, a 1,500 lb payload is about 18 bags of 80 lb (1,440 lb) or 25 bags of 60 lb (1,500 lb). Check the payload on the door-jamb label and include the weight of passengers and anything else on board.",
  },
  {
    question: 'How should I store bags of concrete?',
    answer:
      'Keep bags dry, off the ground (on a pallet or boards) and covered, away from rain and damp floors. Moisture makes the mix start to harden in the bag. Before use, press the bag: if the powder has formed hard lumps that do not break up in your hand, do not use it. Use an opened bag right away, or close the leftover mix tightly and keep it dry.',
  },
];

const tableHead = 'text-left px-4 py-3 font-semibold text-xs';

export default function ConcreteBagsPage() {
  const related = CALCULATOR_TOOLS.filter(
    (t) => t.slug !== '/concrete-bags-calculator/'
  );

  return (
    <>
      <SchemaMarkup
        schemas={[
          webAppSchema(
            'Concrete Bag Calculator',
            '/concrete-bags-calculator/',
            'Calculate how many 40, 50, 60 or 80 lb bags of concrete you need for a slab, round post holes or a known volume.'
          ),
        ]}
      />
      <Breadcrumb items={[{ label: 'Concrete Bag Calculator' }]} />

      {/* Hero + Calculator */}
      <section className="bg-white pt-4 pb-0">
        <div className="container-main text-center">
          <h1 className="heading-1 mb-2">Concrete Bag Calculator</h1>
          <p className="text-base md:text-lg text-gray-400 max-w-xl mx-auto mb-6">
            Find out how many bags of concrete you need for a slab, fence posts or footings.
            Compare 40, 50, 60 and 80&nbsp;lb bags and plan your purchase.
          </p>
          <BagsCalculator />
        </div>
      </section>

      {/* Educational Content */}
      <section className="bg-gray-50 section-padding">
        <div className="max-w-content mx-auto px-6">
          <h2 className="heading-2 mb-4">How Many Bags of Concrete Do I Need?</h2>
          <p className="text-base text-gray-600 leading-relaxed mb-4">
            Multiply length × width × thickness in feet to get cubic feet, then divide by the
            bag yield: about 0.60&nbsp;cu&nbsp;ft for an 80&nbsp;lb bag, 0.45 for 60&nbsp;lb and
            0.30 for 40&nbsp;lb. Round up to a whole bag and add about 10% for waste. For example,
            a 10×10&nbsp;ft slab 4&nbsp;inches thick needs 56 bags of 80&nbsp;lb concrete before waste.
          </p>
          <div className="formula-box mb-4">
            Bags = Volume (cu&nbsp;ft) ÷ Yield per bag (cu&nbsp;ft) — round UP, then add waste
          </div>
          <figure className="my-6 bg-white border border-gray-100 rounded-lg p-4 overflow-x-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/diagrams/diagram-concrete-bag-yield.svg" alt="Concrete bag yield diagram: an 80 lb bag makes about 0.60 cubic feet, a 60 lb bag about 0.45 and a 40 lb bag about 0.30." width={959} height={297} loading="lazy" decoding="async" className="w-full h-auto min-w-[640px]" />
          </figure>
          <p className="text-base text-gray-600 leading-relaxed mb-6">
            To calculate concrete bags for round post holes or Sonotube forms, the volume of each
            hole is π × radius² × depth. Choose <strong>Round holes</strong> in the calculator and
            enter the diameter, depth and number of holes. If you already know your volume in cubic
            yards from the <Link href="/" className="text-orange hover:underline">concrete calculator</Link>,
            choose <strong>Known volume</strong> and switch the unit to cu&nbsp;yd.
          </p>

          <h2 className="heading-2 mb-4">Concrete Bag Yield by Size</h2>
          <div className="border border-gray-100 rounded-lg overflow-x-auto mb-3">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy text-white">
                  <th className={tableHead}>Bag size</th>
                  <th className={tableHead}>Yield (cu&nbsp;ft)</th>
                  <th className={tableHead}>Yield (cu&nbsp;yd)</th>
                  <th className={tableHead}>Bags per cubic yard</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['40 lb', '0.30', '0.011', '90'],
                  ['50 lb', '0.375', '0.014', '72'],
                  ['60 lb', '0.45', '0.017', '60'],
                  ['80 lb', '0.60', '0.022', '45'],
                ].map(([s, cf, cy, bpy], i) => (
                  <tr key={s} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
                    <td className="px-4 py-3 font-medium text-navy">{s}</td>
                    <td className="px-4 py-3">{cf}</td>
                    <td className="px-4 py-3">{cy}</td>
                    <td className="px-4 py-3 font-medium">{bpy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mb-8">
            Approximate concrete bag yield for standard concrete mix, from manufacturer data. Actual
            yield varies with the amount of water and how the concrete is placed.
          </p>

          <h2 className="heading-2 mb-4">How Much Does an 80 lb Bag of Concrete Cover?</h2>
          <p className="text-base text-gray-600 leading-relaxed mb-4">
            Coverage depends on thickness. The thinner the pour, the more area each bag covers.
          </p>
          <div className="border border-gray-100 rounded-lg overflow-x-auto mb-8">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy text-white">
                  <th className={tableHead}>Thickness</th>
                  <th className={tableHead}>40&nbsp;lb bag</th>
                  <th className={tableHead}>60&nbsp;lb bag</th>
                  <th className={tableHead}>80&nbsp;lb bag</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['2 in', '1.8 sq ft', '2.7 sq ft', '3.6 sq ft'],
                  ['3 in', '1.2 sq ft', '1.8 sq ft', '2.4 sq ft'],
                  ['4 in', '0.9 sq ft', '1.35 sq ft', '1.8 sq ft'],
                  ['6 in', '0.6 sq ft', '0.9 sq ft', '1.2 sq ft'],
                ].map(([t, a, b, c], i) => (
                  <tr key={t} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
                    <td className="px-4 py-3 font-medium text-navy">{t}</td>
                    <td className="px-4 py-3">{a}</td>
                    <td className="px-4 py-3">{b}</td>
                    <td className="px-4 py-3 font-medium">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="heading-2 mb-4">How Many Bags of Concrete per Cubic Yard?</h2>
          <p className="text-base text-gray-600 leading-relaxed mb-8">
            One cubic yard (27&nbsp;cu&nbsp;ft) takes about 45 bags of 80&nbsp;lb concrete,
            60 bags of 60&nbsp;lb, 72 bags of 50&nbsp;lb or 90 bags of 40&nbsp;lb, before waste.
            Add 5–10% for spillage, uneven ground and over-excavation.
          </p>

          <h2 className="heading-2 mb-4">Concrete Bag Calculator — Examples</h2>
          {[
            {
              title: 'How many bags of concrete for a fence post?',
              body: (
                <>One 8&nbsp;in round hole × 24&nbsp;in deep = 0.70&nbsp;cu&nbsp;ft (empty hole). Ten holes = 6.98&nbsp;cu&nbsp;ft.</>
              ),
              result: 'One hole: 2 bags (80 lb) or 2 (60 lb). Ten holes: 12 (80 lb) or 16 (60 lb); with 10% waste, 13 or 18.',
            },
            {
              title: 'How many bags of concrete for a 10×10 slab?',
              body: (
                <>10&nbsp;ft × 10&nbsp;ft × 4&nbsp;in = 33.33&nbsp;cu&nbsp;ft. The <Link href="/concrete-slab-calculator/" className="text-orange hover:underline">concrete slab calculator</Link> also gives cubic yards for ordering ready-mix.</>
              ),
              result: '56 bags (80 lb) or 75 (60 lb); with 10% waste, 62 or 82.',
            },
            {
              title: 'Bags of concrete for 4 deck footings (Sonotube)',
              body: (
                <>Four 12&nbsp;in round × 36&nbsp;in deep = 9.42&nbsp;cu&nbsp;ft. For footings of other shapes, use the <Link href="/concrete-footing-calculator/" className="text-orange hover:underline">concrete footing calculator</Link>.</>
              ),
              result: '16 bags (80 lb) or 21 (60 lb); with 10% waste, 18 or 24.',
            },
            {
              title: 'Bags of concrete for a small patio (8×8)',
              body: <>8&nbsp;ft × 8&nbsp;ft × 4&nbsp;in = 21.33&nbsp;cu&nbsp;ft (0.79&nbsp;yd³).</>,
              result: '36 bags (80 lb) or 48 (60 lb); with 10% waste, 40 or 53.',
            },
          ].map((ex) => (
            <div key={ex.title} className="example-box mb-4">
              <h3 className="text-sm font-semibold text-navy mb-2">{ex.title}</h3>
              <p className="text-sm text-gray-600">{ex.body}</p>
              <p className="text-sm font-bold text-navy mt-2">Result: {ex.result}</p>
            </div>
          ))}

          <h2 className="heading-2 mb-4 mt-8">Bagged Concrete vs Ready-Mix</h2>
          <p className="text-base text-gray-600 leading-relaxed mb-4">
            Bagged concrete suits small pours you can mix and place in one go. As the volume grows,
            the number of bags to carry and mix grows quickly:
          </p>
          <div className="border border-gray-100 rounded-lg overflow-x-auto mb-3">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy text-white">
                  <th className={tableHead}>Volume</th>
                  <th className={tableHead}>80&nbsp;lb bags</th>
                  <th className={tableHead}>60&nbsp;lb bags</th>
                  <th className={tableHead}>Usual choice</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['0.25 yd³ (6.75 cu ft)', '12', '15', 'Bags'],
                  ['0.5 yd³ (13.5 cu ft)', '23', '30', 'Bags'],
                  ['1 yd³ (27 cu ft)', '45', '60', 'Compare both'],
                  ['2 yd³ (54 cu ft)', '90', '120', 'Usually ready-mix'],
                ].map(([v, b80, b60, w], i) => (
                  <tr key={v} className={i % 2 === 0 ? 'bg-gray-50' : ''}>
                    <td className="px-4 py-3 font-medium text-navy">{v}</td>
                    <td className="px-4 py-3">{b80}</td>
                    <td className="px-4 py-3">{b60}</td>
                    <td className="px-4 py-3 font-semibold text-orange">{w}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed mb-8">
            Bag counts are before waste. Prices vary by area, so enter your local bag prices in the
            calculator and compare the total with a ready-mix quote; the{' '}
            <Link href="/concrete-cost-calculator/" className="text-orange hover:underline">concrete cost calculator</Link>{' '}
            estimates ready-mix material, delivery and labor.
          </p>

          <h2 className="heading-2 mb-4">Choosing a Bag Size, Transport and Storage</h2>
          <ul className="list-disc pl-5 space-y-2 text-base text-gray-600 leading-relaxed mb-8">
            <li><strong>Bag size:</strong> 40, 50, 60 and 80&nbsp;lb bags of the same mix make the same concrete. Larger bags mean fewer bags to open and mix; smaller bags are easier to lift and carry.</li>
            <li><strong>Transport:</strong> load by your vehicle&apos;s rated payload, not by how many bags fit. For example, 18 bags of 80&nbsp;lb weigh 1,440&nbsp;lb.</li>
            <li><strong>Storage:</strong> keep bags dry, covered and off the ground on a pallet or boards. Do not use a bag whose contents have set into hard lumps.</li>
          </ul>

          <p className="text-xs text-gray-400 leading-relaxed">
            Method: bag yields are approximate figures for standard concrete mix from{' '}
            <a href={QUIKRETE_DATA_SHEET} className="underline hover:text-orange" target="_blank" rel="noopener noreferrer">Quikrete&apos;s Concrete Mix data sheet</a>{' '}
            and{' '}
            <a href={SAKRETE_PRODUCT_SHEET} className="underline hover:text-orange" target="_blank" rel="noopener noreferrer">Sakrete&apos;s High Strength Concrete Mix product sheet</a>.
            Results round up to whole bags. Last reviewed: {LAST_REVIEWED}.
          </p>
        </div>
      </section>

      {/* Why MaterialCalc */}
      <section className="bg-white section-padding">
        <div className="container-main text-center">
          <h2 className="heading-2 mb-6">
            Why Use MaterialCalc&apos;s Concrete Bag Calculator?
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-2xl mx-auto">
            {[
              'All bag sizes compared',
              'Round post holes',
              'Cubic feet or yards',
              'Your own prices',
              'Waste factor built in',
              'Free, no signup',
            ].map((f) => (
              <div
                key={f}
                className="flex items-center gap-2 text-sm text-gray-600 justify-center"
              >
                <svg
                  className="w-4 h-4 text-success shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                {f}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related */}
      <section className="bg-gray-50 section-padding">
        <div className="max-w-content mx-auto px-6">
          <h2 className="heading-2 mb-4">Related Concrete Calculators</h2>
          <div className="space-y-2">
            {related.map((t) => (
              <Link
                key={t.slug}
                href={t.slug}
                className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg bg-white hover:border-orange transition-colors"
              >
                <span className="text-sm font-semibold text-orange">{t.name}</span>
                <span className="text-xs text-gray-400">— {t.shortDesc}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white section-padding">
        <div className="max-w-content mx-auto px-6">
          <FAQ
            items={FAQ_ITEMS}
            heading="Concrete Bag Calculator — Frequently Asked Questions"
          />
        </div>
      </section>
    </>
  );
}
