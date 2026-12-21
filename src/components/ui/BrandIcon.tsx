// MaterialCalc brand icons (Brand Identity Specification v1.1, section 5 and 6).
// 24 px grid, 2 px navy stroke, one orange accent. Source: approved brand asset package 03-icons.
const NAVY = '#1B365D';
const ORANGE = '#E8862A';

const ICONS = {
  cube: { navy: '<path d="M12 3 19.8 7.5V16.5L12 21 4.2 16.5V7.5Z"/><path d="M4.2 7.5 12 12 19.8 7.5"/>', orange: '<path d="M12 12V21"/>' },
  slab: { navy: '<path d="M12 5.5 21 10 12 14.5 3 10Z"/><path d="M3 10V14 L12 18.5 21 14V10"/>', orange: '<path d="M12 14.5V18.5"/>' },
  footing: { navy: '<ellipse cx="10" cy="6" rx="5.5" ry="2.2"/><path d="M4.5 6V18c0 1.2 2.5 2.2 5.5 2.2s5.5-1 5.5-2.2V6"/>', orange: '<path d="M20 4V20M18.5 4H21.5M18.5 20H21.5"/>' },
  dollar: { navy: '<path d="M8.5 9.6 14.5 13V19.6L8.5 23 2.5 19.6V13Z"/><path d="M2.5 13 8.5 16.4 14.5 13M8.5 16.4V23"/>', orange: '<path d="M15 2.5H21V8.5L16.8 12.7 10.8 6.7Z"/><circle cx="18.3" cy="5.2" r="0.6"/>' },
  bag: { navy: '<path d="M6.2 8C5.1 11.5 4.6 15.5 5 19.3A1.8 1.8 0 0 0 6.8 21H17.2A1.8 1.8 0 0 0 19 19.3C19.4 15.5 18.9 11.5 17.8 8Z"/><path d="M6.2 8 7.4 3.5 9.7 5.2 12 3 14.3 5.2 16.6 3.5 17.8 8"/>', orange: '<rect x="8.5" y="12" width="7" height="4.5" rx="0.8"/>' },
  accuracy: { navy: '<circle cx="12" cy="12" r="9"/>', orange: '<path d="M8 12.4 10.8 15.2 16.2 9.4"/>' },
  fast: { navy: '<path d="M13.5 2.5 5.5 13.5H11.5L10.5 21.5 18.5 10.5H12.5Z"/>', orange: '<path d="M2 9H4.5M2.5 17H5"/>' },
  mobile: { navy: '<rect x="6" y="2" width="12" height="20" rx="2.5"/>', orange: '<path d="M10.5 18.5H13.5"/>' },
  construction: { navy: '<path d="M4.5 16.5A7.5 7.5 0 0 1 19.5 16.5"/><path d="M10 9.5V6.2A2 2 0 0 1 14 6.2V9.5"/>', orange: '<path d="M2.5 17.5H21.5"/>' },
  privacy: { navy: '<path d="M12 2.5 19.5 5.5V11C19.5 16 16.3 19.6 12 21.5 7.7 19.6 4.5 16 4.5 11V5.5Z"/>', orange: '<rect x="9.3" y="11" width="5.4" height="4.5" rx="0.8"/><path d="M10.5 11V9.8A1.5 1.5 0 0 1 13.5 9.8V11"/>' },
  updated: { navy: '<path d="M20 12A8 8 0 0 1 5.7 16.9"/><path d="M4 12A8 8 0 0 1 18.3 7.1"/>', orange: '<path d="M18.6 2.8V7.2H14.2M5.4 21.2V16.8H9.8"/>' },
  mail: { navy: '<rect x="3" y="5" width="18" height="14" rx="2"/>', orange: '<path d="M3.8 6.6 12 12.8 20.2 6.6"/>' },
  clock: { navy: '<circle cx="12" cy="12" r="9"/>', orange: '<path d="M12 7V12L15.2 14"/>' },
  timer: { navy: '<circle cx="12" cy="13.5" r="7.5"/><path d="M10 2.5H14M12 2.5V6"/>', orange: '<path d="M12 13.5 14.8 10.7"/>' },
} as const;

export type BrandIconName = keyof typeof ICONS;

export function isBrandIconName(name: string): name is BrandIconName {
  return name in ICONS;
}

interface BrandIconProps {
  name: BrandIconName;
  size?: number;
  className?: string;
}

/** Decorative brand icon: hidden from screen readers, so the text next to it gives the meaning. */
export default function BrandIcon({ name, size = 24, className }: BrandIconProps) {
  const icon = ICONS[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke={NAVY} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: icon.navy }} />
      <g fill="none" stroke={ORANGE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: icon.orange }} />
    </svg>
  );
}
