// Guides registry: one entry per published guide.
// The /guides/ landing page lists these entries (newest first), and each guide page reads its
// own entry for its title, description, canonical URL and Article schema dates.
// To publish a new guide: add an entry here, create src/app/guides/<slug>/page.tsx and add its
// URL to public/sitemap.xml. The landing page needs no changes.

export interface Guide {
  slug: string;              // URL segment: /guides/<slug>/
  title: string;             // page <title>, H1 and card title
  description: string;       // meta description
  summary: string;           // short original text for the Guides card (not copied from the article)
  category: string;          // shown as a label on the card
  image: string;             // thumbnail (public path)
  imageAlt: string;
  imageWidth: number;
  imageHeight: number;
  imageFit?: 'contain' | 'cover'; // card thumbnail: 'contain' for diagrams (default), 'cover' for photos
  datePublished: string;     // YYYY-MM-DD
  dateModified: string;      // YYYY-MM-DD
  relatedCalculators: { label: string; href: string }[];
}

export const GUIDES: Guide[] = [
  {
    slug: 'concrete-cost-per-square-foot',
    title: 'Concrete Cost Per Square Foot in 2027: Slab, Driveway and Patio',
    description:
      'A basic concrete slab costs about $4 to $8 per square foot installed. See slab, driveway and patio prices, material vs labor costs and worked examples.',
    summary:
      'What a slab, driveway or patio really costs per square foot, how much of the bill is concrete versus labor, and how to price your own project step by step.',
    category: 'Concrete Costs',
    image: '/images/diagrams/diagram-concrete-cost-by-project.svg',
    imageAlt: 'Chart of installed concrete cost per square foot for walkways, patios, sidewalks, driveways and foundations.',
    imageWidth: 960,
    imageHeight: 400,
    datePublished: '2027-01-01',
    dateModified: '2027-01-01',
    relatedCalculators: [
      { label: 'Concrete Cost Calculator', href: '/concrete-cost-calculator/' },
      { label: 'Concrete Slab Calculator', href: '/concrete-slab-calculator/' },
      { label: 'Concrete Bag Calculator', href: '/concrete-bags-calculator/' },
    ],
  },
  {
    slug: 'gravel-sizes',
    title: 'Gravel Sizes Chart: Types, Uses and Dimensions',
    description:
      'Gravel sizes chart for #3, #4, #57, #67, #8, #89 and #10 stone in inches and mm, plus pea gravel and crusher run, and which size to use for each project.',
    summary:
      'What the numbers on crushed stone mean, how big #57, #8 and the other sizes really are, and which gravel size suits a driveway, drain, path or base.',
    category: 'Gravel',
    image: '/images/guides/gravel-sizes-crushed-stone-piles.webp',
    imageAlt: 'Five piles of stone side by side, from fine stone dust and pea gravel through crushed stone to large river rock.',
    imageWidth: 1600,
    imageHeight: 900,
    imageFit: 'cover',
    datePublished: '2027-01-02',
    dateModified: '2027-01-02',
    relatedCalculators: [
      { label: 'Gravel Calculator', href: '/gravel-calculator/' },
      { label: 'Concrete Slab Calculator', href: '/concrete-slab-calculator/' },
      { label: 'Dirt Calculator', href: '/dirt-calculator/' },
    ],
  },
  {
    slug: 'how-long-does-concrete-take-to-cure',
    title: 'How Long Does Concrete Take to Cure?',
    description:
      'Concrete sets in hours, needs 5 to 7 days of moist curing and reaches design strength at about 28 days. Learn curing vs drying and safe load times.',
    summary:
      'Setting, curing, drying and strength gain are four different clocks. See how long each takes and when a new slab can take feet, cars or flooring.',
    category: 'Concrete Basics',
    image: '/images/guides/concrete-curing-slab-blanket-water.webp',
    imageAlt: 'Worker rolling a white curing sheet over a freshly poured concrete slab inside wooden forms, with a garden hose nearby.',
    imageWidth: 1600,
    imageHeight: 900,
    imageFit: 'cover',
    datePublished: '2027-01-02',
    dateModified: '2027-01-02',
    relatedCalculators: [
      { label: 'Concrete Slab Calculator', href: '/concrete-slab-calculator/' },
      { label: 'Concrete Bag Calculator', href: '/concrete-bags-calculator/' },
      { label: 'Concrete Cost Calculator', href: '/concrete-cost-calculator/' },
    ],
  },
  {
    slug: 'how-much-gravel-do-i-need',
    title: 'How Much Gravel Do I Need? A Simple Calculation Guide',
    description:
      'Work out how much gravel you need in cubic yards, tons or bags: measure the area, choose a depth, multiply and add 10%. Includes depth chart and examples.',
    summary:
      'A five-step method for turning length, width and depth into cubic yards, tons or bags of gravel, with depth guidance and four worked projects.',
    category: 'Gravel',
    image: '/images/guides/gravel-driveway-depth-measuring.webp',
    imageAlt: 'Crushed stone spread between wooden edging boards with a tape measure standing in it to check the depth.',
    imageWidth: 1600,
    imageHeight: 900,
    imageFit: 'cover',
    datePublished: '2027-01-02',
    dateModified: '2027-01-02',
    relatedCalculators: [
      { label: 'Gravel Calculator', href: '/gravel-calculator/' },
      { label: 'Dirt Calculator', href: '/dirt-calculator/' },
      { label: 'Concrete Slab Calculator', href: '/concrete-slab-calculator/' },
    ],
  },
  {
    slug: 'concrete-vs-cement',
    title: 'Concrete vs. Cement: What Is the Difference?',
    description:
      'Cement is a powder; concrete is cement mixed with water, sand and gravel. See how they differ in ingredients, strength and uses, and where mortar fits in.',
    summary:
      'Cement is one ingredient of concrete, not another name for it. Learn what each material is, how they compare and which bag to buy for your job.',
    category: 'Concrete Basics',
    image: '/images/guides/cement-powder-vs-concrete-block.webp',
    imageAlt: 'Pile of gray cement powder beside a broken piece of concrete that shows sand and gravel inside.',
    imageWidth: 1600,
    imageHeight: 900,
    imageFit: 'cover',
    datePublished: '2027-01-02',
    dateModified: '2027-01-02',
    relatedCalculators: [
      { label: 'Concrete Bag Calculator', href: '/concrete-bags-calculator/' },
      { label: 'Concrete Slab Calculator', href: '/concrete-slab-calculator/' },
      { label: 'Concrete Cost Calculator', href: '/concrete-cost-calculator/' },
    ],
  },
  {
    slug: 'how-many-bags-of-concrete-in-a-yard',
    title: 'How Many Bags of Concrete Are in a Yard?',
    description:
      'One cubic yard takes 45 bags of 80 lb concrete, 60 of 60 lb, 72 of 50 lb or 90 of 40 lb. See part-yard tables, waste, weight and when to order ready-mix.',
    summary:
      'Bags per cubic yard for every common bag size, from a quarter yard to three yards, with waste, total weight and the point where ready-mix makes more sense.',
    category: 'Concrete Basics',
    image: '/images/guides/bags-of-concrete-mixer-wheelbarrow.webp',
    imageAlt: 'Stacked bags of concrete mix next to a portable mixer and a wheelbarrow of fresh concrete.',
    imageWidth: 1600,
    imageHeight: 900,
    imageFit: 'cover',
    datePublished: '2027-01-02',
    dateModified: '2027-01-02',
    relatedCalculators: [
      { label: 'Concrete Bag Calculator', href: '/concrete-bags-calculator/' },
      { label: 'Concrete Slab Calculator', href: '/concrete-slab-calculator/' },
      { label: 'Concrete Cost Calculator', href: '/concrete-cost-calculator/' },
    ],
  },
];

export const GUIDES_PATH = '/guides/';

export function guidePath(slug: string): string {
  return `${GUIDES_PATH}${slug}/`;
}

export function getGuide(slug: string): Guide {
  const guide = GUIDES.find((g) => g.slug === slug);
  if (!guide) throw new Error(`Unknown guide: ${slug}`);
  return guide;
}

/** Guides sorted newest first, for the landing page. */
export function guidesNewestFirst(): Guide[] {
  return [...GUIDES].sort((a, b) => b.datePublished.localeCompare(a.datePublished));
}

export function formatGuideDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
  });
}
