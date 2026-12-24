import type { Metadata } from 'next';
import Breadcrumb from '@/components/layout/Breadcrumb';
import { SITE, OG_IMAGE } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'MaterialCalc\'s privacy policy. Learn how we handle your data, cookies, analytics, and your privacy rights when using our free construction calculators.',
  alternates: { canonical: '/privacy-policy/' },
  openGraph: { images: [OG_IMAGE], title: 'Privacy Policy — MaterialCalc', url: '/privacy-policy/' },
};

// The "AI Assistant" section and its date appear only while the chatbot is switched on
// (NEXT_PUBLIC_CHAT_ENABLED=true). With the chatbot off, this page is exactly as before.
const CHAT_ON = process.env.NEXT_PUBLIC_CHAT_ENABLED === 'true';
const AI_AFTER = 6; // after "Third-Party Services"
function withAi<T>(items: T[], ai: T): T[] {
  return CHAT_ON ? [...items.slice(0, AI_AFTER), ai, ...items.slice(AI_AFTER)] : items;
}

const AI_SECTION = (
  <>
    <p>Some pages offer the MaterialCalc Assistant, an optional AI chat feature that answers material questions using our calculators. It is a testing preview and may not be available to everyone.</p>
    <p><strong>What is sent.</strong> When you use the assistant, the message you type, the earlier messages in the same chat, and the address of the page you are on are sent to Google&apos;s Gemini API to produce a reply. Nothing is sent unless you open the assistant and send a message.</p>
    <p><strong>What we keep.</strong> MaterialCalc does not store your conversations. The chat stays only in your open browser tab and is cleared when you close or reload the page or press Clear. To prevent abuse, we keep a daily usage counter with our database provider (Upstash). It is linked to a one-way scrambled code made from your IP address, not to your IP address itself or your messages. The counter is deleted automatically within 2 days. Our application logs record only the type of error, never your messages or your IP address.</p>
    <p><strong>How Google uses your messages.</strong> The assistant uses Google&apos;s free Gemini API service. Under Google&apos;s terms, Google may use the messages and replies to improve its products, and human reviewers may read them. Please do not enter personal, confidential or sensitive information in the assistant. See the <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer" className="text-orange hover:underline">Gemini API Additional Terms of Service</a> and <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-orange hover:underline">Google&apos;s Privacy Policy</a>.</p>
    <p><strong>Where and who.</strong> The assistant is for adults aged 18 or over. It is not offered in the European Economic Area, Switzerland or the United Kingdom. We use the country that our hosting provider detects from your connection only to decide whether to show the assistant. We do not store it.</p>
    <p><strong>Estimates only.</strong> The assistant&apos;s figures come from our calculators and are estimates for planning. They do not replace plans, local building codes or advice from a qualified professional.</p>
  </>
);

