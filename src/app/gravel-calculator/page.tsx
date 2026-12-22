import type { Metadata } from 'next';
import GravelCalculator from '@/components/calculators/GravelCalculator';
import FAQ from '@/components/ui/FAQ';
import Breadcrumb from '@/components/layout/Breadcrumb';
import SchemaMarkup, { webAppSchema } from '@/components/seo/SchemaMarkup';
import { OG_IMAGE } from '@/lib/constants';
import { Hero, Section, H2, H3, P, A, Steps, Formula, Figure, Example, Related } from '@/components/materials/PageParts';

const TITLE = 'Gravel Calculator — Yards, Tons and Bags of Stone';
const DESCRIPTION = 'Use MaterialCalc’s free gravel calculator for driveways, paths, beds and slab bases. Get cubic yards, tons and bags of gravel, rock or crushed stone.';
const URL = '/gravel-calculator/';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { images: [OG_IMAGE], title: TITLE, description: DESCRIPTION, url: URL },
};

const FAQ_ITEMS = [
  { question: 'How much gravel do I need?', answer: 'Multiply length by width by depth (in feet) to get cubic feet, divide by 27 for cubic yards, and add about 10% for waste. A 10 × 40 ft driveway at 4 in needs about 5.4 yd³.' },
  { question: 'How many tons are in a yard of gravel?', answer: 'About 1.4 tons, using 105 lb/ft³ for dry gravel. Compacted crushed stone at 140 lb/ft³ is about 1.9 tons per yard. Ask your supplier for their exact figure.' },
  { question: 'How much does a yard of gravel cover?', answer: 'At 2 in deep, one cubic yard covers 162 ft². At 3 in, 108 ft². At 4 in, 81 ft². Divide 324 by the depth in inches.' },
  { question: 'How many bags of gravel make a yard?', answer: 'A cubic yard is 27 ft³, so it takes 54 bags of 0.5 ft³. Check the bag label, as sizes vary.' },
  { question: 'Can I use this for pea gravel and river rock?', answer: 'Yes. Both use the loose gravel setting. If your supplier lists a different weight per yard, enter it as a custom density.' },
  { question: 'How much gravel goes under a concrete slab?', answer: 'Use the slab’s length and width and the base depth on your plans, and choose crushed stone base. A 20 × 30 ft slab with a 4 in compacted base needs 7.41 yd³, about 14 tons, before waste.' },
];

export default function GravelCalculatorPage() {
  return (
    <>
      <SchemaMarkup schemas={[webAppSchema('Gravel Calculator', URL, 'Calculate cubic yards, tons and bags of gravel, rock or compacted crushed stone for driveways, paths, beds and slab bases.')]} />
      <Breadcrumb items={[{ label: 'Gravel Calculator' }]} />
      <Hero title="Gravel Calculator" intro="Enter the size of the area and how deep you want the stone. The calculator shows how many cubic yards and tons of gravel to order, or how many bags if you’re buying from a store. Use it for pea gravel, river rock, crushed stone or a compacted base.">
        <GravelCalculator />
      </Hero>

      <Section>
        <H2>How to use the gravel calculator</H2>
        <Steps items={[
          'Choose the shape: rectangle, circle or a known area.',
          'Enter the length and width (or diameter) in feet, or switch to Metric.',
          'Enter the depth in inches.',
          'Choose the material. Loose gravel and rock use one density, and compacted crushed-stone base uses a heavier one.',
          'Check the waste allowance and the bag size if you plan to buy bags.',
        ]} />

        <H2>How gravel is calculated</H2>
        <H3>Volume and weight formulas</H3>
        <Formula lines={[
          'Cubic yards = Length (ft) × Width (ft) × Depth (in) ÷ 12 ÷ 27 × (1 + waste)',
          'Tons = Cubic yards × 27 × Density (lb/ft³) ÷ 2,000',
        ]} />
        <Figure src="/images/diagrams/diagram-gravel-area.svg" alt="Diagram of a rectangular gravel area with its length, width and depth labeled for the volume calculation" width={840} height={535} />
        <P>The default for loose gravel and rock is 105 lb/ft³, the figure Engineering ToolBox lists for dry gravel. That is about 1.42 tons per cubic yard. For compacted crushed-stone base, the calculator uses 140 lb/ft³, the value the Iowa Department of Transportation uses for Class A crushed stone. Suppliers weigh their own stone, so enter their tons-per-yard figure if they give you one (multiply tons per yard by 74.07 to get lb/ft³).</P>
        <H3>Worked example: a gravel driveway</H3>
        <Example title="Driveway:" intro="A driveway 10 ft wide and 40 ft long gets 4 in of loose gravel." steps={[
          'Volume: 10 × 40 × 4 ÷ 12 = 133.3 ft³, or 4.94 yd³',
          'With 10% waste: 5.43 yd³',
          'Weight at 105 lb/ft³: 5.43 × 27 × 105 ÷ 2,000 = 7.70 tons',
          'In 0.5 ft³ bags: 146.7 ft³ ÷ 0.5 = 294 bags, which is why most driveways are ordered in bulk',
        ]} />

        <H2>Loose gravel or compacted base?</H2>
        <P>Loose gravel is what you spread and leave, such as pea gravel on a path or river rock in a bed. A base layer under a slab, pavers or asphalt is crushed stone that is spread and then compacted with a plate compactor or roller. Compacting squeezes the stone together, so a compacted yard holds more stone by weight than a loose one. If you’re building a base, choose “Crushed stone base (compacted)” and enter the finished, compacted depth. The heavier density then accounts for the extra stone.</P>
        <Figure src="/images/diagrams/diagram-gravel-base-under-slab.svg" alt="Cross-section showing a compacted crushed stone base layer between the soil and a concrete slab" width={780} height={430} />

        <H2>Gravel for driveways, paths, beds and slab bases</H2>
        <P>The calculation is the same for every use; only the material and depth change. Use the depth from your plans, your local code or your supplier’s recommendation, since the right thickness depends on the soil and the load. For the base under a concrete slab, run this calculator for the stone and then the <A href="/concrete-slab-calculator/">concrete slab calculator</A> for the concrete. If the base sits on new fill, size the fill first with the <A href="/dirt-calculator/">dirt calculator</A>. For a driveway that will be paved, the <A href="/asphalt-calculator/">asphalt calculator</A> sizes the surface course.</P>
      </Section>

      <Related keys={['slab', 'dirt', 'asphalt', 'rebar', 'brick', 'bags']} />

      <Section tone="white">
        <FAQ items={FAQ_ITEMS} heading="Gravel Calculator — Frequently Asked Questions" />
      </Section>
    </>
  );
}
