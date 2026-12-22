import type { Metadata } from 'next';
import AsphaltCalculator from '@/components/calculators/AsphaltCalculator';
import FAQ from '@/components/ui/FAQ';
import Breadcrumb from '@/components/layout/Breadcrumb';
import SchemaMarkup, { webAppSchema } from '@/components/seo/SchemaMarkup';
import { OG_IMAGE } from '@/lib/constants';
import { Hero, Section, H2, H3, P, A, Steps, Formula, Figure, Example, Related } from '@/components/materials/PageParts';

const TITLE = 'Asphalt Calculator — How Many Tons Do You Need?';
const DESCRIPTION = 'Use MaterialCalc’s free asphalt calculator to turn length, width and thickness into tons of hot mix asphalt, cubic yards and an estimated cost.';
const URL = '/asphalt-calculator/';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { images: [OG_IMAGE], title: TITLE, description: DESCRIPTION, url: URL },
};

const FAQ_ITEMS = [
  { question: 'How many tons of asphalt do I need for a driveway?', answer: 'Multiply the area in square feet by the thickness in inches, divide by 12, multiply by 145 and divide by 2,000. A 12 × 50 ft driveway at 3 in needs about 10.9 tons before waste, or 12 tons with 10% waste.' },
  { question: 'How much does a ton of asphalt cover?', answer: 'At 145 lb/ft³, one ton covers about 55 ft² at 3 in thick, 83 ft² at 2 in, or 41 ft² at 4 in. Divide 2,000 by 145 to get 13.8 ft³ per ton, then divide by the thickness in feet.' },
  { question: 'Is the thickness before or after rolling?', answer: 'After. Enter the finished, compacted thickness. Pavers lay the mix slightly thicker so the rollers can compress it to the final depth.' },
  { question: 'How many square feet are in a ton of asphalt at 2 inches?', answer: 'About 83 ft², using 145 lb/ft³. Your plant’s density may change this by a few percent.' },
  { question: 'What is blacktop?', answer: 'Blacktop is the everyday name for asphalt paving. The calculation is the same, so you can use this calculator for any blacktop job.' },
  { question: 'Can I use this for asphalt millings?', answer: 'Millings are ground-up old asphalt sold as a loose surface material. They weigh less per cubic foot than compacted hot mix, so the 145 default will overstate the tons. Ask your supplier for the weight per cubic yard and enter it as the density (divide lb/yd³ by 27 to get lb/ft³).' },
  { question: 'Why is my contractor’s quote different?', answer: 'Quotes include base work, grading, mobilization and their own waste allowance. Use this result to check the material quantity, not the full job price.' },
];

export default function AsphaltCalculatorPage() {
  return (
    <>
      <SchemaMarkup schemas={[webAppSchema('Asphalt Calculator', URL, 'Calculate tons of hot mix asphalt, cubic yards and material cost from the length, width and compacted thickness of a paved area.')]} />
      <Breadcrumb items={[{ label: 'Asphalt Calculator' }]} />
      <Hero title="Asphalt Calculator" intro="Enter the length, width and finished thickness of the area you want to pave. The calculator tells you how many tons of hot mix asphalt to order, the volume in cubic yards and, if you add your supplier’s price, the material cost.">
        <AsphaltCalculator />
      </Hero>

      <Section>
        <H2>How to use the asphalt calculator</H2>
        <Steps items={[
          'Measure the length and width of the area in feet, or switch to Metric and use meters. For an irregular area, split it into rectangles and add the results.',
          'Enter the compacted thickness. This is the finished depth after rolling, not the loose depth the paver lays down.',
          'Leave the density at 145 lb/ft³ unless your plant gives you a different figure for its mix.',
          'Check the waste allowance. The default is 10%. Lower it for a simple rectangle, raise it for tapers and edges.',
          'Add a price per ton if you have a quote. The cost line appears once you do.',
        ]} />

        <H2>How asphalt tonnage is calculated</H2>
        <P>Asphalt is ordered by weight, so the calculator finds the volume first and then multiplies by the weight of one cubic foot of compacted mix.</P>
        <H3>The formula</H3>
        <Formula lines={['Tons = Length (ft) × Width (ft) × Thickness (in) ÷ 12 × Density (lb/ft³) ÷ 2,000']} />
        <Figure src="/images/diagrams/diagram-asphalt-layers.svg" alt="Cross-section of an asphalt driveway showing the subgrade, crushed stone base and compacted asphalt layer with thickness labeled" width={780} height={430} />
        <P>The default density is 145 lb/ft³. That is the value the Iowa Department of Transportation uses to estimate hot mix asphalt quantities. A U.S. Navy paving manual gives 146 lb/ft³ for compacted hot mix, which works out to the familiar rule of 110 lb per square yard per inch of thickness, and notes the real figure can range from 140 to 160 lb/ft³. The order quantity is the result multiplied by (1 + waste %).</P>
        <H3>Worked example: a two-car driveway</H3>
        <Example title="Driveway:" intro="A driveway 12 ft wide and 50 ft long gets 3 in of compacted asphalt." steps={[
          'Area: 12 × 50 = 600 ft²',
          'Volume: 600 × 3 ÷ 12 = 150 ft³ (5.56 yd³)',
          'Weight: 150 × 145 = 21,750 lb',
          'Tons: 21,750 ÷ 2,000 = 10.88 tons',
          'With 10% waste: 11.96 tons. Most plants sell in whole or half tons, so order 12 tons.',
        ]} note="A quick check with the 110 lb rule gives the same answer: 600 ÷ 9 = 66.7 yd² × 3 in × 110 lb = 22,000 lb, or 11 tons before waste." />
        <Figure src="/images/diagrams/diagram-asphalt-area.svg" alt="Paved asphalt area with its length, width and compacted thickness labeled for the volume calculation" width={840} height={535} />

        <H2>What affects how much asphalt you need</H2>
        <H3>Compacted thickness</H3>
        <P>Thickness has the biggest effect on the result. Going from 2 in to 3 in adds 50% more asphalt. Use the thickness from your contractor’s quote or your local road specification. Residential driveways and commercial lots are often specified differently, so check rather than guess.</P>
        <H3>Density of the mix</H3>
        <P>Each plant’s mix has its own density, set by the aggregate and binder it uses. If your supplier quotes a different figure, enter it and the tonnage updates. A mix at 150 lb/ft³ needs about 3.5% more tons than one at 145.</P>
        <H3>Base preparation and waste</H3>
        <P>Asphalt is laid over a compacted base, usually crushed stone. A low spot in the base becomes extra asphalt depth, so an uneven base uses more material than the drawing suggests. The 10% default is a planning allowance for this and for edges and tapers. It is not a published standard. Change it to match your contractor’s practice. To estimate the stone base, use the <A href="/gravel-calculator/">gravel calculator</A>.</P>

        <H2>Asphalt or concrete?</H2>
        <P>This calculator only sizes asphalt. If you’re comparing materials for a driveway, the <A href="/concrete-slab-calculator/">concrete slab calculator</A> gives the concrete volume for the same area, and the <A href="/concrete-cost-calculator/">concrete cost calculator</A> prices it. Enter the same length and width in both to compare like for like.</P>
      </Section>

      <Related keys={['gravel', 'slab', 'cost', 'dirt', 'rebar', 'brick']} />

      <Section tone="white">
        <FAQ items={FAQ_ITEMS} heading="Asphalt Calculator — Frequently Asked Questions" />
      </Section>
    </>
  );
}
