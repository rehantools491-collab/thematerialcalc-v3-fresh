import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1B365D',
          light: '#2A4F7F',
        },
        orange: {
          // Accessible action orange: links, orange text, primary buttons (5.18:1 on white).
          DEFAULT: '#C2410C',
          // Hover/pressed state for action orange (7.31:1 on white).
          dark: '#9A3412',
          light: '#FFF3E6',
          // Safety orange: decorative accents only, never text (Brand Spec v1.1).
          accent: '#E8862A',
        },
        gray: {
          50: '#F5F6F8',
          100: '#E5E7EB',
          300: '#9CA3AF',
          // Secondary text slate: passes WCAG AA (≥4.5:1) on white, soft grey #F5F6F8 and the light result panels.
          400: '#586479',
          600: '#374151',
        },
        success: '#059669',
        error: '#DC2626',
        // Warning text/border: 4.84:1 on the #FFFBEB warning panel (WCAG AA).
        warning: '#B45309',
        info: '#2563EB',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      maxWidth: {
        container: '1200px',
        content: '768px',
        calc: '720px',
      },
      boxShadow: {
        calc: '0 4px 24px rgba(27,54,93,0.08)',
        'calc-hover': '0 8px 32px rgba(27,54,93,0.12)',
      },
    },
  },
  plugins: [],
};

export default config;
