import type { Metadata } from 'next';
import BrickCalculator from '@/components/calculators/BrickCalculator';
import FAQ from '@/components/ui/FAQ';
import Breadcrumb from '@/components/layout/Breadcrumb';
import SchemaMarkup, { webAppSchema } from '@/components/seo/SchemaMarkup';
import { OG_IMAGE } from '@/lib/constants';
import { Hero, Section, H2, H3, P, A, Steps, Formula, Figure, Example, DataTable, Related } from '@/components/materials/PageParts';

const TITLE = 'Brick Calculator — How Many Bricks and How Much Mortar?';
const DESCRIPTION = 'Use MaterialCalc’s free brick calculator to count bricks and mortar for a wall. Supports modular, standard, Norman, utility and UK bricks, with openings.';
const URL = '/brick-calculator/';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { images: [OG_IMAGE], title: TITLE, description: DESCRIPTION, url: URL },
};

const FAQ_ITEMS = [
  { question: 'How many bricks are in a square foot?', answer: 'About 6.9 modular bricks per square foot with a 3/8 in joint by the formula, or 6.75 in BIA’s table. Standard 8 in bricks come to 6.55, and Norman bricks to about 4.5.' },
  { question: 'What is the standard brick size?', answer: 'In the U.S., the modular brick is the most common: 7 5/8 in long, 2 1/4 in high and 3 5/8 in deep. With a 3/8 in joint it lays out on a 4 × 2 2/3 × 8 in grid. The UK standard brick is 215 mm long, 102.5 mm deep and 65 mm high.' },
  { question: 'How many bricks are in a square meter?', answer: 'About 59 UK standard bricks per square meter with 10 mm joints. Builders often round this to 60.' },
  { question: 'How much mortar for 1,000 bricks?', answer: 'About 8.1 ft³ for modular bricks with 3/8 in joints, before waste. Add 15 to 25% for waste.' },
  { question: 'How many bricks does a bag of mortar lay?', answer: 'QUIKRETE rates its 80 lb Mason Mix at up to 37 standard bricks per bag. With the 20% mortar waste this calculator adds, plan on about 31 standard bricks per bag. Real coverage depends on the joint size and how much mortar is dropped.' },
  { question: 'Do I subtract windows and doors?', answer: 'Yes. Enter each opening and the calculator subtracts its area before counting bricks.' },
];

