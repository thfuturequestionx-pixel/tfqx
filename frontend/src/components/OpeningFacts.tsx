import type { Opening } from '@/lib/api';
import { formatDeadline } from '@/lib/apply';

const chipCls = 'rounded-full border border-[var(--border)] bg-[var(--panel)] px-3 py-1 text-[var(--foreground)] backdrop-blur-sm';
const accentChipCls =
  'rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] px-3 py-1 text-[var(--foreground)]';
const closingSoonCls = 'rounded-full bg-[var(--foreground)] px-2.5 py-0.5 text-xs font-semibold text-[var(--background)]';

/** The closing-date wording, e.g. "Apply by 13 December 2026 (end of day, India time)". */
export function deadlineNote(opening: Pick<Opening, 'deadline' | 'deadline_passed'>): string | null {
  if (!opening.deadline) return null;
  return `${opening.deadline_passed ? 'Deadline was' : 'Apply by'} ${formatDeadline(opening.deadline)} (end of day, India time)`;
}

/**
 * The short facts about an opening: details, team size, deadline (with "Closing soon"), then the
 * skills needed. Every item only when set. Deadlines count through the end of the day in India
 * time; the API works out deadline_passed and closing_soon.
 *
 * variant "chips" (the opening's own page): rounded chips.
 * variant "row" (the /openings list): plain text separated by thin vertical dividers on wider
 * screens, one per line on phones.
 */
export default function OpeningFacts({
  opening,
  details,
  variant = 'chips',
  className = '',
}: {
  opening: Opening;
  /** Short facts such as eligibility, commitment and duration, in display order */
  details: string[];
  variant?: 'chips' | 'row';
  className?: string;
}) {
  const facts = details.filter(Boolean);
  const hasFacts = facts.length > 0 || opening.team_size || opening.deadline;
  if (!hasFacts && opening.skills.length === 0) return null;

  if (variant === 'row') {
    const items: React.ReactNode[] = [...facts];
    if (opening.team_size) items.push(`Team size: ${opening.team_size}`);
    if (opening.deadline) {
      items.push(
        <span className="inline-flex flex-wrap items-center gap-2">
          {opening.deadline_passed ? 'Deadline was' : 'Deadline:'} {formatDeadline(opening.deadline)}
          {opening.closing_soon && <span className={closingSoonCls}>Closing soon</span>}
        </span>,
      );
    }
    return (
      <div className={className}>
        {items.length > 0 && (
          <ul className="flex flex-col gap-1 text-sm text-[var(--foreground)] sm:flex-row sm:flex-wrap sm:items-center sm:gap-y-1">
            {items.map((item, i) => (
              <li
                key={i}
                className="sm:border-l sm:border-[var(--border)] sm:px-3 sm:first:border-l-0 sm:first:pl-0"
              >
                {item}
              </li>
            ))}
          </ul>
        )}
        {opening.skills.length > 0 && (
          <p className="mt-2 text-sm text-[var(--muted)]">
            <span className="font-medium text-[var(--foreground)]">Skills needed: </span>
            {opening.skills.join(', ')}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      {hasFacts && (
        <ul className="flex flex-wrap gap-2 text-sm">
          {facts.map((fact) => (
            <li key={fact} className={chipCls}>
              {fact}
            </li>
          ))}
          {opening.team_size && <li className={chipCls}>Team size: {opening.team_size}</li>}
          {opening.deadline && (
            <li className={accentChipCls}>
              {opening.deadline_passed ? 'Deadline was' : 'Apply by'} {formatDeadline(opening.deadline)}
              <span className="text-[var(--muted)]"> (end of day, India time)</span>
            </li>
          )}
          {opening.closing_soon && (
            <li className="rounded-full bg-[var(--foreground)] px-3 py-1 font-semibold text-[var(--background)]">
              Closing soon
            </li>
          )}
        </ul>
      )}
      {opening.skills.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-[var(--foreground)]">Skills needed:</span>
          <ul className="flex flex-wrap gap-1.5" aria-label="Skills needed">
            {opening.skills.map((skill) => (
              <li key={skill} className="rounded-full border border-[var(--border)] px-2.5 py-0.5 text-xs text-[var(--muted)]">
                {skill}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
