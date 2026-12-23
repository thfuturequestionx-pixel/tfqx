import type { Metadata } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RevealObserver from '@/components/RevealObserver';
import StickyBar from '@/components/StickyBar';
import { hasPublishedEvents } from '@/lib/events';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';

const inter = Inter({ subsets: ['latin'] });
// Serif display face for h1/h2 (see globals.css), weights 400-600
const playfair = Playfair_Display({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-display' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'TFQX | Strategy & Analytics Lab',
    template: '%s | TFQX',
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { siteName: SITE_NAME, type: 'website', description: SITE_DESCRIPTION },
};

/**
 * Runs before the first paint. Dark is the default (see globals.css); this only switches to
 * light when the visitor chose it earlier with the header toggle. Keep the storage key in step
 * with THEME_STORAGE_KEY in components/Header.tsx. It also hides the sticky bottom bar when the
 * visitor closed it earlier in this browser session (BAR_STORAGE_KEY in components/StickyBar.tsx).
 */
const themeScript = `try{var d=document.documentElement;if(localStorage.getItem('tfqx-theme')==='light'){d.classList.add('light')}if(sessionStorage.getItem('tfqx-bar-dismissed')==='1'){d.classList.add('bar-dismissed')}}catch(e){}`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Shown when a published event exists, and also when the API couldn't be reached, so a sleeping
  // backend never hides it (the /events page handles "nothing yet")
  const events = await hasPublishedEvents();
  const showEvents = !events.ok || events.items;
  return (
    // suppressHydrationWarning: the theme script may add a class before React hydrates
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${inter.className} ${playfair.variable} relative min-h-screen antialiased`}>
        <div className="relative z-10 flex min-h-screen flex-col">
          <Header showEvents={showEvents} />
          {/* tabIndex -1: focus lands here when the sticky bar is closed */}
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer showEvents={showEvents} />
          {/* Inside the same stacking layer as the header, so the open mobile menu (z-40) covers the bar (z-30) */}
          <StickyBar />
        </div>
        <RevealObserver />
      </body>
    </html>
  );
}
