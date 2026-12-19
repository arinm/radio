import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/ThemeProvider';
import { PlayerProvider } from '@/components/PlayerContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { MiniPlayer } from '@/components/MiniPlayer';
import { ConsentBanner } from '@/components/ConsentBanner';
import { InstallBanner } from '@/components/InstallBanner';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';
import { AnalyticsWrapper } from '@/components/AnalyticsWrapper';
import { SITE_NAME, SITE_URL, SITE_DESCRIPTION, DEFAULT_LANGUAGE } from '@/lib/constants';
import { DEFAULT_OG_IMAGE, homeTitle } from '@/lib/seo';
import { INSTALL_PROMPT_SCRIPT } from '@/lib/install-prompt';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: homeTitle(),
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'radio online',
    'radio românia',
    'radio live',
    'ascultă radio',
    'posturi radio românia',
    'radio online românia',
    'muzică online',
    'radio streaming',
    'radio online gratis',
    'radio românesc live',
    'radio bucurești',
    'radio cluj',
    'radio timișoara',
    'radio iași',
    'radio pop',
    'radio rock',
    'radio manele',
    'radio muzică populară',
    'radio dance',
    'radio știri',
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  openGraph: {
    type: 'website',
    locale: 'ro_RO',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: homeTitle(),
    description: SITE_DESCRIPTION,
    images: [
      {
        ...DEFAULT_OG_IMAGE,
        alt: `${SITE_NAME} - Radio Online România`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: homeTitle(),
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  // NOTE: no `alternates.canonical` here on purpose. A canonical in the root
  // layout is inherited by every child route that doesn't set its own, which
  // risks silently canonicalising new pages to the homepage. Each page sets its
  // own canonical; the homepage sets it in app/page.tsx.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: 'default',
  },
  icons: {
    icon: [
      { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={DEFAULT_LANGUAGE.split('-')[0]} className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Catches Chrome's install prompt before hydration (it fires once, early) */}
        <script id="install-prompt" dangerouslySetInnerHTML={{ __html: INSTALL_PROMPT_SCRIPT }} />
      </head>
      <body className="bg-background text-foreground min-h-screen font-sans antialiased">
        <ThemeProvider>
          <PlayerProvider>
            <div className="flex min-h-screen flex-col">
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
              <MiniPlayer />
            </div>
            <ConsentBanner />
            {/* Mobile only, once the cookie choice is made (accept or necessary only) */}
            <InstallBanner />
            <ServiceWorkerRegister />
            <AnalyticsWrapper />
          </PlayerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
