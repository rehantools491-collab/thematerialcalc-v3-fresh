'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CALCULATOR_TOOLS, MATERIAL_CALCULATORS, NAV_LINKS } from '@/lib/constants';
import BrandIcon from '@/components/ui/BrandIcon';

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  // True while a mouse pointer has the menu open by hovering. A mouse click then keeps it open
  // instead of toggling it shut; keyboard and touch clicks toggle as usual.
  const hoverOpen = useRef(false);
  const pathname = usePathname();

  // Close the calculators menu after navigation, on Escape and on a click outside it.
  useEffect(() => { setMenuOpen(false); setMobileOpen(false); }, [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenuOpen(false); menuButtonRef.current?.focus(); }
    };
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, [menuOpen]);

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="container-main h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brand/materialcalc-logo-horizontal.svg"
            alt="MaterialCalc"
            width={160}
            height={36}
            className="h-9 w-auto"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          <Link
            href="/"
            className={`text-[15px] font-medium py-5 border-b-[3px] transition-colors ${
              pathname === '/' ? 'text-orange border-orange' : 'text-navy border-transparent hover:text-orange hover:border-orange'
            }`}
          >
            Home
          </Link>

          {/* Calculators Dropdown: opens on hover, click or keyboard (disclosure pattern) */}
          <div
            ref={menuRef}
            className="relative"
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') { hoverOpen.current = true; setMenuOpen(true); } }}
            onPointerLeave={(e) => { if (e.pointerType === 'mouse') { hoverOpen.current = false; setMenuOpen(false); } }}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMenuOpen(false); }}
          >
            <button
              ref={menuButtonRef}
              type="button"
              className={`text-[15px] font-medium py-5 border-b-[3px] border-transparent hover:text-orange flex items-center gap-1 ${menuOpen ? 'text-orange' : 'text-navy'}`}
              aria-expanded={menuOpen}
              aria-controls="calculators-menu"
              onClick={() => { if (!hoverOpen.current) setMenuOpen((o) => !o); }}
            >
              Calculators
              <svg className={`w-3.5 h-3.5 transition-transform ${menuOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
            </button>
            <div id="calculators-menu" hidden={!menuOpen} className="fixed left-1/2 -translate-x-1/2 top-16 pt-1 z-50 w-[min(680px,calc(100vw-2rem))]">
              <div className="bg-white border border-gray-100 rounded-xl py-2 shadow-calc-hover grid grid-cols-2">
                <div>
                  <div className="px-5 py-1.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Concrete Calculators</div>
                  {CALCULATOR_TOOLS.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={tool.slug}
                      className="flex items-center gap-3 px-5 py-2.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-orange transition-colors"
                    >
                      <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-gray-50">
                        <BrandIcon name={tool.icon} size={20} />
                      </span>
                      <span>
                        <span className="block font-medium text-navy text-sm">{tool.name}</span>
                        <span className="block text-xs text-gray-400">{tool.shortDesc}</span>
                      </span>
                    </Link>
                  ))}
                </div>
                <div className="border-l border-gray-100">
                  <div className="px-5 py-1.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Material Calculators</div>
                  {MATERIAL_CALCULATORS.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={tool.slug}
                      className="flex items-center gap-3 px-5 py-2.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-orange transition-colors"
                    >
                      <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-gray-50">
                        <BrandIcon name="construction" size={20} />
                      </span>
                      <span>
                        <span className="block font-medium text-navy text-sm">{tool.name}</span>
                        <span className="block text-xs text-gray-400">{tool.shortDesc}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {NAV_LINKS.filter((l) => l.href !== '/').map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-[15px] font-medium py-5 border-b-[3px] transition-colors ${
                pathname === link.href || pathname === link.href.replace(/\/$/, '') || pathname.startsWith(link.href)
                  ? 'text-orange border-orange'
                  : 'text-navy border-transparent hover:text-orange hover:border-orange'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-2 -mr-2 text-navy"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white" role="navigation" aria-label="Mobile navigation">
          <div className="px-4 py-2">
            <Link href="/" className="block py-3 text-[15px] font-medium text-navy border-b border-gray-50" onClick={() => setMobileOpen(false)}>Home</Link>
            <div className="py-3 border-b border-gray-50">
              <span className="text-[15px] font-semibold text-navy">Calculators</span>
              <div className="mt-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wider pl-4">Concrete</div>
              <div className="mt-1 space-y-1">
                {CALCULATOR_TOOLS.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={tool.slug}
                    className="block py-2 pl-4 text-sm text-gray-600 hover:text-orange"
                    onClick={() => setMobileOpen(false)}
                  >
                    {tool.name}
                  </Link>
                ))}
              </div>
              <div className="mt-3 text-[11px] font-semibold text-gray-400 uppercase tracking-wider pl-4">Materials</div>
              <div className="mt-1 space-y-1">
                {MATERIAL_CALCULATORS.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={tool.slug}
                    className="block py-2 pl-4 text-sm text-gray-600 hover:text-orange"
                    onClick={() => setMobileOpen(false)}
                  >
                    {tool.name}
                  </Link>
                ))}
              </div>
            </div>
            {NAV_LINKS.filter((l) => l.href !== '/').map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block py-3 text-[15px] font-medium text-navy border-b border-gray-50 hover:text-orange"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/privacy-policy/" className="block py-3 text-sm text-gray-400" onClick={() => setMobileOpen(false)}>Privacy Policy</Link>
            <Link href="/terms-of-service/" className="block py-3 text-sm text-gray-400" onClick={() => setMobileOpen(false)}>Terms of Service</Link>
          </div>
        </div>
      )}
    </header>
  );
}
