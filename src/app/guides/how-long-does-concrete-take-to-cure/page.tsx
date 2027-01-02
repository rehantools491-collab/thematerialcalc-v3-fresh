import type { Metadata } from 'next';
import Link from 'next/link';
import FAQ from '@/components/ui/FAQ';
import Breadcrumb from '@/components/layout/Breadcrumb';
import SchemaMarkup from '@/components/seo/SchemaMarkup';
import { getGuide, guidePath, GUIDES_PATH } from '@/lib/guides';
import {
  guideArticleSchema, guideMetadata, GuideHeader, QuickAnswer, Table, Source,
  SourcesList, GuideFooterNav, p, h2, h3, a, ul, ext,
} from '@/components/guides/GuideParts';

const GUIDE = getGuide('how-long-does-concrete-take-to-cure');

// Sources (opened and checked for this guide, January 2027)
const SRC = {
  nrmcaCuring: 'https://www.nrmca.org/wp-content/uploads/2021/01/11pr.pdf',
  nrmcaMoisture: 'https://www.nrmca.org/wp-content/uploads/2021/01/28pr.pdf',
  fhwa: 'https://www.fhwa.dot.gov/publications/research/infrastructure/pavements/pccp/05038/007.cfm',
  aci308: 'https://concrete.org/Portals/0/Files/PDF/Previews/308R_16_preview.pdf',
  quikrete: 'https://www.quikrete.com/PDFs/DATA_SHEET-Concrete%20Mix%201101.pdf',
  quikrete5000: 'https://www.Quikrete.com/PDFs/DATA_SHEET-QUIKRETE%205000%201007.pdf',
  sakrete: 'https://can.sika.com/dam/dms/ca01/i/Sakrete%20Concrete%20Mix_pds-en.pdf',
  precast: 'https://precast.org/?p=1341',
  jlc: 'https://www.jlconline.com/how-to/foundations/concrete-slab-drying-time_o/',
  wagner: 'https://www.wagnermeters.com/concrete-moisture-test/concrete-info/5-misconceptions/',
};

export const metadata: Metadata = guideMetadata(GUIDE);

const FAQ_ITEMS = [
  {
    question: 'How long does concrete take to cure?',
    answer:
      'Concrete should be kept moist and above about 50°F for at least the first 5 to 7 days; ACI guidance uses 7 days as the basic curing period for ordinary concrete. It reaches its specified design strength at about 28 days and keeps gaining strength slowly after that as long as moisture remains.',
  },
  {
    question: 'Is concrete fully cured in 24 hours?',
    answer:
      'No. After 24 hours a standard mix has usually hardened enough for light foot traffic (Sakrete gives about 24 hours for its Concrete Mix), but it has only a fraction of its final strength and still needs several more days of moist curing.',
  },
  {
    question: 'How long before I can drive on new concrete?',
    answer:
      'It depends on the mix and the weather, so follow the product data sheet or your contractor. As one reference point, Quikrete’s regular Concrete Mix reaches a typical 2,500 psi at 7 days, so about a week is a common starting point for a car on a residential slab. Heavy vehicles need longer, and high-early-strength mixes shorten the wait.',
  },
  {
    question: 'What is the difference between curing and drying concrete?',
    answer:
      'Curing means keeping water in the concrete so the cement can keep reacting and gaining strength. Drying means water leaving the concrete. They pull in opposite directions: concrete that dries out too early stops gaining strength. Drying matters later, mainly before you install flooring.',
  },
  {
    question: 'Why is 28 days used for concrete strength?',
    answer:
      'It is the standard test age. Specifications usually state a minimum compressive strength, such as 4,000 psi, at 28 days. The concrete is not “finished” at 28 days; it can keep gaining strength after that if moisture is present.',
  },
  {
    question: 'Should I water new concrete?',
    answer:
      'Keeping the surface wet is one of the standard curing methods, along with covering it with plastic sheeting or wet burlap or spraying a curing compound. NRMCA notes that curing water should not be much colder than the concrete (no more than about 20°F cooler) to avoid thermal cracking.',
  },
  {
    question: 'Does cold weather slow concrete curing?',
    answer:
      'Yes. Lower temperatures slow the reaction, and freezing can damage young concrete. Quikrete says to protect its Concrete Mix from freezing for the first 48 hours and to extend curing to 7 days when it is between 50°F and 70°F.',
  },
  {
    question: 'How long does a concrete slab take to dry before flooring?',
    answer:
      'Often months. A common rule of thumb is about one month per inch of thickness once conditions allow drying, but moisture experts warn it is unreliable. Flooring makers rely on tests such as the ASTM F2170 relative humidity probe instead of the calendar.',
  },
];

