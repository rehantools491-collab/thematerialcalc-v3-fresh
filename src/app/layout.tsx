import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ChatLauncher from '@/components/chat/ChatLauncher';
import '@/styles/globals.css';
import { OG_IMAGE } from '@/lib/constants';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.thematerialcalc.com'),
  title: { default: 'MaterialCalc — Free Construction Calculators', template: '%s | MaterialCalc' },
  description: 'Free construction calculators for homeowners, DIYers, and contractors. Calculate concrete volume, cost, and materials instantly.',
  openGraph: {
    siteName: 'MaterialCalc',
    type: 'website',
    locale: 'en_US',
    images: [OG_IMAGE],
  },
  twitter: { card: 'summary_large_image', images: [{ url: OG_IMAGE.url, alt: OG_IMAGE.alt }] },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        {/* Chatbot testing preview: only built in when NEXT_PUBLIC_CHAT_ENABLED=true (Vercel Preview only) */}
        {process.env.NEXT_PUBLIC_CHAT_ENABLED === 'true' && <ChatLauncher />}
      </body>
    </html>
  );
}
