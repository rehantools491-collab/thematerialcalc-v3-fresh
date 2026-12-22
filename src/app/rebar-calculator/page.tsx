import type { Metadata } from 'next';
import RebarCalculator from '@/components/calculators/RebarCalculator';
import FAQ from '@/components/ui/FAQ';
import Breadcrumb from '@/components/layout/Breadcrumb';
import SchemaMarkup, { webAppSchema } from '@/components/seo/SchemaMarkup';
import { OG_IMAGE } from '@/lib/constants';
import { Hero, Section, H2, H3, P, A, Steps, Formula, Figure, Example, DataTable, Related } from '@/components/materials/PageParts';

const TITLE = 'Rebar Calculator — Bars, Length and Weight for a Slab';
const DESCRIPTION = 'Use MaterialCalc’s free rebar calculator to lay out a slab grid: bars each way, total length, 20 ft bars to buy and weight for #3 to #6 rebar.';
const URL = '/rebar-calculator/';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { images: [OG_IMAGE], title: TITLE, description: DESCRIPTION, url: URL },
};

const FAQ_ITEMS = [
  { question: 'How much rebar do I need for a 10 × 10 slab?', answer: 'With #4 bars at 12 in on center and 3 in edge clearance: 11 bars each way, each 9 ft 6 in long and 11.35 in apart. That is 209 ft of bar, or 139.6 lb in place. The 22 pieces come two from each 20 ft bar, so you buy 11 bars, which weigh 147.0 lb.' },
  { question: 'How much does rebar weigh per foot?', answer: '#3 weighs 0.376 lb/ft, #4 weighs 0.668 lb/ft, #5 weighs 1.043 lb/ft and #6 weighs 1.502 lb/ft.' },
  { question: 'What does “on center” mean?', answer: 'It is the distance from the center of one bar to the center of the next. Spacing on plans is almost always given on center.' },
  { question: 'How far from the edge should rebar stop?', answer: 'Use the clearance on your plans. The calculator starts at 3 in, the ACI 318 minimum cover for concrete cast against the ground. Other exposures have different minimums, so 3 in is a starting point, not a rule.' },
  { question: 'Does a concrete slab need rebar?', answer: 'It depends on the slab’s design, loads and local code. Some slabs use rebar, some use welded wire reinforcement and some use neither. Check your plans or ask your building department.' },
  { question: 'What size rebar is #4?', answer: 'A #4 bar is 1/2 in in diameter. U.S. bar numbers count eighths of an inch, so #5 is 5/8 in and #6 is 3/4 in.' },
];