export default function ConcreteCuringPage() {
  return (
    <>
      <SchemaMarkup schemas={[guideArticleSchema(GUIDE)]} />
      <Breadcrumb items={[{ label: 'Guides', href: GUIDES_PATH }, { label: 'How Long Does Concrete Take to Cure?' }]} />

      <article className="bg-white pb-12">
        <GuideHeader guide={GUIDE}>
          <QuickAnswer>
            <p>
              Concrete <strong>sets within hours</strong>, can usually take light foot traffic after about{' '}
              <strong>24 hours</strong>, and should be <strong>cured (kept moist and warm) for at least 5 to 7
              days</strong>. It reaches its specified design strength at about <strong>28 days</strong> and keeps
              getting slowly stronger after that. Drying out enough for flooring is a separate process that can
              take months. Concrete is not fully cured in a few days, even if it looks and feels hard.
            </p>
          </QuickAnswer>
          <p className={p}>
            The confusion comes from four different clocks that people all call &quot;curing&quot;: setting,
            curing, strength gain and drying. This guide separates them, gives the timings from industry
            guidance and product data sheets, and explains what you can do on day 1, day 7 and day 28.
          </p>
        </GuideHeader>

        <div className="max-w-content mx-auto px-6">
          <h2 className={h2}>Setting, Curing, Strength and Drying Are Different</h2>
          <Table
            caption="Four processes in new concrete"
            head={['Process', 'What it means', 'Typical time']}
            rows={[
              ['Setting', 'The mix stiffens from a workable paste into a solid', 'Hours (minutes for fast-setting mixes)'],
              ['Curing', 'Keeping moisture and temperature right so the cement keeps reacting', 'At least 5–7 days for ordinary concrete'],
              ['Strength gain', 'The hardened concrete gets stronger as the reaction continues', 'Design strength at about 28 days; slower gain after'],
              ['Drying', 'Spare water leaves the slab', 'Weeks to months, depending on thickness and conditions'],
            ]}
          />
          <p className={p}>
            The key point: concrete does not harden by drying out. It hardens through <strong>hydration</strong>,
            a chemical reaction between cement and water. The National Ready Mixed Concrete Association (NRMCA)
            defines curing as maintaining adequate moisture and temperature in concrete at early ages so it can
            develop the properties the mix was designed for. If the surface dries out too soon, the reaction near
            the surface slows or stops, and that layer ends up weaker and less durable.
          </p>

          <h2 className={h2}>Concrete Curing Time: A Day-by-Day Timeline</h2>
          <p className={p}>
            These are typical figures for standard concrete in mild weather (about 50°F to 80°F). Your mix,
            thickness and weather change them, so the product data sheet or your engineer&apos;s specification
            always comes first.
          </p>
          <Table
            caption="Concrete curing and strength timeline"
            head={['Time after pouring', 'What is happening', 'What you can do']}
            rows={[
              ['0–12 hours', 'Setting; surface is easily marked', 'Finish the surface, then start curing as soon as it will not be damaged'],
              ['About 24 hours', 'Hard enough to walk on carefully', 'Light foot traffic (Sakrete Concrete Mix); posts can take light strain (Quikrete)'],
              ['Days 1–7', 'Rapid strength gain; most sensitive to drying and cold', 'Keep it moist or covered; protect from freezing'],
              ['About 7 days', 'Standard Quikrete Concrete Mix: typical 2,500 psi', 'End of the basic curing period; common reference point for a car on a home slab (ask your contractor)'],
              ['About 28 days', 'Specified design strength (e.g. 4,000 psi for that mix)', 'Full design loads'],
              ['28 days and beyond', 'Slow continued gain while moisture remains', 'Drying continues; test before moisture-sensitive flooring'],
            ]}
          />
          <Source>
            Sources: <a href={SRC.quikrete} className="underline" {...ext}>Quikrete Concrete Mix data sheet</a> (7- and 28-day strengths);{' '}
            <a href={SRC.sakrete} className="underline" {...ext}>Sakrete Concrete Mix product data sheet</a> (foot traffic).
          </Source>

          <h2 className={h2}>How Long Should You Keep Concrete Moist?</h2>
          <p className={p}>
            Industry guidance gives a clear minimum. The American Concrete Institute&apos;s curing guidance (ACI
            308), as summarized by the Federal Highway Administration, calls for concrete other than
            high-early-strength concrete to be kept moist and above 10°C (50°F) for at least{' '}
            <strong>7 days</strong>, or <strong>3 days</strong> for high-early-strength concrete. Curing can end
            earlier if tests show the concrete has reached about 70% of its specified strength.
          </p>
          <p className={p}>
            Product instructions for bagged concrete say much the same. Quikrete tells users to start curing its
            Concrete Mix as soon as possible and continue for <strong>5 days at 70°F or warmer</strong>, or{' '}
            <strong>7 days between 50°F and 70°F</strong>. Below about 50°F, the reaction slows sharply and
            longer curing and protection are needed.
          </p>
          <Table
            head={['Condition', 'Minimum moist curing']}
            rows={[
              ['Ordinary concrete, above 50°F (ACI 308, via FHWA)', '7 days, or until about 70% of specified strength'],
              ['High-early-strength concrete, above 50°F (ACI 308, via FHWA)', '3 days'],
              ['Quikrete Concrete Mix, 70°F or warmer', '5 days'],
              ['Quikrete Concrete Mix, 50°F to 70°F', '7 days'],
            ]}
          />
          <Source>
            Sources: <a href={SRC.fhwa} className="underline" {...ext}>FHWA, Guide for Curing of Portland Cement Concrete Pavements</a>;{' '}
            <a href={SRC.quikrete} className="underline" {...ext}>Quikrete Concrete Mix data sheet</a>.
          </Source>

          <h2 className={h2}>How Strong Is Concrete After 7 Days and 28 Days?</h2>
          <p className={p}>
            Strength is measured as compressive strength in pounds per square inch (psi). Most specifications set
            the required strength at 28 days. A few published examples show how much of that strength arrives in
            the first week:
          </p>
          <Table
            caption="Published compressive strengths by age"
            head={['Product', '7 days', '28 days']}
            rows={[
              ['Quikrete Concrete Mix (standard)', '2,500 psi', '4,000 psi'],
              ['Quikrete 5000 High Early Strength', '3,500 psi', '5,000 psi'],
            ]}
          />
          <Source>
            Sources: <a href={SRC.quikrete} className="underline" {...ext}>Quikrete Concrete Mix</a> and{' '}
            <a href={SRC.quikrete5000} className="underline" {...ext}>Quikrete 5000</a> data sheets (typical values).
          </Source>
          <p className={p}>
            For the standard mix, 7-day strength is about 60% of the 28-day figure; for the high-early mix it is
            70%. The National Precast Concrete Association notes a common estimate that concrete reaches about 75%
            of its 28-day strength in seven days, and that strength stays stable or keeps increasing after 28
            days. The exact share depends on the cement, the mix and the temperature, which is why strength is
            confirmed by testing rather than assumed.
          </p>

          <h2 className={h2}>When Can You Walk, Drive or Build on New Concrete?</h2>
          <ul className={ul}>
            <li><strong>Walking:</strong> about 24 hours for a standard bagged mix, according to Sakrete. High-early mixes are faster; Quikrete 5000 lists a walk-on time of 10 to 12 hours.</li>
            <li><strong>Cars on a driveway:</strong> wait for the strength the job needs. With a standard mix that reaches 2,500 psi at 7 days, a week is a common residential reference; your contractor may advise longer for heavy vehicles.</li>
            <li><strong>Heavy loads and full design use:</strong> plan on 28 days, or when test cylinders show the specified strength.</li>
            <li><strong>Fence or mailbox posts:</strong> Quikrete says to wait 24 hours before putting any strain on a post set in its Concrete Mix.</li>
          </ul>
          <p className={p}>
            These are starting points, not guarantees. Cold weather, a wet mix or a thin slab all mean waiting
            longer.
          </p>

          <h2 className={h2}>How to Cure Concrete Properly</h2>
          <p className={p}>
            NRMCA lists several accepted methods. They all do the same job: stop water leaving the surface while
            the cement reacts.
          </p>
          <h3 className={h3}>Keep it wet</h3>
          <p className={p}>
            Sprinkling, fogging or ponding water on the slab supplies extra moisture. NRMCA calls ponding an
            excellent method and says the water should not be more than about 20°F cooler than the concrete.
          </p>
          <h3 className={h3}>Cover it</h3>
          <p className={p}>
            Plastic sheeting (ASTM C171), waterproof paper or wet burlap hold moisture in. Quikrete warns that
            plastic or burlap can cause patchy discoloration on colored concrete, where wet curing or a curing
            compound is preferred.
          </p>
          <h3 className={h3}>Seal it with a curing compound</h3>
          <p className={p}>
            A liquid membrane sprayed on after finishing slows evaporation. Quikrete says not to apply curing
            compounds if rain or temperatures below 50°F are expected within 24 hours.
          </p>
          <h3 className={h3}>Protect it from heat and cold</h3>
          <p className={p}>
            Hot, windy weather dries the surface quickly and can cause plastic shrinkage cracks, so start curing
            right after finishing. In cold weather, insulating blankets keep the heat of hydration in; Quikrete
            says to protect its mix from freezing for the first 48 hours, and NRMCA advises not letting concrete
            cool faster than about 5°F per hour in the first 24 hours.
          </p>

          <h2 className={h2}>Concrete Drying Time and Flooring</h2>
          <p className={p}>
            After curing, the slab slowly gives up its spare water. This matters mainly if you plan to glue down
            vinyl, wood or other moisture-sensitive flooring. A popular rule of thumb is{' '}
            <strong>one month of drying per inch of thickness</strong>, so a 4-inch slab would need about four
            months. Moisture-testing specialists such as Wagner Meters point out that the rule is unreliable
            because temperature, humidity, airflow and the mix all change the result.
          </p>
          <p className={p}>
            Instead, flooring is installed when tests show the slab is dry enough. NRMCA describes the ASTM F2170
            in-situ relative humidity probe and the calcium chloride test, with typical limits of 3 to 5 lb of
            moisture per 1,000 sq ft per 24 hours for the latter. Concrete Construction magazine notes that many
            impermeable floorings target about 85% internal relative humidity, and the National Wood Flooring
            Association recommends 75% for wood. Always use the limit in your flooring maker&apos;s instructions.
          </p>

          <h2 className={h2}>What Slows Down or Speeds Up Curing?</h2>
          <Table
            head={['Factor', 'Effect']}
            rows={[
              ['Temperature', 'Warmth speeds hydration; cold slows it, and freezing can damage young concrete'],
              ['Cement type and mix', 'High-early-strength cements and mixes gain strength faster'],
              ['Water-cement ratio', 'Extra water makes mixing easier but lowers strength and lengthens drying'],
              ['Slab thickness', 'Thicker slabs take much longer to dry out'],
              ['Curing method', 'Moist curing supports strength; letting the surface dry early weakens it'],
            ]}
          />

          <h2 className={h2}>Plan Your Pour</h2>
          <p className={p}>
            Good curing starts with ordering the right amount so you can finish and cover the slab in one go. Use
            the <Link href="/concrete-slab-calculator/" className={a}>concrete slab calculator</Link> for volume,
            the <Link href="/concrete-bags-calculator/" className={a}>concrete bag calculator</Link> if you are
            mixing your own, and the <Link href="/concrete-cost-calculator/" className={a}>concrete cost
            calculator</Link> to budget. Our guide to{' '}
            <Link href={guidePath('how-many-bags-of-concrete-in-a-yard')} className={a}>how many bags of concrete
            are in a yard</Link> shows when ready-mix makes more sense than bags, and{' '}
            <Link href={guidePath('concrete-vs-cement')} className={a}>concrete vs. cement</Link> explains why
            the cement reaction matters. More tools are on the <Link href="/" className={a}>MaterialCalc homepage</Link>.
          </p>
        </div>

        <section className="max-w-content mx-auto px-6 mt-10">
          <FAQ items={FAQ_ITEMS} heading="Concrete Curing Time — FAQs" />
        </section>

        <SourcesList
          items={[
            { label: 'NRMCA — CIP 11: Curing In-Place Concrete', href: SRC.nrmcaCuring },
            { label: 'FHWA — Guide for Curing of Portland Cement Concrete Pavements, Vol. II (summary of ACI 308 requirements)', href: SRC.fhwa },
            { label: 'ACI Committee 308 — Guide to External Curing of Concrete (ACI 308R-16), preview', href: SRC.aci308 },
            { label: 'Quikrete — Concrete Mix (No. 1101) data sheet', href: SRC.quikrete },
            { label: 'Quikrete — QUIKRETE 5000 High Early Strength Concrete Mix data sheet', href: SRC.quikrete5000 },
            { label: 'Sakrete — Concrete Mix product data sheet', href: SRC.sakrete },
            { label: 'National Precast Concrete Association — The 28-day myth', href: SRC.precast },
            { label: 'NRMCA — CIP 28: Concrete slab moisture', href: SRC.nrmcaMoisture },
            { label: 'JLC / Concrete Construction — Concrete-slab drying time', href: SRC.jlc },
            { label: 'Wagner Meters — Myths about concrete moisture testing', href: SRC.wagner },
          ]}
        />

        <GuideFooterNav guide={GUIDE} related={['concrete-vs-cement', 'how-many-bags-of-concrete-in-a-yard', 'how-much-gravel-do-i-need']} />
      </article>
    </>
  );
}
