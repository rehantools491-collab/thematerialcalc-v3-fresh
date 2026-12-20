'use client';

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { SITE } from '@/lib/constants';

const SUBJECTS = [
  'Calculator Suggestion',
  'Bug Report',
  'Website Feedback',
  'Partnership Inquiry',
  'Advertising Inquiry',
  'General Question',
];

// Web3Forms: https://docs.web3forms.com
// The access key is a public identifier (it only routes messages to our inbox), so it is safe in client code.
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = 'a9ae4ee2-bfef-44a5-ad68-bee3fb9954fe';
// Web3Forms' shared hCaptcha sitekey for free plans (docs: Spam Protection > hCaptcha).
const HCAPTCHA_SITEKEY = '50b2fe65-b00b-4b9e-ad62-3ba471098be2';
const HCAPTCHA_SCRIPT = 'https://js.hcaptcha.com/1/api.js?render=explicit&onload=__materialcalcHcaptchaLoaded';
const REQUEST_TIMEOUT_MS = 15000;

const LIMITS = { name: 100, email: 254, message: 5000 } as const;
const MESSAGE_MIN = 10;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldName = 'name' | 'email' | 'message';
type FormValues = { name: string; email: string; subject: string; message: string };
type FieldErrors = Partial<Record<FieldName | 'captcha', string>>;
type Status = 'idle' | 'loading' | 'success' | 'error';

interface HCaptchaApi {
  render: (container: HTMLElement, params: Record<string, unknown>) => string;
  getResponse: (widgetId?: string) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    hcaptcha?: HCaptchaApi;
    __materialcalcHcaptchaLoaded?: () => void;
  }
}

const EMPTY_VALUES: FormValues = { name: '', email: '', subject: '', message: '' };

let hcaptchaLoader: Promise<HCaptchaApi> | null = null;

