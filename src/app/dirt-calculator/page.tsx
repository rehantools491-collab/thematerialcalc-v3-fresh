import type { Metadata } from 'next';
import DirtCalculator from '@/components/calculators/DirtCalculator';
import FAQ from '@/components/ui/FAQ';
import Breadcrumb from '@/components/layout/Breadcrumb';
import SchemaMarkup, { webAppSchema } from '@/components/seo/SchemaMarkup';
import { OG_IMAGE } from '@/lib/constants';
import { Hero, Section, H2, H3, P, A, Steps, Formula, Figure, Example, Related } from '@/components/materials/PageParts';

const TITLE = 'Dirt Calculator — Fill Dirt and Topsoil in Yards and Tons';
const DESCRIPTION = 'Use MaterialCalc’s free dirt calculator to find how many cubic yards or tons of fill dirt or topsoil to order, including compaction and truckloads.';
const URL = '/dirt-calculator/';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { images: [OG_IMAGE], title: TITLE, description: DESCRIPTION, url: URL },
};

const FAQ_ITEMS = [
  { question: 'How much does a yard of dirt weigh?', answer: 'Using a loose dry density of 76 lb/ft³, one cubic yard weighs about 2,052 lb, or just over 1 ton. Moist dirt and clay weigh more: dry clay at 100 lb/ft³ is 2,700 lb per yard.' },
  { question: 'How much dirt do I need to fill a hole?', answer: 'Measure the hole’s diameter (or length and width) and depth, choose the Circle or Rectangle shape and enter them. For a 3 ft wide, 4 ft deep round hole you need about 1.05 yd³ in place, or 1.44 yd³ to order with compaction and waste.' },
  { question: 'How many yards of dirt are in a dump truck?', answer: 'It depends on the truck. Ask your hauler for the load size and enter it in the truck size field. The calculator divides your order by that number and rounds up to whole loads.' },
  { question: 'Should I order by the yard or by the ton?', answer: 'Order the way your supplier sells. Landscape yards often sell by the cubic yard. Quarries and pits often sell by the ton. The calculator gives both.' },
  { question: 'Why is the order bigger than my hole?', answer: 'The order includes compaction and waste allowances. Loose dirt settles when it is packed, so a hole needs more loose dirt than its own volume.' },
  { question: 'Can I use this for topsoil?', answer: 'Yes. Choose Topsoil. The compaction allowance drops to 0%, a planning default for topsoil that is spread and left loose. Raise it if you plan to firm or roll the soil.' },
];

