import type { Opening } from '@/lib/api';
import { formatDeadline } from '@/lib/apply';

const chipCls = 'rounded-full border border-[var(--border)] bg-[var(--panel)] px-3 py-1 text-[var(--foreground)] backdrop-blur-sm';
const accentChipCls =
  'rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] px-3 py-1 text-[var(--foreground)]';

/**
 * The short facts about an opening, as chips: details, team size, deadline (with "Closing soon"),
 * then the skills needed. Every item only when set. Deadlines count through the end of the day in
 * India time; the API works out deadline_passed and closing_soon.
 */
export default function OpeningFacts({
  opening,
  details,
  className = '',
}: {
  opening: Opening;
  /** Short facts such as eligibility, commitment and duration, in display order */
  details: string[];
  className?: string;
}) {
  const facts = details.filter(Boolean);
  const hasChips = facts.length > 0 || opening.team_size || opening.deadline;
  if (!hasChips && opening.skills.length === 0) return null;

  return (
    <div className={className}>
      {hasChips && (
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
