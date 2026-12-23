import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Step } from '@/lib/services';

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

type Cta = { label: string; href: string; external?: boolean; srLabel?: string };

/**
 * A numbered route: who it is for, how many steps, the steps side by side (stacked on phones)
 * joined by a thin line, then the row's own button. Rendered as an <ol> with role="list" (some
 * screen readers drop list semantics when list markers are hidden); each step also says
 * "Step n of N" to screen readers, because the circled number is decorative.
 */
export default function StepRow({
  id,
  audience,
  steps,
  cta,
  note,
  headingLevel = 'h3',
  details,
  className = '',
}: {
  id: string;
  /** Who the row is for, e.g. "For startups" (shown as a small uppercase label) */
  audience: string;
  steps: Step[];
  cta?: Cta;
  /** Optional short line under the button (e.g. "No openings are open right now.") */
  note?: string | null;
  /** Level of the audience label; step titles are one level below */
  headingLevel?: 'h2' | 'h3';
  /** Optional extra content per step (e.g. detail blocks), shown under its description */
  details?: (step: Step, index: number) => ReactNode;
  className?: string;
}) {
  const Label = headingLevel;
  const StepTitle = headingLevel === 'h2' ? 'h3' : 'h4';
  const count = NUMBER_WORDS[steps.length] ?? String(steps.length);

  return (
    <div className={className}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <Label id={id} className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-start)]">
          {audience}
        </Label>
        <p className="text-sm text-[var(--muted)]">{count.charAt(0).toUpperCase() + count.slice(1)} steps</p>
      </div>

      <ol role="list" aria-labelledby={id} className="mt-6 grid list-none gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {steps.map((step, i) => (
          <li key={step.title} className="relative flex items-center gap-4 sm:block">
            {/* Connecting line to the next circle (wide screens only) */}
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute left-14 top-6 hidden h-px bg-[var(--border)] lg:block"
                style={{ right: '-2rem' }}
              />
            )}
            <span
              aria-hidden="true"
              className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[var(--accent-start)] glass text-base font-bold text-[var(--foreground)]"
            >
              {i + 1}
            </span>
            <div className="min-w-0">
            <StepTitle className="text-lg font-semibold text-[var(--foreground)] sm:mt-4">
              <span className="sr-only">
                Step {i + 1} of {steps.length}:{' '}
              </span>
              {step.title}
            </StepTitle>
            {step.description && <p className="mt-1 text-sm text-[var(--muted)]">{step.description}</p>}
            {details?.(step, i)}
            </div>
          </li>
        ))}
      </ol>

      {cta && (
        <div className="mt-8">
          {cta.external ? (
            <a
              href={cta.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
            >
              {cta.label}
              <span className="sr-only"> {cta.srLabel ?? '(opens in a new tab)'}</span>
            </a>
          ) : (
            <Link
              href={cta.href}
              className="inline-flex rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
            >
              {cta.label}
            </Link>
          )}
          {note && <p className="mt-3 text-sm text-[var(--muted)]">{note}</p>}
        </div>
      )}
    </div>
  );
}
