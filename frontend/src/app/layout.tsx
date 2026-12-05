import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'TFQX | Student-led Strategy & Analytics Lab',
    template: '%s | TFQX',
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { siteName: SITE_NAME, type: 'website', description: SITE_DESCRIPTION },
};

/**
 * Runs before the first paint.
 * - Adds the `js` class, so CSS can tell JavaScript is available (used by TypeWriter).
 * - Dark is the default (see globals.css); this only switches to light when the visitor chose
 *   it earlier with the header toggle. Keep the storage key in step with THEME_STORAGE_KEY in
 *   components/Header.tsx.
 */
const themeScript = `document.documentElement.classList.add('js');try{if(localStorage.getItem('tfqx-theme')==='light'){document.documentElement.classList.add('light')}}catch(e){}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: the theme script may add a class before React hydrates
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${inter.className} relative min-h-screen antialiased`}>
        <div className="relative z-10 flex min-h-screen flex-col">
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
