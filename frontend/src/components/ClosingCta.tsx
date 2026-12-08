import Link from 'next/link';
import { START_PROJECT_HREF } from '@/lib/site';

/**
 * Two-button closing call to action: a full-width band on the panel surface at the end of the page.
 * Heading from docs/website-content.md (Home → closing section). Other pages use StartProjectCta.
 */
export default function ClosingCta({ className = 'mt-24' }: { className?: string }) {
  return (
    <section aria-labelledby="closing-cta" className={`${className} border-y border-[var(--border)] bg-[var(--panel)] backdrop-blur-sm`}>
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-16">
        <div className="max-w-2xl">
          <h2 id="closing-cta" className="text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
            Have a business question? Let&apos;s work on it.
          </h2>
          {/* The document gives the heading only; this line restates its two audiences (startups, students). */}
          <p className="mt-3 text-base text-[var(--muted)] sm:text-lg">
            Start a project with TFQX, or join the student teams that work on them.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row lg:shrink-0">
          <Link
            href={START_PROJECT_HREF}
            className="w-full rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-center text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90 sm:w-auto"
          >
            Start a project
          </Link>
          <Link
            href="/join"
            className="w-full rounded-full border border-[var(--border)] bg-[var(--background)]/40 px-6 py-3 text-center text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40 sm:w-auto"
          >
            Join the team
          </Link>
        </div>
      </div>
    </section>
  );
}
