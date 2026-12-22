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
