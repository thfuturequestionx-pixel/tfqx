import Link from 'next/link';
import { START_PROJECT_HREF } from '@/lib/site';

/** Closing call to action. Wording from docs/website-content.md (Home, closing section). */
export default function StartProjectCta() {
  return (
    <section aria-labelledby="start-project-cta" className="mt-24">
      <div className="reveal flex flex-col items-start gap-6 rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[var(--accent-soft)] to-transparent p-8 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <h2 id="start-project-cta" className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">
          Have a business question? Let&apos;s work on it.
        </h2>
        <Link
          href={START_PROJECT_HREF}
          className="shrink-0 rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
        >
          Start a project
        </Link>
      </div>
    </section>
  );
}
