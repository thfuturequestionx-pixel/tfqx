import type { ReactNode } from 'react';

/** Shared layout for /privacy, /terms and /disclaimer: one h1, a "Last updated" line, then sections. */
export default function LegalPage({
  title,
  lastUpdated,
  intro,
  children,
}: {
  title: string;
  /** Human-readable date, e.g. "5 December 2026" */
  lastUpdated: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <span className="motion-in inline-block rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-start)]">
        Legal
      </span>
      <h1
        style={{ '--delay': '0.1s' } as React.CSSProperties}
        className="motion-in mt-6 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl"
      >
        {title}
      </h1>
      <p style={{ '--delay': '0.15s' } as React.CSSProperties} className="motion-in mt-3 text-sm text-[var(--muted)]">
        Last updated: {lastUpdated}
      </p>
      {intro && (
        <p style={{ '--delay': '0.2s' } as React.CSSProperties} className="motion-in mt-8 text-base leading-relaxed text-[var(--foreground)] sm:text-lg">
          {intro}
        </p>
      )}
      <div className="mt-10 space-y-10 text-base leading-relaxed text-[var(--foreground)]/90">{children}</div>
    </article>
  );
}

/** One titled section of a legal page. */
export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-semibold text-[var(--foreground)]">{title}</h2>
      <div className="mt-3 space-y-3 [&_a]:font-medium [&_a]:text-[var(--accent-start)] [&_a:hover]:underline [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}
