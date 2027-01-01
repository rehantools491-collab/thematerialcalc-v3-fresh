import Link from 'next/link';
import { CALCULATOR_TOOLS, MATERIAL_CALCULATORS } from '@/lib/constants';

export default function Footer() {
  return (
    <footer className="bg-navy pt-12 pb-6">
      <div className="container-main">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="inline-flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/brand/materialcalc-logo-horizontal-reversed.svg"
                alt="MaterialCalc"
                width={133}
                height={30}
                className="h-[30px] w-auto"
              />
            </Link>
            <p className="text-sm text-white/60 mt-2 leading-relaxed">
              Free construction calculators for every project. Accurate, instant, and built for real builders.
            </p>
            <div className="flex items-center gap-2 mt-3 -ml-2">
              <a
                href="https://www.facebook.com/profile.php?id=61597916888026"
                target="_blank"
                rel="noopener noreferrer me"
                aria-label="MaterialCalc on Facebook"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.8-4.67 4.54-4.67 1.31 0 2.69.24 2.69.24v2.95h-1.52c-1.49 0-1.95.93-1.95 1.88V12h3.32l-.53 3.47h-2.79v8.38A12 12 0 0 0 24 12Z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/thematerialcalcsite/"
                target="_blank"
                rel="noopener noreferrer me"
                aria-label="MaterialCalc on Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                  <circle cx="12" cy="12" r="4.25" />
                  <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
                </svg>
              </a>
            </div>
          </div>

          {/* Calculators */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Calculators</h4>
            {CALCULATOR_TOOLS.map((tool) => (
              <Link key={tool.slug} href={tool.slug} className="block text-sm text-white/60 mb-1.5 hover:text-white transition-colors">
                {tool.name.replace('Concrete ', '')}
              </Link>
            ))}
          </div>

          {/* Material calculators */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Material Calculators</h4>
            {MATERIAL_CALCULATORS.map((tool) => (
              <Link key={tool.slug} href={tool.slug} className="block text-sm text-white/60 mb-1.5 hover:text-white transition-colors">
                {tool.name}
              </Link>
            ))}
          </div>

          {/* Company */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Company</h4>
            <Link href="/guides/" className="block text-sm text-white/60 mb-1.5 hover:text-white transition-colors">Guides</Link>
            <Link href="/about/" className="block text-sm text-white/60 mb-1.5 hover:text-white transition-colors">About</Link>
            <Link href="/contact/" className="block text-sm text-white/60 mb-1.5 hover:text-white transition-colors">Contact</Link>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Legal</h4>
            <Link href="/privacy-policy/" className="block text-sm text-white/60 mb-1.5 hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms-of-service/" className="block text-sm text-white/60 mb-1.5 hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-8 pt-5 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-2 text-xs text-white/60">
          <span>&copy; {new Date().getFullYear()} thematerialcalc.com. All rights reserved.</span>
          <span>We don&apos;t store your calculations or personal data.</span>
        </div>
      </div>
    </footer>
  );
}
