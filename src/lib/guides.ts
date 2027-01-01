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