export default function RebarCalculatorPage() {
  return (
    <>
      <SchemaMarkup schemas={[webAppSchema('Rebar Calculator', URL, 'Lay out a rebar grid for a rectangular slab: bars each way, cut lengths, stock bars to buy, cutting plan and weight for #3 to #6 bars.')]} />
      <Breadcrumb items={[{ label: 'Rebar Calculator' }]} />
      <Hero title="Rebar Calculator" intro="Enter your slab’s length and width, the bar size and the spacing from your plans. The calculator lays out the grid and tells you how many bars run each way, the total length of rebar, how many stock-length bars to buy and what they weigh.">
        <RebarCalculator />
      </Hero>

      <Section>
        <H2>How to use the rebar calculator</H2>
        <Steps items={[
          'Enter the slab length and width.',
          'Choose the bar size. U.S. bars are numbered in eighths of an inch: a #4 bar is 4/8, or 1/2 in, in diameter.',
          'Enter the spacing “on center”, the distance from the middle of one bar to the middle of the next. Use the spacing shown on your plans. The calculator never spaces bars farther apart than this. If the slab doesn’t divide evenly, it adds a bar and spaces all the bars a little closer.',
          'Set the edge clearance, the distance from the slab edge to the ends of the bars and to the outermost bars. Take it from your plans. The field starts at 3 in, a common figure for slab edges cast against soil, but it is not a fixed rule (see Edge clearance and concrete cover below).',
          'Choose the stock bar length your supplier sells. If a run is longer than one bar, enter the lap length from your plans.',
        ]} />

        <H2>How the rebar grid is calculated</H2>
        <H3>Bars in each direction</H3>
        <P>Bars running along the length are spread across the width, and bars running along the width are spread across the length.</P>
        <Formula lines={['Bars = (Slab dimension − 2 × edge clearance − bar diameter) ÷ spacing, rounded up, + 1']} />
        <Figure src="/images/diagrams/diagram-rebar-grid.svg" alt="Plan view of a concrete slab rebar grid showing bar spacing on center, edge clearance and bars running in both directions" width={860} height={500} />
        <P>The division is rounded up to a whole number. The first and last bars sit at the edge clearance from each side of the slab, and the bars between them are spaced evenly. Because the count is rounded up, the actual spacing is equal to or a little less than the spacing you entered, never more, and the result shows it. The bar diameter is in the formula because spacing is measured center to center, while clearance is measured to the surface of the bar. Each bar is as long as the other slab dimension minus the edge clearance at both ends.</P>
        <H3>Total length, stock bars and weight</H3>
        <P>Total length is the number of bars times their length in each direction, plus one lap length at each splice. A run longer than a stock bar is made of full stock bars plus one shorter final piece, overlapped by the lap length. To count stock bars, the calculator lists every piece from both directions together, groups pieces of the same length, and cuts the longest pieces first, fitting shorter pieces into the leftover length of bars already started. For example, a 10 × 10 ft slab needs twenty-two 9 ft 6 in pieces. Two come from each 20 ft bar, so you buy 11 bars. The calculator shows two weights: the steel placed in the slab, and the weight of the stock bars you buy, which includes the offcuts.</P>
        <H3>Rebar sizes and weights</H3>
        <DataTable head={['Bar', 'Diameter', 'Weight']} rows={[
          ['#3', '3/8 in (0.375 in)', '0.376 lb/ft (0.560 kg/m)'],
          ['#4', '1/2 in (0.500 in)', '0.668 lb/ft (0.994 kg/m)'],
          ['#5', '5/8 in (0.625 in)', '1.043 lb/ft (1.552 kg/m)'],
          ['#6', '3/4 in (0.750 in)', '1.502 lb/ft (2.235 kg/m)'],
        ]} />
        <P>These are the nominal values for ASTM A615 deformed bars, as listed in state DOT design manuals such as Caltrans’ bridge design details.</P>

        <H2>Worked example: a 20 × 20 ft slab</H2>
        <Example title="20 × 20 ft slab:" intro="Suppose your plans call for #4 bars at 18 in on center each way, with 3 in of edge clearance." steps={[
          'Distance between the outermost bar centers: 240 in − 2 × 3 in − 0.5 in = 233.5 in',
          'Bars each way: 233.5 ÷ 18 = 12.97, rounded up to 13 spaces, so 14 bars at 233.5 ÷ 13 = 17.96 in on center',
          'Bar length: 20 ft − 2 × 3 in = 19 ft 6 in',
          'Steel in place: 14 × 19.5 ft × 2 directions = 546 ft, and 546 × 0.668 = 364.7 lb',
          'Stock bars: only one 19 ft 6 in piece fits in a 20 ft bar, so buy 28 bars',
          'Weight of the bars you buy: 28 × 20 × 0.668 = 374.1 lb',
        ]} />
        <P>Once the steel is planned, use the <A href="/concrete-slab-calculator/">concrete slab calculator</A> for the concrete in the same slab.</P>

        <H2>Laps, cutting and waste</H2>
        <Figure src="/images/diagrams/diagram-rebar-lap-splice.svg" alt="A rebar run longer than one stock bar, made of a full stock bar and a shorter final piece overlapping by the lap length" width={780} height={380} />
        <P>When one run needs more than one stock bar, the bars overlap at the splice. That overlap, the lap length, is set by the design and the code, so this calculator asks you to enter it rather than guessing. It leaves the lap at 0 until you do, and it warns you when a run is longer than a stock bar. Each splice adds one lap length to the run. Add a waste allowance if you expect cutting errors or want spare bars. It is applied to the number of stock bars.</P>
        <P>The cutting plan is an estimate. Cutting the longest pieces first is a standard, predictable method, but with some mixes of lengths it can use one more stock bar than the mathematical minimum. It never uses fewer.</P>

        <H2>Edge clearance and concrete cover</H2>
        <P>Concrete cover is the concrete between the reinforcement and the nearest face of the slab. A slab has cover at its bottom, top and edges. ACI 318-19, Table 20.5.1.3.1, requires 3 in of cover for concrete cast against and permanently in contact with the ground. Other exposures have different minimums, and your plans or engineer will give the right figure for your slab.</P>
        <P>Bottom cover sets how high the bars sit, which is the job of chairs or other supports. It doesn’t change how many bars you need, so the calculator doesn’t ask for it. Edge clearance is the horizontal distance from the slab edge to the bar ends and the outermost bars. It changes bar lengths and counts, so the calculator does ask for it.</P>
        <P>The field starts at 3 in, which matches that ACI figure for an edge cast against soil. Other edges may need a different value, so use the figure on your plans. Requirements for your project come from your plans and local building code. For footings, the <A href="/concrete-footing-calculator/">concrete footing calculator</A> gives the concrete volume.</P>
      </Section>

      <Related keys={['slab', 'footing', 'gravel', 'bags', 'brick', 'dirt']} />

      <Section tone="white">
        <FAQ items={FAQ_ITEMS} heading="Rebar Calculator — Frequently Asked Questions" />
      </Section>
    </>
  );
}
