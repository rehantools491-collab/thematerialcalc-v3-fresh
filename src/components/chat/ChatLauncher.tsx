'use client';

// Small fixed button. The chat panel's code is only downloaded when the visitor opens it,
// so pages load as before. The button is fixed in the corner and never shifts the layout.
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

const loadPanel = () => import('./ChatPanel');
const ChatPanel = dynamic(loadPanel, { ssr: false, loading: () => null });

export default function ChatLauncher() {
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const [typing, setTyping] = useState(false);
  // Not offered in the EEA, Switzerland or the UK (Gemini free-tier terms). The server decides from
  // the visitor's country; until it answers, or if the check fails, the button stays hidden.
  const [offered, setOffered] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('mc-chat-offered');
      if (saved === '1') { setOffered(true); return; }
      if (saved === '0') return;
    } catch { /* storage unavailable: ask the server */ }
    let cancelled = false;
    const ask = () => {
      fetch('/api/chat/?region=1', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : { offered: false }))
        .then((d) => {
          const ok = d?.offered === true;
          try { sessionStorage.setItem('mc-chat-offered', ok ? '1' : '0'); } catch { /* ignore */ }
          if (!cancelled) setOffered(ok);
        })
        .catch(() => { /* fails closed: no button */ });
    };
    // After the page has settled, so the check never competes with the page itself
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(ask); else setTimeout(ask, 1);
    return () => { cancelled = true; };
  }, []);
  const close = () => setOpen(false);

  // Phones: while the visitor is typing in a calculator field, hide the button so it never
  // covers the field (real phone test, 24 Dec). It comes back when the field loses focus.
  useEffect(() => {
    const isField = (t: EventTarget | null) =>
      t instanceof HTMLElement && t.matches('input, textarea, select') && !t.closest('[role="dialog"]');
    const onIn = (e: FocusEvent) => { if (window.innerWidth < 640 && isField(e.target)) setTyping(true); };
    const onOut = (e: FocusEvent) => { if (isField(e.target)) setTyping(false); };
    document.addEventListener('focusin', onIn);
    document.addEventListener('focusout', onOut);
    return () => { document.removeEventListener('focusin', onIn); document.removeEventListener('focusout', onOut); };
  }, []);

  // When the panel closes, the button comes back: return keyboard focus to it.
  useEffect(() => {
    if (!open && everOpened) buttonRef.current?.focus();
  }, [open, everOpened]);

  return (
    <>
      {/* Phones: room at the end of the page, so any part of it can be scrolled above the button */}
      <div aria-hidden="true" className="h-20 bg-navy sm:hidden" />
      {offered && !open && !typing && (
        <button
          ref={buttonRef}
          type="button"
          onClick={() => { setEverOpened(true); setOpen(true); }}
          onMouseEnter={() => { void loadPanel(); }}
          onFocus={() => { void loadPanel(); }}
          aria-label="Open the MaterialCalc assistant (testing preview)"
          className="fixed z-40 right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:right-6 sm:bottom-6 h-14 w-14 sm:w-auto justify-center sm:pl-4 sm:pr-5 rounded-full bg-navy text-white shadow-lg ring-2 ring-white/90 flex items-center gap-2 text-sm font-semibold hover:bg-[#152a49] focus:outline-none focus-visible:ring-4 focus-visible:ring-orange/40"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5v-8Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M8 8.5h8M8 11.5h5" stroke="#E8862A" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="hidden sm:inline">Ask MaterialCalc</span>
          <span className="hidden sm:inline ml-1 text-[10px] font-bold uppercase tracking-wide bg-orange-accent text-navy rounded px-1.5 py-0.5">Beta</span>
        </button>
      )}
      {everOpened && <ChatPanel open={open} onClose={close} />}
    </>
  );
}