export default function PrivacyPage() {
  return (
    <>
      <Breadcrumb items={[{ label: 'Privacy Policy' }]} />
      <section className="bg-white py-12 text-center">
        <div className="container-main">
          <h1 className="heading-1 mb-2">Privacy Policy</h1>
          <p className="text-sm text-gray-400">Last updated: {CHAT_ON ? 'December 24, 2026' : 'June 9, 2026'}</p>
        </div>
      </section>

      <section className="pb-16">
        <article className="max-w-content mx-auto px-6 prose-navy">
          <div className="alert-info mb-8">
            <p className="text-sm text-gray-600"><strong className="text-info">Summary:</strong> MaterialCalc is a free calculator website. We don&apos;t require accounts or store your calculations. We use Google Analytics to understand how our site is used and cookies to improve your experience. We never sell your personal data.</p>
          </div>

          {/* TOC */}
          <nav className="bg-gray-50 rounded-xl p-6 mb-8">
            <h2 className="text-base font-semibold text-navy mb-3">Table of Contents</h2>
            <ol className="list-decimal list-inside text-sm text-orange space-y-1.5">
              {withAi(['Information We Collect','How We Use Your Information','Cookies and Tracking','Google Analytics','Advertising','Third-Party Services','Data Retention','Your Rights','Children\'s Privacy','Changes to This Policy','Contact Us'], 'AI Assistant').map((t,i) => (
                <li key={i}><a href={`#section-${i+1}`} className="hover:underline">{t}</a></li>
              ))}
            </ol>
          </nav>

          {withAi([
            { id: 1, title: 'Information We Collect', content: (
              <>
                <h3 className="heading-3 mb-2 mt-4">Information You Provide</h3>
                <p>When you use the contact form on our website, we collect the information you voluntarily submit, which may include your name, email address, and the content of your message. This information is used solely to respond to your inquiry. Contact form submissions are delivered to us through Web3Forms, a third-party form service (see Third-Party Services below).</p>
                <h3 className="heading-3 mb-2 mt-4">Calculator Data</h3>
                <p>All calculations performed on MaterialCalc are processed entirely within your web browser. We do not collect, transmit, or store any dimensions, measurements, costs, or other values you enter into our calculators. Your project data stays on your device.</p>
                <h3 className="heading-3 mb-2 mt-4">Automatically Collected Information</h3>
                <p>When you visit MaterialCalc, certain information is collected automatically through cookies and similar technologies, including your anonymized IP address, browser type, device type, pages visited, time spent on pages, and geographic location at the country/city level.</p>
              </>
            )},
            { id: 2, title: 'How We Use Your Information', content: (
              <p>We use collected information to respond to contact form inquiries, understand how visitors use our website so we can improve our calculators, identify technical issues, analyze traffic patterns, and comply with legal obligations. We do not sell, rent, or share your personal information with third parties for marketing purposes.</p>
            )},
            { id: 3, title: 'Cookies and Tracking Technologies', content: (
              <>
                <p>MaterialCalc uses cookies to enhance your experience. <strong>Essential cookies</strong> enable basic features like page navigation and remembering your unit preference. <strong>Analytics cookies</strong> (Google Analytics) collect anonymized data about page views and traffic sources. <strong>Advertising cookies</strong> may be introduced in the future to support our free calculators — we will update this policy and provide consent mechanisms before that happens.</p>
                <p className="mt-3">You can control cookies through your browser settings. Disabling essential cookies may affect calculator functionality.</p>
              </>
            )},
            { id: 4, title: 'Google Analytics', content: (
              <p>MaterialCalc uses Google Analytics 4 (GA4) to understand how visitors use our website. We have enabled IP anonymization, do not use Google Signals or User-ID features, and do not link analytics data with other Google services. You can opt out by installing the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="text-orange hover:underline">Google Analytics Opt-out Browser Add-on</a>.</p>
            )},
            { id: 5, title: 'Advertising', content: (
              <p>MaterialCalc currently does not display third-party advertisements. We may introduce advertising in the future to support our free calculators. If advertising is introduced, we will update this privacy policy with detailed information about advertising partners, data collected, and how to manage your preferences. We will never display ads that interfere with calculator usability.</p>
            )},
            { id: 6, title: 'Third-Party Services', content: (
              <>
                <p>MaterialCalc uses Google Analytics (website analytics), Google Fonts (typography), and a hosting provider (standard server operations). Each service has its own privacy policy governing data handling.</p>
                <p className="mt-3"><strong>Contact form:</strong> Messages sent through our contact form are processed by Web3Forms, a third-party form service that receives your submission (your name, email address, selected topic, and message) and delivers it to us by email. To help block automated spam, the form also uses hCaptcha, a third-party verification service that may process information about your device and how you interact with the form. Web3Forms and hCaptcha each have their own privacy policies governing how they handle data.</p>
              </>
            )},
            { id: 7, title: 'Data Retention', content: (
              <p><strong>Contact form submissions</strong> are retained for up to 12 months. <strong>Analytics data</strong> is retained for 14 months, then automatically deleted. <strong>Calculator data</strong> is never retained — all calculations are performed in your browser and are not transmitted to our servers.</p>
            )},
            { id: 8, title: 'Your Rights', content: (
              <>
                <p>Depending on your location, you may have the right to access, correct, delete, restrict, or port your personal data, and to object to or withdraw consent for processing. To exercise these rights, contact us at <a href={`mailto:${SITE.email}`} className="text-orange hover:underline">{SITE.email}</a>. We will respond within 30 days.</p>
                <p className="mt-3"><strong>EEA residents:</strong> Our legal bases for processing are legitimate interest (analytics), consent (non-essential cookies), and contractual necessity (contact form). You may lodge a complaint with your local data protection authority.</p>
                <p className="mt-3"><strong>California residents:</strong> Under the CCPA, you have the right to know what personal information is collected, to delete it, and to opt out of its sale. MaterialCalc does not sell personal information.</p>
              </>
            )},
            { id: 9, title: 'Children\'s Privacy', content: (
              <p>MaterialCalc is not directed at children under 13. We do not knowingly collect personal information from children. If you believe we have inadvertently collected data from a child under 13, please contact us and we will promptly delete it.</p>
            )},
            { id: 10, title: 'Changes to This Policy', content: (
              <p>We may update this privacy policy to reflect changes in our practices or legal requirements. When we make material changes, we will update the &quot;Last updated&quot; date at the top. We encourage you to review this policy periodically.</p>
            )},
            { id: 11, title: 'Contact Us', content: (
              <p>If you have questions about this privacy policy, contact us at: <strong>MaterialCalc</strong> — Email: <a href={`mailto:${SITE.email}`} className="text-orange hover:underline">{SITE.email}</a> — Website: <a href={SITE.url} className="text-orange hover:underline">{SITE.domain}</a></p>
            )},
          ] as { id: number; title: string; content: React.ReactNode }[], { id: 0, title: 'AI Assistant', content: AI_SECTION }).map((section, i) => (
            <div key={section.title} id={`section-${i + 1}`} className="mb-8 pt-6 border-t border-gray-100 first:border-t-0 first:pt-0">
              <h2 className="heading-2 mb-3">{i + 1}. {section.title}</h2>
              <div className="text-base text-gray-600 leading-relaxed [&_p]:mb-3">{section.content}</div>
            </div>
          ))}
        </article>
      </section>
    </>
  );
}