export default function DirtCalculatorPage() {
  return (
    <>
      <SchemaMarkup schemas={[webAppSchema('Dirt Calculator', URL, 'Calculate cubic yards, tons and truckloads of fill dirt or topsoil, with adjustable compaction and waste allowances.')]} />
      <Breadcrumb items={[{ label: 'Dirt Calculator' }]} />
      <Hero title="Dirt Calculator" intro="Measure the area or hole you need to fill and how deep the finished fill will be. The calculator shows how many cubic yards to order, the approximate weight in tons and how many truckloads that is. It includes extra volume for compaction, so you don’t come up short after the fill is packed down.">
        <DirtCalculator />
      </Hero>

      <Section>
        <H2>How to use the dirt calculator</H2>
        <Steps items={[
          'Pick the shape: a rectangle, a circle (for a round hole or planter) or an area you already know.',
          'Enter the measurements in feet, or switch to Metric. Depth is the finished depth after compacting.',
          'Choose the material. It sets the density and a starting compaction allowance: 25% for fill dirt and clay, 0% for topsoil in garden beds. These allowances are planning estimates, not engineering values, so replace them with your supplier’s or engineer’s figure if you have one.',
          'Check the waste allowance and the truck size your supplier uses.',
          'Read the result as the volume to order, not the volume of the hole.',
        ]} />

        <H2>How the dirt calculation works</H2>
        <P>The calculator finds the finished, in-place volume, adds the compaction and waste allowances to get the loose volume to order, and then converts that to weight.</P>
        <H3>The formula</H3>
        <Formula lines={[
          'Order volume (yd³) = Length (ft) × Width (ft) × Depth (ft) ÷ 27 × (1 + compaction) × (1 + waste)',
          'Tons = Order volume (yd³) × 27 × Density (lb/ft³) ÷ 2,000',
        ]} />
        <Figure src="/images/diagrams/diagram-dirt-loose-compacted.svg" alt="Diagram comparing a taller block of loose delivered dirt with a shorter block of the same dirt after compaction" width={780} height={440} />
        <P>The density defaults are published figures from Engineering ToolBox: loose dry dirt at 76 lb/ft³, loose moist dirt at 78 lb/ft³, dry clay at 100 lb/ft³ and wet clay at 110 lb/ft³. We found no published density for topsoil itself, so the topsoil option uses the loose moist dirt figure. Your supplier’s figure is always better if they have one.</P>
        <H3>Worked example: backfilling a low area</H3>
        <Example title="Low corner:" intro="A low corner of a yard, 30 ft by 20 ft, needs 1 ft of compacted fill dirt." steps={[
          'In-place volume: 30 × 20 × 1 = 600 ft³, or 600 ÷ 27 = 22.22 yd³',
          'Compaction allowance (25%, planning estimate): 22.22 × 1.25 = 27.78 yd³',
          'Waste allowance (10%): 27.78 × 1.10 = 30.56 yd³ to order',
          'Weight at 76 lb/ft³: 30.56 × 27 × 76 ÷ 2,000 = 31.35 tons',
          'Truckloads at 10 yd³ each: 30.56 ÷ 10 = 3.06, so plan for 4 loads',
        ]} />
        <Figure src="/images/diagrams/diagram-dirt-fill-area.svg" alt="Fill area with its length, width and finished compacted depth labeled for the in-place volume" width={840} height={535} />

        <H2>Why fill dirt needs extra volume</H2>
        <P>Soil changes volume as it moves. Dug from the ground it loosens and takes more space in a truck, and packed into a fill it shrinks again. Research for the Wisconsin DOT measured how much natural soils in Wisconsin expanded from the ground to a loose pile: 4 to 8% for clean sands, 16 to 23% for sands with gravel and 26 to 58% for clays. Between compacted fill and the original ground, most of the soils they tested differed by 15% or less.</P>
        <P>No published standard gives one compaction allowance for ordering fill, because the right figure depends on the soil, its moisture and how hard it is compacted. The 25% default on this page is a MaterialCalc planning estimate, not an engineering value. Your real figure may be lower, or much higher, especially for clay. If your supplier quotes a factor for their material, or your plans or a geotechnical engineer give a compaction requirement, enter that instead. For a building pad, <A href="/concrete-footing-calculator/">footing</A> backfill or any fill that must carry a load, the fill material and how it is compacted should come from your plans or engineer, not from this calculator.</P>

        <H2>Fill dirt, topsoil and clay</H2>
        <P>Fill dirt is subsoil with little organic material, used to raise grade, backfill trenches and build pads. It compacts well and stays put. Topsoil is the organic upper layer used for lawns and planting beds. It isn’t meant to be compacted, which is why its compaction allowance is 0%. Clay is heavy and holds water, so it weighs more per yard. If you are building under a <A href="/concrete-slab-calculator/">slab</A>, ask whether your project calls for structural fill and a compacted stone base. The <A href="/gravel-calculator/">gravel calculator</A> sizes the stone layer.</P>
      </Section>

      <Related keys={['gravel', 'slab', 'footing', 'asphalt', 'rebar', 'brick']} />

      <Section tone="white">
        <FAQ items={FAQ_ITEMS} heading="Dirt Calculator — Frequently Asked Questions" />
      </Section>
    </>
  );
}
