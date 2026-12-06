import type { ReactNode } from 'react';

/**
 * The badge + h1 + intro block at the top of a page, in the site's existing style.
 * Content stays visible without JavaScript: motion-in is a CSS animation that only runs
 * when the visitor has not asked for reduced motion.
 */
export default function PageHeader({
  badge,
  title,
  intro,
}: {
  badge: string;
  /** The page's only h1. Wrap a word in <span className="text-gradient"> for the accent. */
  title: ReactNode;
  intro?: ReactNode;
}) {
  return (
    <>
      <span className="motion-in inline-block rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-start)]">
        {badge}
      </span>
      <h1
        style={{ '--delay': '0.1s' } as React.CSSProperties}
        className="motion-in mt-6 max-w-3xl text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-5xl"
      >
        {title}
      </h1>
      {intro && (
        <p
          style={{ '--delay': '0.2s' } as React.CSSProperties}
          className="motion-in mt-4 max-w-2xl text-base text-[var(--muted)] sm:text-lg"
        >
          {intro}
        </p>
      )}
    </>
  );
}