function loadHCaptcha(): Promise<HCaptchaApi> {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.hcaptcha) return Promise.resolve(window.hcaptcha);
  if (hcaptchaLoader) return hcaptchaLoader;
  hcaptchaLoader = new Promise<HCaptchaApi>((resolve, reject) => {
    window.__materialcalcHcaptchaLoaded = () => {
      if (window.hcaptcha) resolve(window.hcaptcha);
      else reject(new Error('hCaptcha unavailable'));
    };
    const script = document.createElement('script');
    script.src = HCAPTCHA_SCRIPT;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      hcaptchaLoader = null;
      reject(new Error('hCaptcha failed to load'));
    };
    document.head.appendChild(script);
  });
  return hcaptchaLoader;
}

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (!name) errors.name = 'Please enter your name.';
  else if (name.length > LIMITS.name) errors.name = `Name must be ${LIMITS.name} characters or fewer.`;

  if (!email) errors.email = 'Please enter your email address.';
  else if (email.length > LIMITS.email || !EMAIL_PATTERN.test(email)) errors.email = 'Please enter a valid email address, like name@example.com.';

  if (!message) errors.message = 'Please enter a message.';
  else if (message.length < MESSAGE_MIN) errors.message = `Please write at least ${MESSAGE_MIN} characters so we can help.`;
  else if (message.length > LIMITS.message) errors.message = `Message must be ${LIMITS.message} characters or fewer.`;

  return errors;
}

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [captchaState, setCaptchaState] = useState<'loading' | 'ready' | 'failed'>('loading');

  const inFlight = useRef(false);
  const captchaContainer = useRef<HTMLDivElement>(null);
  const captchaWidgetId = useRef<string | null>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const fieldRefs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    message: useRef<HTMLTextAreaElement>(null),
  };

  const showForm = status !== 'success';

  // Render the hCaptcha widget whenever the form is on screen.
  useEffect(() => {
    if (!showForm) return;
    let cancelled = false;
    setCaptchaState('loading');
    loadHCaptcha()
      .then((hcaptcha) => {
        if (cancelled || !captchaContainer.current) return;
        captchaWidgetId.current = hcaptcha.render(captchaContainer.current, {
          sitekey: HCAPTCHA_SITEKEY,
          'callback': () => setErrors((prev) => ({ ...prev, captcha: undefined })),
        });
        setCaptchaState('ready');
      })
      .catch(() => {
        if (!cancelled) setCaptchaState('failed');
      });
    return () => {
      cancelled = true;
      if (captchaWidgetId.current !== null && window.hcaptcha) {
        try { window.hcaptcha.remove(captchaWidgetId.current); } catch { /* already removed */ }
      }
      captchaWidgetId.current = null;
    };
  }, [showForm]);

  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  const resetCaptcha = useCallback(() => {
    if (captchaWidgetId.current !== null && window.hcaptcha) {
      try { window.hcaptcha.reset(captchaWidgetId.current); } catch { /* ignore */ }
    }
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name as FieldName]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (inFlight.current) return; // prevent duplicate submissions

    const fieldErrors = validate(values);
    const token = captchaWidgetId.current !== null && window.hcaptcha
      ? window.hcaptcha.getResponse(captchaWidgetId.current)
      : '';
    if (captchaState === 'ready' && !token) {
      fieldErrors.captcha = 'Please complete the "I am human" check.';
    }

    if (Object.keys(fieldErrors).some((k) => fieldErrors[k as keyof FieldErrors])) {
      setErrors(fieldErrors);
      setStatus('idle');
      setStatusMessage('Please correct the highlighted fields.');
      const first = (['name', 'email', 'message'] as FieldName[]).find((f) => fieldErrors[f]);
      if (first) fieldRefs[first].current?.focus();
      return;
    }

    if (captchaState !== 'ready') {
      setStatus('error');
      setStatusMessage('Our spam protection could not load, so the message was not sent. Please refresh the page and try again.');
      return;
    }

    inFlight.current = true;
    setErrors({});
    setStatus('loading');
    setStatusMessage('Sending your message…');

    const topic = values.subject || 'General Question';
    const payload = new FormData();
    payload.append('access_key', WEB3FORMS_ACCESS_KEY);
    payload.append('subject', `MaterialCalc contact form: ${topic}`);
    payload.append('from_name', 'MaterialCalc Website');
    payload.append('name', values.name.trim());
    payload.append('email', values.email.trim());
    payload.append('topic', topic);
    payload.append('message', values.message.trim());
    payload.append('h-captcha-response', token);

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: payload,
        signal: controller.signal,
      });

      let result: { success?: boolean; message?: string; body?: { message?: string } } | null = null;
      try {
        result = await response.json();
      } catch {
        result = null;
      }

      // Only treat it as sent when Web3Forms explicitly confirms success.
      if (response.ok && result?.success === true) {
        setValues(EMPTY_VALUES);
        setStatus('success');
        setStatusMessage('Message sent.');
        return;
      }

      const apiMessage = result?.message || result?.body?.message;
      let friendly = 'Sorry, your message could not be sent. Please try again in a moment.';
      if (response.status === 429) friendly = 'Too many messages were sent from your connection. Please wait a few minutes and try again.';
      else if (apiMessage && response.status < 500) friendly = `Your message could not be sent: ${apiMessage.replace(/[.!?]*\s*$/, '')}.`;
      setStatus('error');
      setStatusMessage(friendly);
    } catch (err) {
      const timedOut = err instanceof DOMException && err.name === 'AbortError';
      setStatus('error');
      setStatusMessage(
        timedOut
          ? 'The request took too long, so we could not confirm your message was sent. Please try again.'
          : 'We could not reach our message service. Please check your connection and try again.',
      );
    } finally {
      window.clearTimeout(timeout);
      inFlight.current = false;
      resetCaptcha(); // captcha tokens are single-use
    }
  };

  const isLoading = status === 'loading';
  const describedBy = (field: FieldName, extra?: string) =>
    [errors[field] ? `${field}-error` : null, extra].filter(Boolean).join(' ') || undefined;

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-6 md:p-8 shadow-calc">
      <h2 className="text-xl font-bold text-navy mb-1">Send Us a Message</h2>
      <p className="text-sm text-gray-400 mb-6">
        Fill out the form below and we&apos;ll get back to you within 24–48 hours.
      </p>

      {/* Screen-reader announcements for status changes */}
      <div className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </div>

      {showForm ? (
        <form onSubmit={handleSubmit} noValidate aria-busy={isLoading}>
          <fieldset disabled={isLoading} className="contents">
            <div className="mb-5">
              <label htmlFor="name" className="input-label">
                Your Name <span className="text-error" aria-hidden="true">*</span>
              </label>
              <input
                ref={fieldRefs.name}
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                maxLength={LIMITS.name}
                value={values.name}
                onChange={handleChange}
                placeholder="John Smith"
                className="input-field"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={describedBy('name')}
              />
              {errors.name && <p id="name-error" className="text-xs text-error mt-1">{errors.name}</p>}
            </div>
            <div className="mb-5">
              <label htmlFor="email" className="input-label">
                Email Address <span className="text-error" aria-hidden="true">*</span>
              </label>
              <input
                ref={fieldRefs.email}
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                maxLength={LIMITS.email}
                value={values.email}
                onChange={handleChange}
                placeholder="john@example.com"
                className="input-field"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={describedBy('email')}
              />
              {errors.email && <p id="email-error" className="text-xs text-error mt-1">{errors.email}</p>}
            </div>
            <div className="mb-5">
              <label htmlFor="subject" className="input-label">Subject</label>
              <select
                id="subject"
                name="subject"
                value={values.subject}
                onChange={handleChange}
                className="input-field appearance-none bg-[url('data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2012%2012%22%3E%3Cpath%20d%3D%22M2%204l4%204%204-4%22%20stroke%3D%22%236B7280%22%20stroke-width%3D%221.5%22%20fill%3D%22none%22/%3E%3C/svg%3E')] bg-no-repeat bg-[right_16px_center] pr-10"
              >
                <option value="" disabled>Choose a topic</option>
                {SUBJECTS.map((s) => (<option key={s} value={s}>{s}</option>))}
              </select>
            </div>
            <div className="mb-5">
              <label htmlFor="message" className="input-label">
                Message <span className="text-error" aria-hidden="true">*</span>
              </label>
              <textarea
                ref={fieldRefs.message}
                id="message"
                name="message"
                required
                rows={5}
                maxLength={LIMITS.message}
                value={values.message}
                onChange={handleChange}
                placeholder="Tell us what's on your mind..."
                className="input-field h-auto py-3 resize-y"
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={describedBy('message', 'message-hint')}
              />
              {errors.message && <p id="message-error" className="text-xs text-error mt-1">{errors.message}</p>}
              <p id="message-hint" className="text-xs text-gray-400 mt-1">
                Please include as much detail as possible. ({values.message.length.toLocaleString()} / {LIMITS.message.toLocaleString()} characters)
              </p>
            </div>

            {/* Spam protection: hCaptcha via Web3Forms */}
            <div className="mb-5">
              <div ref={captchaContainer} />
              {captchaState === 'loading' && <p className="text-xs text-gray-400 mt-1">Loading spam protection…</p>}
              {captchaState === 'failed' && (
                <p className="text-xs text-error mt-1" role="alert">
                  Spam protection could not load. Please refresh the page, or email us at{' '}
                  <a href={`mailto:${SITE.email}`} className="underline">{SITE.email}</a>.
                </p>
              )}
              {errors.captcha && <p id="captcha-error" className="text-xs text-error mt-1" role="alert">{errors.captcha}</p>}
            </div>

            {status === 'error' && (
              <div className="alert-error mb-5" role="alert">
                <p className="text-sm text-gray-600">
                  <strong className="text-error">Message not sent.</strong> {statusMessage}{' '}
                  You can also email us at{' '}
                  <a href={`mailto:${SITE.email}`} className="text-orange hover:underline">{SITE.email}</a>.
                </p>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
              disabled={isLoading}
              aria-disabled={isLoading}
            >
              {isLoading ? 'Sending…' : 'Send Message'}
            </button>
          </fieldset>
        </form>
      ) : (
        <div className="alert-success" ref={successRef} tabIndex={-1}>
          <p className="text-sm text-gray-600">
            <strong className="text-success">Message sent!</strong> Thank you for reaching out. We&apos;ll respond within 24–48 business hours.
          </p>
          <button
            type="button"
            className="text-sm text-orange hover:underline mt-2"
            onClick={() => { setStatus('idle'); setStatusMessage(''); }}
          >
            Send another message
          </button>
        </div>
      )}
    </div>
  );
}

