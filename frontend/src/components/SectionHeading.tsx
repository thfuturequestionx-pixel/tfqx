import Link from 'next/link';

/** Classes for a large glass block that slides in (sections, step rows, panels). */
export const GLASS_PANEL = 'reveal glass rounded-3xl border border-[var(--border)] p-6 sm:p-10';

const moreLinkCls =
  'rounded-full bg-[var(--background)]/80 px-3 py-1 text-sm font-medium text-[var(--accent-start)] hover:opacity-80';

/**
 * The head of a page section: a small uppercase eyebrow, the h2 and, on the right, an optional
 * "more" link. The h2 carries `id` for the section's aria-labelledby.
 */
export default function SectionHeading({
  id,
  eyebrow,
  title,
  more,
  className = '',
}: {
  id: string;
  eyebrow: string;
  title: React.ReactNode;
  more?: { label: string; href: string };
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-3 ${className}`}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="mt-2 text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
          {title}
        </h2>
      </div>
      {more && (
        <Link href={more.href} className={moreLinkCls}>
          {more.label}
        </Link>
      )}
    </div>
  );
}
