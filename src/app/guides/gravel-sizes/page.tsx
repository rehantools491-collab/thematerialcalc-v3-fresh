import type { Metadata } from 'next';
import Link from 'next/link';
import FAQ from '@/components/ui/FAQ';
import Breadcrumb from '@/components/layout/Breadcrumb';
import SchemaMarkup from '@/components/seo/SchemaMarkup';
import { getGuide, guidePath, GUIDES_PATH } from '@/lib/guides';
import {
  guideArticleSchema, guideMetadata, GuideHeader, QuickAnswer, Table, Source, Example,
  SourcesList, GuideFooterNav, p, h2, h3, a, ul, ext,
} from '@/components/guides/GuideParts';

const GUIDE = getGuide('gravel-sizes');

// Sources (opened and checked for this guide, January 2027)
const SRC = {
  odot: 'https://spinternet.dot.state.oh.us/Divisions/ConstructionMgt/OnlineDocs/Specifications/2005CMS/700/703.htm',
  cdot: 'https://codot.gov/business/designsupport/cdot-construction-specifications/2021-construction-specifications/recently-issued-special-provisions/2021-11-02/rev-sec-703-aggregates',
  homeDepot: 'https://www.homedepot.com/c/ab/decorative-stones:-types-of-landscaping-rocks/9ba683603be9fa5395fab909779a2ea',
  icpi: 'https://www.icpi.org/s/Free_Guide-Building-Your-Interlocking-Concrete-Pavement-to-Last-a-Lifetime.pdf',
  cmha: 'https://www.cmha.org/news-and-insights/proper-concrete-paver-base-and-depth-what-to-know-and-why-it-matters/',
  montgomery: 'https://montgomerycountymd.gov/DEP/Resources/Files/rainscapes/perm-paving/permeable-pavment-detail-drawings.pdf',
  louisiana: 'https://wwwcfprd.doa.louisiana.gov/osp/lapac/agency/pdf/8616800-02.pdf',
};

export const metadata: Metadata = guideMetadata(GUIDE);

const FAQ_ITEMS = [
  {
    question: 'What size is #57 gravel?',
    answer:
      'Under the AASHTO M 43 size system that state transportation departments use, #57 stone is graded from 1 inch down to the No. 4 sieve (about 3/16 inch, 4.75 mm). It is a mixed size, so a load contains stones across that whole range rather than one uniform size.',
  },
  {
    question: 'What is the difference between #57 and #8 stone?',
    answer:
      'Size. #57 runs from 1 inch down to the No. 4 sieve, while #8 runs from 3/8 inch down to the No. 8 sieve (2.36 mm). #8 is a small, pea-sized stone often used as a bedding or leveling layer; #57 is the larger, all-purpose size used for drainage, bases and surfaces.',
  },
  {
    question: 'Which gravel size is best for a driveway?',
    answer:
      'Most gravel driveways use a compacted base of dense-graded crushed stone (often sold as crusher run or road base) with a top layer of angular stone such as #57. Angular crushed stone locks together better than round gravel. Base depth depends on the soil and the traffic, so follow your plans or your supplier, and use our gravel calculator for the quantity.',
  },
  {
    question: 'Is pea gravel a numbered size?',
    answer:
      'No. Pea gravel is a trade name, not an AASHTO or ASTM size number. It usually means small, rounded stone about 3/8 inch across, but the exact size varies by supplier, so check the product listing before you order.',
  },
  {
    question: 'What does the No. 4 or No. 8 in a gravel size mean?',
    answer:
      'It refers to a sieve, not a stone. A No. 4 sieve has openings of 4.75 mm (about 3/16 inch) and a No. 8 sieve has openings of 2.36 mm. A size such as "3/4 inch to No. 4" means the stones pass the 3/4-inch screen and most are caught on the No. 4 sieve.',
  },
  {
    question: 'Does a bigger stone number mean bigger gravel?',
    answer:
      'No, it is roughly the opposite. In the AASHTO M 43 system, #1 and #2 are the largest sizes (up to 3½ and 2½ inches) and #8, #89 and #9 are the smallest. Two-digit numbers such as 57 or 67 combine two single sizes into one wider range.',
  },
  {
    question: 'How deep should decorative gravel be?',
    answer:
      'Home Depot suggests about 2 inches for stone 1/2 inch or smaller and about 3 inches for stone 3/4 inch to 1 inch, so the ground is fully covered. For a walking path or a base under pavers, use the depth your plans or supplier recommend.',
  },
  {
    question: 'Does the gravel size change how much I need to order?',
    answer:
      'The volume (cubic yards) depends only on the area and depth. The weight per cubic yard can change a little with the stone type and whether it is compacted. Our Gravel Calculator uses 105 lb per cubic foot for loose gravel and 140 lb for compacted crushed-stone base; use your supplier’s figure if they give one.',
  },
];

