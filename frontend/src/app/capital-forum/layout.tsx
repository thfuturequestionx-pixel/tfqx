import { Bodoni_Moda, DM_Sans } from 'next/font/google';

/*
 * Capital Forum fonts, loaded for /capital-forum routes only (the rest of the site keeps Inter and
 * Playfair Display). DM Sans is the deck's body font; it is a variable font, so one file per style
 * covers 400 and 700; the italic (pull lines) is a separate, non-preloaded face. The deck's headings use Roxborough CF Bold,
 * a paid font that needs a web licence; Bodoni Moda 700 is the closest free match. To swap in the
 * real font later, point --font-cf-display at it here.
 */
const cfBody = DM_Sans({ subsets: ['latin'], variable: '--font-cf-body' });
// The italic is only used by the pull lines further down the page, so it is not preloaded
const cfItalic = DM_Sans({ subsets: ['latin'], style: 'italic', preload: false, variable: '--font-cf-italic' });
const cfDisplay = Bodoni_Moda({ subsets: ['latin'], weight: ['700'], variable: '--font-cf-display' });

export default function CapitalForumLayout({ children }: { children: React.ReactNode }) {
  // .cf-theme (globals.css) switches these pages to the deck's navy theme in both day and night mode
  return <div className={`cf-theme ${cfBody.variable} ${cfItalic.variable} ${cfDisplay.variable}`}>{children}</div>;
}
