import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

/**
 * Shown for any address that does not exist (and for notFound() in detail pages).
 * data-no-sticky-bar hides the sticky bottom bar here (see globals.css).
 */
export default function NotFound() {
  return (
    <section data-no-sticky-bar className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <PageHeader
        badge="404"
        title={
          <>
            Page not <span className="text-gradient">found</span>
          </>
        }
        intro="The page you were looking for does not exist or has moved."
      />
      <div style={{ '--delay': '0.3s' } as React.CSSProperties} className="motion-in mt-8 flex flex-wrap gap-4">
        <Link
          href="/"
          className="rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
        >
          Go to the home page
        </Link>
        <Link
          href="/work"
          className="rounded-full border border-[var(--border)] px-6 py-3 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40"
        >
          Explore our work
        </Link>
      </div>
    </section>
  );
}
