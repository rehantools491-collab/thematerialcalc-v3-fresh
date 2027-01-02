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

const GUIDE = getGuide('concrete-vs-cement');

// Sources (opened and checked for this guide, January 2027)
const SRC = {
  nrmca: 'https://www.nrmca.org/about-concrete/',
  pca: 'https://www.cement.org/learn/concrete-technology',
  pcaCement: 'https://cement.org/cement-concrete/paving/buildings-structures/concrete-homes/building-systems-for-every-need/tilt-up-concrete',
  fhwaAgg: 'https://www.fhwa.dot.gov/publications/research/infrastructure/pavements/97148/072.cfm',
  fhwaTypes: 'https://www.fhwa.dot.gov/publications/research/infrastructure/pavements/pccp/05038/004.cfm',
  rmrc: 'https://www.rmrc.wisc.edu/?p=142',
  quikreteCement: 'https://www.Quikrete.com/PDFs/DATA_SHEET-PortlandCement.pdf',
  quikreteConcrete: 'https://www.quikrete.com/PDFs/DATA_SHEET-Concrete%20Mix%201101.pdf',
  quikreteMortar: 'https://www.quikrete.com/ProductLines/MortarMix.asp',
};

export const metadata: Metadata = guideMetadata(GUIDE);

const FAQ_ITEMS = [
  {
    question: 'What is the difference between concrete and cement?',
    answer:
      'Cement is a fine powder that acts as the binder. Concrete is the finished building material made by mixing cement with water, sand and gravel or crushed stone. Cement is an ingredient of concrete, typically only about 10 to 15 percent of the mix by volume.',
  },
  {
    question: 'Is cement stronger than concrete?',
    answer:
      'They are not really comparable, because cement is not used on its own as a structural material. Cement paste binds the aggregates, and the aggregates give concrete its bulk. NRMCA notes that a mix with too much paste is more likely to crack and is uneconomical.',
  },
  {
    question: 'Can I use cement instead of concrete?',
    answer:
      'Not by itself. A bag of portland cement must be mixed with sand, gravel and water to make concrete (Quikrete suggests 1 part cement, 2 parts sand and 3 parts gravel by volume for a basic mix), or with sand and lime to make mortar. For small jobs, a pre-mixed concrete bag is simpler.',
  },
  {
    question: 'Why do people say “cement sidewalk” or “cement truck”?',
    answer:
      'It is everyday shorthand. The sidewalk and the contents of the mixer truck are concrete; cement is one of the ingredients inside them.',
  },
  {
    question: 'What is the difference between concrete and mortar?',
    answer:
      'Both use cement, but mortar has no coarse aggregate. Mortar is cement (often with lime) and fine sand, used to bond bricks, blocks and stone. Concrete includes gravel or crushed stone and is used for slabs, footings and other structural pours.',
  },
  {
    question: 'How much cement is in a yard of concrete?',
    answer:
      'It varies with the mix design. Quikrete says five to six 94 lb bags of its portland cement are typically used with sand and gravel to make one cubic yard of concrete.',
  },
  {
    question: 'Is a bag of concrete mix the same as a bag of cement?',
    answer:
      'No. A bag of concrete mix already contains cement, sand and gravel, so you only add water. A bag of portland cement is the binder alone. Check the label: concrete mix lists a yield in cubic feet, while cement is usually sold in 94 lb bags for mixing your own.',
  },
  {
    question: 'Does concrete dry or cure?',
    answer:
      'It cures. Concrete hardens because cement reacts chemically with water (hydration), not because it dries. Keeping new concrete moist for the first several days helps it reach its designed strength.',
  },
];