export function ContactSidebar() {
  return (
    <aside className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-navy mb-3">Contact Information</h3>
        <div className="bg-white rounded-xl p-5 border border-gray-100 space-y-4">
          {[
            { icon: '✉', label: 'Email', value: <a href={`mailto:${SITE.email}`} className="text-orange hover:underline">{SITE.email}</a> },
            { icon: '🕐', label: 'Business Hours', value: 'Monday – Friday, 9 AM – 5 PM' },
            { icon: '⏱', label: 'Response Time', value: 'Usually within 24–48 hours' },
          ].map((item) => (
            <div key={item.label} className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-orange-light text-orange flex items-center justify-center text-sm shrink-0">{item.icon}</div>
              <div>
                <div className="text-xs font-semibold text-navy">{item.label}</div>
                <div className="text-sm text-gray-600">{item.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-navy mb-3">What Can We Help With?</h3>
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <ul className="space-y-2.5">
            {['Calculator suggestions and feature requests', 'Bug reports and technical issues', 'Partnership and collaboration inquiries', 'Advertising and sponsorship opportunities', 'Website feedback and improvements', 'General questions and support'].map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-sm text-gray-600">
                <span className="w-1.5 h-1.5 rounded-full bg-orange shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold text-navy mb-2">Follow Us</h3>
        <p className="text-sm text-gray-400 mb-3">Stay updated on new calculators and features.</p>
        <div className="flex gap-2.5">
          {[
            { label: 'Facebook', href: SITE.social.facebook, text: 'FB' },
            { label: 'Instagram', href: SITE.social.instagram, text: 'IG' },
            { label: 'LinkedIn', href: SITE.social.linkedin, text: 'LI' },
          ].map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
              className="w-10 h-10 rounded-lg border border-gray-100 flex items-center justify-center text-sm font-semibold text-gray-400 hover:border-orange hover:text-orange hover:bg-orange-light transition-colors">
              {s.text}
            </a>
          ))}
        </div>
      </div>
    </aside>
  );
}
