'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { JOIN_LINK, START_PROJECT_HREF, STICKY_BAR_LINE } from '@/lib/site';

/** Keep in step with the inline script in app/layout.tsx. */
export const BAR_STORAGE_KEY = 'tfqx-bar-dismissed';

/** Pages where the bar would only get in the way. The 404 page hides it with data-no-sticky-bar. */
const hiddenOn = (pathname: string | null) =>
  !!pathname && (pathname === '/contact' || pathname === '/host' || pathname.startsWith('/host/'));

/**
 * Slim bar fixed to the bottom of the screen: a short line, "Start a project" and "Join", and a
 * close button. Closing it is remembered for the browser session. Showing, hiding and the page's
 * bottom padding are all done in CSS (globals.css, "Sticky bottom bar"), so a closed bar never
 * flashes on reload.
 */
export default function StickyBar() {
  const pathname = usePathname();
  if (hiddenOn(pathname)) return null;

  function dismiss() {
    document.documentElement.classList.add('bar-dismissed');
    try {
      sessionStorage.setItem(BAR_STORAGE_KEY, '1');
    } catch {
      // Storage can be blocked; the bar still closes for this page view.
    }
    // The button disappears with the bar, so move focus somewhere sensible
    document.getElementById('main')?.focus({ preventScroll: true });
  }

  return (
    <div role="region" aria-label="Start a project or join TFQX" className="sticky-bar glass-strong border-t border-[var(--border)]">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <p className="hidden truncate text-sm font-medium text-[var(--foreground)] min-[440px]:block">{STICKY_BAR_LINE}</p>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <Link
            href={START_PROJECT_HREF}
            className="whitespace-nowrap rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-4 py-2 text-xs font-semibold text-[var(--background)] transition-opacity hover:opacity-90 sm:text-sm"
          >
            Start a project
          </Link>
          <Link
            href={JOIN_LINK.href}
            className="glass-field whitespace-nowrap rounded-full border border-[var(--border)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40 sm:text-sm"
          >
            {JOIN_LINK.label}
          </Link>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close this bar"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
