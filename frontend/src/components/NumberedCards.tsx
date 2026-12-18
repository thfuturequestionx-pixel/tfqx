/** A card with a number, a title and a paragraph (About: teams and approach; Join: why be a part). */
export type NumberedCard = { title: string; text: string };

/**
 * Numbered glass cards in an ordered list. The number is decorative (the list order carries it for
 * screen readers). `pad`: "01" style (two digits) or plain "1".
 */
export default function NumberedCards({
  items,
  cols,
  pad = true,
  className = '',
}: {
  items: NumberedCard[];
  /** Grid columns, e.g. "md:grid-cols-2" */
  cols: string;
  pad?: boolean;
  className?: string;
}) {
  return (
    <ol role="list" className={`grid gap-6 ${cols} ${className}`}>
      {items.map((item, i) => (
        <li key={item.title} className="reveal flex h-full flex-col rounded-2xl border border-[var(--border)] glass p-6 sm:p-8">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] text-sm font-semibold text-[var(--accent-start)]"
          >
            {pad ? String(i + 1).padStart(2, '0') : i + 1}
          </span>
          <h3 className="mt-5 text-lg font-semibold text-[var(--foreground)] sm:text-xl">{item.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">{item.text}</p>
        </li>
      ))}
    </ol>
  );
}