export default function ConcreteVsCementPage() {
  return (
    <>
      <SchemaMarkup schemas={[guideArticleSchema(GUIDE)]} />
      <Breadcrumb items={[{ label: 'Guides', href: GUIDES_PATH }, { label: 'Concrete vs. Cement' }]} />

      <article className="bg-white pb-12">
        <GuideHeader guide={GUIDE}>
          <QuickAnswer>
            <p>
              <strong>Cement is an ingredient; concrete is the finished material.</strong> Cement is a fine gray
              powder that reacts with water and acts as the glue. Concrete is made by mixing cement with water,
              sand and gravel or crushed stone. By volume, a typical concrete mix is only about{' '}
              <strong>10–15% cement</strong>, with <strong>60–75% aggregates</strong> and 15–20% water, according
              to the National Ready Mixed Concrete Association. So a &quot;cement driveway&quot; is really a
              concrete driveway.
            </p>
          </QuickAnswer>
          <p className={p}>
            This guide explains what each material is, compares them side by side, covers where mortar fits in,
            and tells you which bag to pick up for your project.
          </p>
        </GuideHeader>

        <div className="max-w-content mx-auto px-6">
          <h2 className={h2}>Concrete vs. Cement at a Glance</h2>
          <Table
            caption="Comparison of cement and concrete"
            head={['', 'Cement', 'Concrete']}
            rows={[
              ['What it is', 'A fine powder binder (most commonly portland cement)', 'A composite building material'],
              ['Ingredients', 'Made from materials containing lime, silica, alumina and iron, heated and ground', 'Cement + water + sand + gravel or crushed stone (plus air and admixtures in many mixes)'],
              ['Role', 'Reacts with water to form paste that binds particles together', 'The hardened, load-bearing product'],
              ['Used alone?', 'No; it is mixed into concrete, mortar, grout or stucco', 'Yes; poured into forms for slabs, footings, walls and paving'],
              ['Typical share of concrete', 'About 10–15% by volume', '100%'],
              ['Common bag', '94 lb bag of portland cement', '40–80 lb bags of pre-mixed concrete'],
            ]}
          />
          <Source>
            Sources: <a href={SRC.nrmca} className="underline" {...ext}>NRMCA, About Concrete</a>;{' '}
            <a href={SRC.rmrc} className="underline" {...ext}>Recycled Materials Resource Center</a>;{' '}
            <a href={SRC.quikreteCement} className="underline" {...ext}>Quikrete Portland Cement data sheet</a>.
          </Source>

          <h2 className={h2}>What Is Cement?</h2>
          <p className={p}>
            Cement is a <strong>hydraulic binder</strong>: it sets and hardens by reacting with water. The most
            common type is portland cement, made by crushing, milling and blending raw materials that contain lime,
            iron, silica and alumina, then processing them into a very fine powder. Most portland cement particles
            are smaller than 0.045 mm.
          </p>
          <p className={p}>
            The Portland Cement Association (now the American Cement Association) describes cement as the key
            ingredient that, when mixed with water, acts as the glue binding the fine and coarse aggregates into
            concrete. On its own, a bag of cement is not a building material; it needs sand (for mortar) or sand
            and gravel (for concrete).
          </p>
          <h3 className={h3}>Types of portland cement</h3>
          <p className={p}>
            ASTM C150 defines several types of portland cement for different conditions, from Type I for general
            use to Type III for high early strength. The Federal Highway Administration&apos;s curing guide notes
            that Type IV is normally used only in mass concrete and Type V is specified where sulfate levels are
            high. Blended cements that include fly ash or slag are also common. For home
            projects, bagged mixes already contain a suitable cement.
          </p>

          <h2 className={h2}>What Is Concrete?</h2>
          <p className={p}>
            Concrete is a mixture of <strong>paste and aggregates</strong>. The paste, cement and water, coats the
            sand and gravel and binds them into a rock-like mass. This happens through a chemical reaction called{' '}
            <strong>hydration</strong>, which is why concrete keeps gaining strength for weeks while it stays
            moist.
          </p>
          <Table
            caption="Typical concrete mix by volume"
            head={['Ingredient', 'Share of the mix by volume', 'Job']}
            rows={[
              ['Aggregates (sand and gravel or crushed stone)', '60–75%', 'Fill most of the volume; bound together by the paste'],
              ['Water', '15–20%', 'Reacts with the cement and makes the mix workable'],
              ['Cement', '10–15%', 'Binder'],
              ['Entrained air (in many mixes)', 'About 5–8%', 'Tiny air bubbles added on purpose'],
            ]}
          />
          <Source>
            Sources: <a href={SRC.nrmca} className="underline" {...ext}>NRMCA</a>;{' '}
            <a href={SRC.fhwaAgg} className="underline" {...ext}>FHWA</a> (aggregates about 60–75% of the mix by volume, 80–85% by mass).
          </Source>
          <p className={p}>
            The proportions matter. NRMCA explains that a mix without enough paste to fill the gaps between the
            aggregates is hard to place and leaves rough, porous concrete, while a mix with too much paste is more
            likely to crack and costs more. The strength of the paste depends largely on the water-cement ratio:
            less water (while staying workable) gives stronger concrete.
          </p>

          <h2 className={h2}>Cement, Concrete, Mortar and Grout</h2>
          <p className={p}>
            Cement goes into several different products. The difference is mostly what it is mixed with.
          </p>
          <Table
            caption="Products made with cement"
            head={['Product', 'Made of', 'Used for']}
            rows={[
              ['Concrete', 'Cement, water, sand, gravel or crushed stone', 'Slabs, footings, walls, driveways, posts'],
              ['Mortar', 'Cement (often with lime) and fine sand', 'Bonding bricks, blocks and stone'],
              ['Grout', 'Cement and sand (fine grout) or cement, sand and small stone (coarse grout)', 'Filling and reinforcing masonry walls'],
              ['Stucco', 'Cement, lime and plaster sand', 'Exterior wall coatings'],
            ]}
          />
          <p className={p}>
            For example, Quikrete&apos;s Mortar Mix is a blend of masonry cement and graded sand made to ASTM
            C270 Type N, for brick, block and stone. It has no gravel, so it is not meant for slabs.
          </p>

          <h2 className={h2}>Mixing Your Own Concrete from Cement</h2>
          <p className={p}>
            If you buy bags of portland cement, sand and gravel separately, Quikrete&apos;s Portland Cement data
            sheet gives a typical concrete mix of <strong>1 part cement, 2 parts sand and 3 parts gravel</strong>{' '}
            by volume, and says five to six 94 lb bags of cement are typically used per cubic yard of concrete.
          </p>
          <Example title="Example: what is in one cubic yard?">
            <p>Using Quikrete&apos;s typical range, one cubic yard of site-mixed concrete uses about 5–6 bags (470–564 lb) of portland cement, with the rest made up of sand, gravel and water.</p>
            <p>The same cubic yard from pre-mixed bags is 45 bags of 80 lb concrete mix, because each 80 lb bag yields about 0.60 cu ft.</p>
          </Example>
          <p className={p}>
            For most small projects, pre-mixed concrete is easier and more consistent: Quikrete&apos;s standard
            Concrete Mix reaches a typical 4,000 psi at 28 days with only water added. Our{' '}
            <Link href={guidePath('how-many-bags-of-concrete-in-a-yard')} className={a}>bags of concrete per yard
            guide</Link> has full tables for every bag size.
          </p>

          <h2 className={h2}>Which One Do You Need?</h2>
          <ul className={ul}>
            <li><strong>Pouring a slab, pad, footing or setting posts:</strong> concrete (pre-mixed bags or ready-mix). Size it with the <Link href="/concrete-slab-calculator/" className={a}>slab calculator</Link> and the <Link href="/concrete-bags-calculator/" className={a}>calculator for concrete bags</Link>.</li>
            <li><strong>Laying bricks, blocks or stone:</strong> mortar, not concrete.</li>
            <li><strong>Mixing your own concrete or mortar from scratch:</strong> portland cement plus the right sand and gravel.</li>
            <li><strong>Filling thin cracks or patching:</strong> a repair product made for that job; ordinary concrete mix is designed for pours about 2 inches thick or more, per Quikrete.</li>
          </ul>

          <h2 className={h2}>Cost and Quantity</h2>
          <p className={p}>
            Because cement is only part of the mix, you cannot price a concrete job from the cement alone. Start
            with the volume: measure the area and thickness and get cubic yards from the{' '}
            <Link href="/concrete-slab-calculator/" className={a}>concrete slab calculator</Link>, then estimate
            the project with the{' '}
            <Link href="/concrete-cost-calculator/" className={a}>concrete cost calculator</Link>. If you are
            preparing a gravel base first, see{' '}
            <Link href={guidePath('how-much-gravel-do-i-need')} className={a}>how much gravel you need</Link>.
          </p>

          <h2 className={h2}>Concrete Hardens by Curing, Not Drying</h2>
          <p className={p}>
            One more difference that follows from the chemistry: the cement in concrete needs water to keep
            reacting. Letting new concrete dry out early leaves it weaker. Read{' '}
            <Link href={guidePath('how-long-does-concrete-take-to-cure')} className={a}>how long concrete takes
            to cure</Link> for timings and methods, or browse every tool on the{' '}
            <Link href="/" className={a}>MaterialCalc homepage</Link>.
          </p>
        </div>

        <section className="max-w-content mx-auto px-6 mt-10">
          <FAQ items={FAQ_ITEMS} heading="Concrete vs. Cement — FAQs" />
        </section>

        <SourcesList
          items={[
            { label: 'NRMCA — About Concrete', href: SRC.nrmca },
            { label: 'Portland Cement Association (American Cement Association) — Concrete technology', href: SRC.pca },
            { label: 'Portland Cement Association — Cement and Concrete', href: SRC.pcaCement },
            { label: 'FHWA — Portland Cement Concrete pavement materials (aggregate proportions)', href: SRC.fhwaAgg },
            { label: 'FHWA — Guide for Curing of Portland Cement Concrete Pavements (cement types)', href: SRC.fhwaTypes },
            { label: 'Recycled Materials Resource Center — Portland Cement Concrete Pavement', href: SRC.rmrc },
            { label: 'Quikrete — Portland Cement data sheet', href: SRC.quikreteCement },
            { label: 'Quikrete — Concrete Mix (No. 1101) data sheet', href: SRC.quikreteConcrete },
            { label: 'Quikrete — Mortar Mix (No. 1102)', href: SRC.quikreteMortar },
          ]}
        />

        <GuideFooterNav guide={GUIDE} related={['how-long-does-concrete-take-to-cure', 'how-many-bags-of-concrete-in-a-yard', 'gravel-sizes']} />
      </article>
    </>
  );
}
