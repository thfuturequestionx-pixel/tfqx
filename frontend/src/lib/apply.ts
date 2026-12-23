import type { Loaded, Opening } from '@/lib/api';

/**
 * The default application form, used for any opening that has no apply_url of its own.
 * Change the link here to point somewhere else.
 */
export const APPLY_URL = 'https://forms.gle/ZbYXLnrQ3euNdYRk7';

/** Where to apply for an opening: its own form if set, otherwise the default one. */
export const applyUrlFor = (opening: Pick<Opening, 'apply_url'>) => opening.apply_url || APPLY_URL;

export type StudentCta = { label: string; href: string; external?: boolean; srLabel?: string };

/** Shown beside "See current openings" when the openings loaded and none is open. */
export const NO_OPENINGS_NOTE = 'No openings are open right now. Check back soon.';

const APPLY_CTA: StudentCta = {
  label: 'Apply to join',
  href: APPLY_URL,
  external: true,
  srLabel: '(opens the application form in a new tab)',
};
const OPENINGS_CTA: StudentCta = { label: 'See current openings', href: '/openings' };

/**
 * The students' main button on Home and /join, from the open openings (the API lists only open ones):
 *  - at least one open: "Apply to join" (the default form)
 *  - loaded, none open: "See current openings" plus NO_OPENINGS_NOTE (never promise a form)
 *  - couldn't load (backend asleep): "See current openings" without the note (don't guess)
 */
export function studentCta(openings: Loaded<unknown[]>): {
  state: 'open' | 'none' | 'unknown';
  cta: StudentCta;
  note: string | null;
} {
  if (!openings.ok) return { state: 'unknown', cta: OPENINGS_CTA, note: null };
  if (openings.items.length > 0) return { state: 'open', cta: APPLY_CTA, note: null };
  return { state: 'none', cta: OPENINGS_CTA, note: NO_OPENINGS_NOTE };
}

/** "12 January 2027" for a YYYY-MM-DD date (read as UTC, so it never shifts a day). */
export function formatDeadline(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