export default function BrickCalculatorPage() {
  return (
    <>
      <SchemaMarkup schemas={[webAppSchema('Brick Calculator', URL, 'Calculate the bricks to buy, mortar volume and 80 lb mortar bags for a single-wythe brick wall, with doors and windows deducted.')]} />
      <Breadcrumb items={[{ label: 'Brick Calculator' }]} />
      <Hero title="Brick Calculator" intro="Enter the length and height of the wall, choose your brick size and add any doors or windows. The calculator gives the number of bricks to buy, the volume of mortar and the number of 80 lb mortar bags.">
        <BrickCalculator />
      </Hero>

      <Section>
        <H2>How to use the brick calculator</H2>
        <Steps items={[
          'Measure the wall’s length and height. For a wall with several sections, add each section’s area and enter the total as a known area.',
          'Choose the brick size from the list, or enter a custom size. Sizes are the actual (specified) dimensions, not the nominal ones.',
          'Check the mortar joint. U.S. brickwork usually uses 3/8 in joints. The UK standard is 10 mm.',
          'Add each door, window or other opening with its width and height.',
          'Keep the waste allowances unless you have a reason to change them: 5% for brick and 20% for mortar.',
        ]} />

        <H2>How many bricks per square foot?</H2>
        <P>Each brick covers its own face plus half the mortar joint around it. Add one joint to the brick’s length and height, multiply, and divide that into one square foot.</P>
        <H3>The brick formula</H3>
        <Formula lines={['Bricks per ft² = 144 ÷ ((brick length + joint) × (brick height + joint))']} />
        <Figure src="/images/diagrams/diagram-brick-joint.svg" alt="Diagram of a brick face showing its length, height and the mortar joint added to each to find bricks per square foot" width={780} height={440} />
        <P>All dimensions are in inches. Multiply by the net wall area (wall area minus openings), then add the waste allowance and round up.</P>
        <H3>Brick sizes and bricks per square foot</H3>
        <DataTable head={['Brick', 'Actual size (L × H × D)', 'Joint', 'Bricks per ft² (formula)', 'BIA table value']} rows={[
          ['Modular', '7 5/8 × 2 1/4 × 3 5/8 in', '3/8 in', '6.86', '6.75'],
          ['Standard', '8 × 2 1/4 × 3 5/8 in', '3/8 in', '6.55', '6.55'],
          ['Norman', '11 5/8 × 2 1/4 × 3 5/8 in', '3/8 in', '4.57', '4.50'],
          ['Utility', '11 5/8 × 3 5/8 × 3 5/8 in', '3/8 in', '3.00', '3.00'],
          ['UK standard', '215 × 65 × 102.5 mm', '10 mm', '59.26 per m²', 'about 60 per m²'],
        ]} />
        <P>The Brick Industry Association (BIA) Technical Note 10 lists 6.75 modular bricks per square foot. Its table is built on nominal coursing, three courses to 8 in, while the formula uses the actual brick plus the joint. The difference is under 2%, which the 5% waste allowance covers. The UK figure follows from the 225 × 75 mm coordinating size for a 215 × 65 mm brick with 10 mm joints.</P>

        <H2>How much mortar do you need?</H2>
        <P>Mortar fills the bed joint under each brick and the head joint at its end. The volume per brick is:</P>
        <Formula lines={['Mortar per brick (in³) = (length + height + joint) × joint × depth']} />
        <P>For a modular brick with a 3/8 in joint that is 13.93 in³, or 8.1 ft³ per 1,000 bricks, which matches the BIA table. BIA suggests adding 15 to 25% to the net mortar quantity for waste. This calculator uses 20%.</P>
        <P>The bag count uses the only coverage figure the manufacturer publishes. QUIKRETE states that an 80 lb bag of its Mason Mix lays up to 37 standard bricks. QUIKRETE does not say what size a “standard brick” is or what joint it assumes, so this calculator takes it to mean the size the Brick Industry Association calls Standard, 8 × 2 1/4 × 3 5/8 in, with a 3/8 in joint. That brick needs 14.44 in³ of mortar. For any other size or joint, the calculator scales the bag count by the mortar each brick needs, then adds the same 20% mortar waste used for the mortar volume. Both results start from the same net brick count and the same 20% waste.</P>
        <P>The mortar volume and the bag count come from two different methods, so one can’t be converted into the other. The volume is the mortar that ends up in the joints. The bag count follows the manufacturer’s coverage, and QUIKRETE doesn’t publish how many cubic feet an 80 lb bag of Mason Mix makes. Because the manufacturer says “up to”, treat the bag count as a minimum.</P>

        <H2>Worked example: a 30 ft garden wall</H2>
        <Example title="Garden wall:" intro="A modular brick wall is 30 ft long and 8 ft high, with one 3 × 7 ft door and two 3 × 4 ft windows." steps={[
          'Gross area: 30 × 8 = 240 ft²',
          'Openings: 21 + 12 + 12 = 45 ft², so the net area is 195 ft²',
          'Bricks per ft²: 144 ÷ (8.0 × 2.625) = 6.86',
          'Net bricks: 195 × 6.857 = 1,337. With 5% waste: 1,404 bricks to buy',
          'Mortar volume: 1,337 × 13.93 in³ ÷ 1,728 = 10.78 ft³. With 20% waste: 12.94 ft³',
          'Mortar bags: 1,337 bricks × 1.20 waste × (13.93 ÷ 14.44, because a modular brick needs a little less mortar than a standard one) = 1,548 standard-brick equivalents. 1,548 ÷ 37 = 41.8, so 42 bags of 80 lb mix',
        ]} />

        <H2>Waste, openings and bond pattern</H2>
        <Figure src="/images/diagrams/diagram-brick-wall-openings.svg" alt="Brick wall outline with a door and window deducted from the gross wall area" width={780} height={450} />
        <P>BIA recommends adding at least 5% to the net brick quantity, and more when the job has many cuts. Deduct every opening wider than a single brick, but remember that soldier courses over windows and sills under them may need extra or special bricks. The calculator assumes running bond, the half-offset pattern used for most walls. Patterns with headers, such as Flemish or English bond, use more brick and need the correction factors in BIA Technical Note 10. This calculator covers one wythe only. A double-wythe wall needs twice the brick plus mortar for the joint between the wythes.</P>
        <P>A brick wall sits on a footing. The <A href="/concrete-footing-calculator/">concrete footing calculator</A> sizes the footing under a brick wall, and the <A href="/concrete-bags-calculator/">concrete bags calculator</A> turns the concrete for the footing into bags.</P>
      </Section>

      <Related keys={['footing', 'bags', 'rebar', 'gravel', 'dirt', 'asphalt']} />

      <Section tone="white">
        <FAQ items={FAQ_ITEMS} heading="Brick Calculator — Frequently Asked Questions" />
      </Section>
    </>
  );
}
