'use client';

// The chat window. Conversation is kept only in this component's memory: closing the tab,
// reloading or pressing "Clear" removes it. Nothing is saved in the browser.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

interface ResultCard {
  title: string;
  rows: [string, string][];
  link: { label: string; href: string };
  note?: string;
}

interface Msg {
  role: 'user' | 'assistant' | 'notice';
  text: string;
  results?: ResultCard[];
}

const MAX_CHARS = 500; // the server enforces its own limit too

/** Shows the assistant's text as plain text: removes markdown the model may still add. */
function plain(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\((\/[^)\s]*)\)/g, '$1 ($2)') // [Slab Calculator](/concrete-slab-calculator/) -> name (path)
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')               // other links: keep the words only
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[*-]\s+/gm, '• ');
}
const GREETING: Msg = {
  role: 'assistant',
  text: 'Hi! I can work out concrete (slabs, footings, pours, bags and cost), gravel, dirt and asphalt using the MaterialCalc calculators. What are you building?',
};

interface Usage { remaining: number; limit: number; siteAvailable: boolean; resetsAt: string | null }

/** Reset time in the visitor's own time zone, e.g. "1:00 PM". */
function localTime(iso: string | null): string {
  if (!iso) return 'midnight US Pacific time';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? 'midnight US Pacific time' : d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export default function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [ack, setAck] = useState(false);
  const [ackChecked, setAckChecked] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [usageError, setUsageError] = useState(false);
  const [viewport, setViewport] = useState<{ bottom: number; height: number } | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const headingId = 'mc-chat-title';

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => { if (open && ack) inputRef.current?.focus(); }, [open, ack]);
  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight }); }, [messages, busy]);

  // Phones: keep the panel above the on-screen keyboard. The visual viewport shrinks when the
  // keyboard opens; the panel's bottom and height follow it, so the input stays visible.
  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!open || !vv) return;
    const update = () => {
      if (window.innerWidth >= 640) { setViewport(null); return; }
      const bottom = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      setViewport(bottom > 0 ? { bottom, height: Math.round(vv.height) } : null);
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => { vv.removeEventListener('resize', update); vv.removeEventListener('scroll', update); };
  }, [open]);

  // The real allowance from the server, before the first message. Reading it counts nothing.
  useEffect(() => {
    if (!open || usage) return;
    let cancelled = false;
    fetch('/api/chat/', { method: 'GET', cache: 'no-store' })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (cancelled) return;
        if (ok && typeof d?.remaining === 'number') setUsage({ remaining: d.remaining, limit: d.limit, siteAvailable: d.siteAvailable !== false, resetsAt: d.resetsAt ?? null });
        else setUsageError(true);
      })
      .catch(() => { if (!cancelled) setUsageError(true); });
    return () => { cancelled = true; };
  }, [open, usage]);

  if (!open) return null;

  const send = async () => {
    const text = input.trim();
    if (!text || busy || outOfMessages) return;
    const next: Msg[] = [...messages, { role: 'user', text }];
    setMessages(next);
    setInput('');
    setBusy(true);
    // Only the visitor's messages and the assistant's replies are sent: not the greeting, not notices.
    const history = next.filter((m, i) => !(i === 0 && m === GREETING) && m.role !== 'notice').map((m) => ({ role: m.role, text: m.text }));
    try {
      const res = await fetch('/api/chat/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, page: window.location.pathname, ack: true }),
      });
      const data = await res.json().catch(() => null);
      if (data && typeof data.remaining === 'number') {
        setUsage((u) => ({
          remaining: data.remaining, limit: data.limit,
          siteAvailable: data.scope === 'site' ? false : u?.siteAvailable ?? true,
          resetsAt: data.resetsAt ?? u?.resetsAt ?? null,
        }));
      }
      if (res.ok && data && typeof data.reply === 'string') {
        setMessages((m) => [...m, { role: 'assistant', text: data.reply, results: Array.isArray(data.results) ? data.results : [] }]);
      } else {
        let text: string = data?.message ?? 'Something went wrong. Please try again.';
        if (data?.scope === 'visitor_day' || data?.scope === 'site') text = text.replace('midnight US Pacific time', `${localTime(data.resetsAt ?? null)} your time (midnight US Pacific)`);
        setMessages((m) => [...m, { role: 'notice', text }]);
      }
    } catch {
      setMessages((m) => [...m, { role: 'notice', text: 'Can\'t reach the assistant. Please check your connection and try again.' }]);
    } finally {
      setBusy(false);
    }
  };

  const outOfMessages = !!usage && (usage.remaining <= 0 || !usage.siteAvailable);
  const counter = usage
    ? !usage.siteAvailable
      ? `Assistant limit reached for today · resets ${localTime(usage.resetsAt)}`
      : usage.remaining <= 0
        ? `0 of ${usage.limit} left · resets ${localTime(usage.resetsAt)}`
        : `${usage.remaining} of ${usage.limit} messages left today`
    : usageError ? 'Could not check your allowance' : 'Checking your allowance…';

  const clear = () => { setMessages([GREETING]); setInput(''); inputRef.current?.focus(); };

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-labelledby={headingId}
      style={viewport ? { bottom: viewport.bottom, height: Math.min(viewport.height - 8, Math.round(viewport.height * 0.95)) } : undefined}
      className="fixed z-50 inset-x-0 bottom-0 h-[85dvh] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[390px] sm:h-[600px] sm:max-h-[calc(100dvh-6rem)] bg-white border border-gray-100 shadow-2xl rounded-t-2xl sm:rounded-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/favicon.svg" alt="" width={28} height={28} className="h-7 w-7" />
        <div className="flex-1 min-w-0">
          <h2 id={headingId} className="text-[15px] font-semibold text-navy leading-tight">MaterialCalc Assistant</h2>
          <p className="text-[11px] text-gray-400">Testing preview · answers use the site&apos;s calculators</p>
        </div>
        {ack && (
          <button type="button" onClick={clear} className="text-xs font-medium text-gray-500 hover:text-orange px-2 py-1 rounded">Clear</button>
        )}
        <button type="button" onClick={onClose} aria-label="Close the assistant" className="h-11 w-11 sm:h-8 sm:w-8 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-50 hover:text-navy">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
      </div>

      {!ack ? (
        /* Testing notice: must be accepted before any message is sent */
        <div className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 overflow-y-auto px-5 py-5 text-sm text-gray-600 space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-wide text-orange">AI testing preview</p>
          <p>This assistant is being tested and is only for <strong>authorized adult testers (18+)</strong>.</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>Messages are sent to Google&apos;s Gemini API (free tier). Google may use them to improve its products, and people at Google may read them.</li>
            <li>Do not enter personal, customer or confidential information. Use made-up project details.</li>
            <li>MaterialCalc does not save your conversation. Only an anonymous daily message count is kept.</li>
            <li>Results are estimates for planning. Project plans, local codes and a qualified professional come first.</li>
          </ul>
        </div>
        {/* Kept in view on short screens: the notice scrolls, the confirmation does not */}
        <div className="border-t border-gray-100 bg-white px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3 text-sm">
          <label className="flex items-start gap-2 text-gray-700">
            <input type="checkbox" checked={ackChecked} onChange={(e) => setAckChecked(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#C2410C]" />
            <span>I am an authorized tester aged 18 or over, and I understand this notice.</span>
          </label>
          <button type="button" disabled={!ackChecked} onClick={() => setAck(true)} className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed">
            Start testing
          </button>
        </div>
        </div>
      ) : (
        <>
          <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                <div className={
                  m.role === 'user' ? 'max-w-[85%] rounded-2xl rounded-br-sm bg-navy text-white px-3.5 py-2 text-sm whitespace-pre-wrap break-words'
                    : m.role === 'notice' ? 'max-w-[90%] rounded-lg border border-orange/30 bg-[#FFF7ED] text-gray-700 px-3 py-2 text-[13px]'
                      : 'max-w-[90%] text-sm text-gray-700'
                }>
                  {m.role === 'notice' && <span className="sr-only">Notice: </span>}
                  {m.role === 'assistant' && <p className="rounded-2xl rounded-bl-sm bg-gray-50 px-3.5 py-2 whitespace-pre-wrap break-words">{plain(m.text)}</p>}
                  {m.role !== 'assistant' && m.text}
                  {m.results?.map((r, j) => (
                    <div key={j} className="mt-2 rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-navy mb-1.5">{r.title}</p>
                      <dl className="text-[13px] space-y-1">
                        {r.rows.map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-3">
                            <dt className="text-gray-500">{k}</dt>
                            <dd className="font-semibold text-navy text-right tabular-nums">{v}</dd>
                          </div>
                        ))}
                      </dl>
                      {r.note && <p className="mt-1.5 text-[11px] text-gray-400">{r.note}</p>}
                      <Link href={/^\/[a-z0-9\-/]*$/.test(r.link.href) ? r.link.href : '/'} className="mt-2 inline-block text-[13px] font-semibold text-orange underline underline-offset-2">{r.link.label} →</Link>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {busy && <p className="text-xs text-gray-400" role="status">Calculating…</p>}
          </div>

          {/* Input */}
          <div className="border-t border-gray-100 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="flex items-end gap-2">
              <label htmlFor="mc-chat-input" className="sr-only">Your question</label>
              <textarea
                id="mc-chat-input"
                ref={inputRef}
                rows={2}
                maxLength={MAX_CHARS}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }}
                disabled={outOfMessages}
                placeholder={outOfMessages ? 'No messages left today' : 'e.g. Concrete for a 10 by 12 ft slab, 4 in thick'}
                className="flex-1 resize-none rounded-lg border border-gray-100 px-3 py-2 text-base sm:text-sm text-gray-700 disabled:bg-gray-50 focus:border-orange focus:ring-2 focus:ring-orange/10 focus:outline-none"
              />
              <button type="button" onClick={() => void send()} disabled={busy || !input.trim() || outOfMessages} className="h-11 sm:h-10 px-4 rounded-lg bg-orange text-white text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#9A3412]">
                Send
              </button>
            </div>
            <div className="flex justify-between mt-1 text-[11px] text-gray-400">
              <span aria-live="polite">{counter}</span>
              <span>{input.length}/{MAX_CHARS}</span>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