export default function GravelSizesPage() {
  return (
    <>
      <SchemaMarkup schemas={[guideArticleSchema(GUIDE)]} />
      <Breadcrumb items={[{ label: 'Guides', href: GUIDES_PATH }, { label: 'Gravel Sizes Chart' }]} />

      <article className="bg-white pb-12">
        <GuideHeader guide={GUIDE}>
          <QuickAnswer>
            <p>
              Crushed stone and gravel are sold by <strong>size number</strong>. The most common are{' '}
              <strong>#57 (1 in down to about 3/16 in)</strong>, <strong>#67 (3/4 in to 3/16 in)</strong>,{' '}
              <strong>#8 (3/8 in to about 3/32 in)</strong> and <strong>#3 (2 in to 1 in)</strong>. These
              ranges come from the AASHTO M 43 size table used by U.S. highway departments. Lower numbers are
              bigger stones. Names such as pea gravel, river rock and crusher run are trade names whose size
              varies by supplier.
            </p>
          </QuickAnswer>
          <p className={p}>
            This gravel size chart lists each standard size in inches and millimetres, what it is usually used
            for and how to read the sieve numbers. Once you know the size you want, the{' '}
            <Link href="/gravel-calculator/" className={a}>gravel calculator</Link> tells you how many cubic
            yards, tons or bags to order.
          </p>
        </GuideHeader>

        <div className="max-w-content mx-auto px-6">
          <h2 className={h2}>How Gravel Sizes Are Numbered</h2>
          <p className={p}>
            In the United States, the numbers on crushed stone come from a standard size table published as
            AASHTO M 43 (the same sizes appear in ASTM D448). State departments of transportation reproduce it
            in their specifications; the Ohio and Colorado DOT tables are linked in the sources below. Each
            number describes a <strong>range</strong> of particle sizes measured with sieves, not one exact
            stone size.
          </p>
          <ul className={ul}>
            <li><strong>Lower number, bigger stone.</strong> #1 is the largest common size and #9 and #10 are the smallest.</li>
            <li><strong>Two-digit numbers are blends.</strong> #57 covers the range of #5 and #7 together; #67 covers #6 and #7.</li>
            <li><strong>Each size allows a little overlap.</strong> The specification sets what percentage of the stone must pass each sieve, so a few pieces can be slightly larger or smaller than the headline range.</li>
          </ul>
          <p className={p}>
            Small sizes are described with sieve numbers. A <strong>No. 4</strong> sieve has openings of 4.75 mm
            (about 3/16 inch), a <strong>No. 8</strong> sieve 2.36 mm (about 3/32 inch) and a{' '}
            <strong>No. 16</strong> sieve 1.18 mm. So &quot;1 inch to No. 4&quot; means the stones range from 1
            inch down to about 3/16 inch.
          </p>

          <h2 className={h2}>Gravel Sizes Chart</h2>
          <p className={p}>
            The table below gives the nominal size range for each standard coarse aggregate size. Millimetre
            values are the standard sieve openings.
          </p>
          <Table
            caption="Standard gravel and crushed stone sizes with dimensions"
            head={['Size no.', 'Nominal size (inches)', 'Nominal size (mm)', 'Relative size']}
            rows={[
              ['#1', '3½ in to 1½ in', '90 to 37.5 mm', 'Very large'],
              ['#2', '2½ in to 1½ in', '63 to 37.5 mm', 'Very large'],
              ['#3', '2 in to 1 in', '50 to 25 mm', 'Large'],
              ['#4', '1½ in to ¾ in', '37.5 to 19 mm', 'Large'],
              ['#5', '1 in to ½ in', '25 to 12.5 mm', 'Medium'],
              ['#57', '1 in to No. 4 (≈3/16 in)', '25 to 4.75 mm', 'Medium, mixed'],
              ['#6', '¾ in to ⅜ in', '19 to 9.5 mm', 'Medium'],
              ['#67', '¾ in to No. 4', '19 to 4.75 mm', 'Medium, mixed'],
              ['#7', '½ in to No. 4', '12.5 to 4.75 mm', 'Small'],
              ['#8', '⅜ in to No. 8 (≈3/32 in)', '9.5 to 2.36 mm', 'Small'],
              ['#89', '⅜ in to No. 16', '9.5 to 1.18 mm', 'Small, mixed'],
              ['#9', 'No. 4 to No. 16', '4.75 to 1.18 mm', 'Very small'],
              ['#10', 'No. 4 to dust (screenings)', '4.75 mm to fines', 'Fine'],
            ]}
          />
          <Source>
            Sources: <a href={SRC.odot} className="underline" {...ext}>Ohio DOT Construction and Material Specifications, Table 703.01-1 (AASHTO M 43)</a>;{' '}
            <a href={SRC.cdot} className="underline" {...ext}>Colorado DOT Section 703</a>. Local suppliers and state DOTs may use their own
            variations, so confirm the grading with your supplier.
          </Source>

          <h2 className={h2}>Common Gravel Types and Their Uses</h2>
          <p className={p}>
            Which size suits a job depends on whether it needs to drain, pack down, look good or be comfortable
            to walk on. The notes below describe how the common sizes are typically used; your plans, local code
            or supplier have the final say.
          </p>

          <h3 className={h3}>#57 stone</h3>
          <p className={p}>
            The most widely stocked crushed stone size. Because it runs from 1 inch down to the No. 4 sieve, it
            has enough range to settle firmly while leaving open spaces for water. It is a common coarse
            aggregate in concrete (aggregate producers list washed #57 as meeting ASTM C33, the concrete
            aggregate specification), and it is used for drainage, behind retaining walls and as a driveway
            surface. In permeable paver designs, such as the ICPI detail used by Montgomery County, Maryland,
            a layer of #57 stone forms the open-graded base.
          </p>

          <h3 className={h3}>#67 stone</h3>
          <p className={p}>
            Slightly smaller than #57, with a top size of 3/4 inch. It is another standard concrete coarse
            aggregate and works where a finer, smoother-looking surface is wanted.
          </p>

          <h3 className={h3}>#8 and #89 stone</h3>
          <p className={p}>
            Small stones about pea-size or less. In the same permeable paver detail, #8 stone is the 2-inch
            bedding layer directly under the pavers. #8 is also used as a small coarse aggregate in some concrete mixes,
            for pipe bedding and for paths where smaller stone is more comfortable underfoot.
          </p>

          <h3 className={h3}>#3, #4 and #2 stone</h3>
          <p className={p}>
            Large stones used where water must move freely and loads must spread out: the lower layers of a
            driveway on soft ground, drainage trenches and subbases. In the permeable paver detail above, the
            subbase under the #57 layer is No. 2 stone, with No. 3 or No. 4 listed as acceptable alternatives.
          </p>

          <h3 className={h3}>#10 (screenings or stone dust)</h3>
          <p className={p}>
            Fine material from No. 4 down to dust. It packs tightly, so it is used for leveling and filling gaps
            rather than drainage.
          </p>

          <h3 className={h3}>Trade names: pea gravel, river rock and crusher run</h3>
          <Table
            head={['Name', 'What it usually means', 'Check before buying']}
            rows={[
              ['Pea gravel', 'Small, rounded natural stone, often about ⅜ in', 'Exact size range and color from the supplier'],
              ['River rock', 'Smooth, rounded stone in larger sizes, mostly decorative', 'Size range; round stone does not lock together'],
              ['Crusher run / road base / dense-graded aggregate', 'Crushed stone mixed with fines that compacts into a firm base', 'Top size and local spec name (they vary by region)'],
              ['Washed stone', 'Numbered stone with the fines rinsed off, so it drains better', 'Which size number it is'],
            ]}
          />
          <p className={p}>
            These names are not part of the AASHTO size table, so two suppliers can mean different things by
            the same word. Ask for the size range or the state specification number.
          </p>

          <h2 className={h2}>Which Gravel Size for Which Project?</h2>
          <Table
            caption="Typical gravel sizes by project"
            head={['Project', 'Sizes often used', 'Why']}
            rows={[
              ['Driveway surface', '#57 or similar angular crushed stone', 'Angular pieces interlock under tires and drain'],
              ['Driveway or slab base', 'Dense-graded base (crusher run), compacted', 'Fines fill the gaps so it packs hard'],
              ['French drain or drainage trench', 'Washed #57, or larger #3/#4', 'Open spaces let water move through'],
              ['Under pavers (standard)', 'Compacted dense-graded base', 'A firm, level support layer'],
              ['Under permeable pavers', '#8 bedding, #57 base, #2 subbase', 'Open-graded layers store and pass water (ICPI detail)'],
              ['Walkway or garden path', '#8, #89 or pea gravel', 'Small stone is comfortable to walk on'],
              ['Decorative beds', 'Pea gravel, river rock', 'Appearance; little load'],
              ['Concrete mix', '#57 or #67 (with sand)', 'Standard coarse aggregate sizes'],
            ]}
          />
          <Source>
            Based on the ICPI permeable pavement detail published by{' '}
            <a href={SRC.montgomery} className="underline" {...ext}>Montgomery County, MD</a> and the{' '}
            <a href={SRC.icpi} className="underline" {...ext}>ICPI homeowner guide</a>. Site conditions vary; follow your plans.
          </Source>

          <h2 className={h2}>Angular vs. Round Gravel</h2>
          <p className={p}>
            Size is only half of the choice. <strong>Crushed stone</strong> has sharp, broken faces that lock
            together when compacted, which is why bases and driveway surfaces use it.{' '}
            <strong>Natural gravel</strong>, such as pea gravel and river rock, has been rounded by water. It
            looks softer and feels better underfoot but rolls and shifts under load, so it is better for beds and
            light foot traffic than for parking areas.
          </p>

          <h2 className={h2}>How Deep Should Each Size Go?</h2>
          <p className={p}>
            The depth you need depends on the job more than the stone, but stone size does set a minimum for
            decorative cover. Home Depot&apos;s guide suggests:
          </p>
          <Table
            head={['Stone size', 'Suggested decorative depth']}
            rows={[
              ['½ in or smaller', 'About 2 in'],
              ['¾ in to 1 in', 'About 3 in'],
            ]}
          />
          <Source>Source: <a href={SRC.homeDepot} className="underline" {...ext}>Home Depot, Decorative Stones guide</a>.</Source>
          <p className={p}>
            For structural layers, the Interlocking Concrete Pavement Institute recommends a compacted base of at
            least 4 inches under patios and walkways, and the Concrete Masonry and Hardscapes Association lists
            6 inches for residential driveways. Poor soil or drainage can call for more. Our guide{' '}
            <Link href={guidePath('how-much-gravel-do-i-need')} className={a}>how much gravel do I need</Link>{' '}
            has a full depth table and worked examples.
          </p>

          <h2 className={h2}>From Size to Order Quantity</h2>
          <p className={p}>
            Once you have picked a size, the amount you order depends on area and depth. Volume does not change
            with stone size, but weight per yard can, so suppliers quote both.
          </p>
          <Example title="Example: #57 stone for a 10 × 40 ft driveway, 4 in deep">
            <p>Volume: 10 × 40 × (4 ÷ 12) = 133.3 cu ft = 4.94 cu yd.</p>
            <p>With 10% extra for waste: 5.43 cu yd.</p>
            <p>Weight at 105 lb/cu ft (loose gravel, as in our calculator): about 7.7 tons.</p>
          </Example>
          <p className={p}>
            The <Link href="/gravel-calculator/" className={a}>gravel calculator</Link> does this for any shape
            and lets you enter your supplier&apos;s weight. If you are preparing a base for concrete, size the
            concrete next with the <Link href="/concrete-slab-calculator/" className={a}>slab calculator</Link>,
            and if the area needs fill first, the <Link href="/dirt-calculator/" className={a}>dirt calculator</Link>{' '}
            covers that layer.
          </p>

          <h2 className={h2}>Tips for Buying the Right Size</h2>
          <ul className={ul}>
            <li><strong>Ask for the number, not just the name.</strong> &quot;Driveway gravel&quot; can be several sizes; &quot;#57 washed limestone&quot; is specific.</li>
            <li><strong>Look at a sample.</strong> Colors and shapes vary by quarry even within one size number.</li>
            <li><strong>Check whether it is washed.</strong> Washed stone drains better; unwashed stone with fines compacts better.</li>
            <li><strong>Get the tons-per-yard figure.</strong> Suppliers weigh their own material, and it keeps your order accurate.</li>
            <li><strong>Layer sizes for driveways.</strong> Larger or dense-graded stone below, smaller angular stone on top.</li>
          </ul>
          <p className={p}>
            Working with concrete as well? Our guides on{' '}
            <Link href={guidePath('concrete-vs-cement')} className={a}>concrete vs. cement</Link> and{' '}
            <Link href={guidePath('how-many-bags-of-concrete-in-a-yard')} className={a}>bags of concrete per yard</Link>{' '}
            cover the next steps, or head back to the <Link href="/" className={a}>MaterialCalc homepage</Link> for
            every calculator.
          </p>
        </div>

        <section className="max-w-content mx-auto px-6 mt-10">
          <FAQ items={FAQ_ITEMS} heading="Gravel Sizes — FAQs" />
        </section>

        <SourcesList
          items={[
            { label: 'Ohio DOT — Construction and Material Specifications, Section 703, Table 703.01-1 (AASHTO M 43 sizes)', href: SRC.odot },
            { label: 'Colorado DOT — Revision of Section 703, Aggregates (AASHTO M 43 sizes)', href: SRC.cdot },
            { label: 'State of Louisiana — #57 limestone gradation specification', href: SRC.louisiana },
            { label: 'Montgomery County, MD — Permeable pavement details (ICPI drawings)', href: SRC.montgomery },
            { label: 'ICPI — Building Your Interlocking Concrete Pavement to Last a Lifetime', href: SRC.icpi },
            { label: 'Concrete Masonry and Hardscapes Association — Proper concrete paver base and depth', href: SRC.cmha },
            { label: 'Home Depot — Decorative Stones: Types of Landscaping Rocks', href: SRC.homeDepot },
          ]}
        />

        <GuideFooterNav guide={GUIDE} related={['how-much-gravel-do-i-need', 'concrete-vs-cement', 'how-many-bags-of-concrete-in-a-yard']} />
      </article>
    </>
  );
}
