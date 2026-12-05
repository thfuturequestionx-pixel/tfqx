import type { Opening } from '@/lib/api';

/**
 * The default application form, used for any opening that has no apply_url of its own.
 * Change the link here to point somewhere else.
 */
export const APPLY_URL = 'https://forms.gle/ZbYXLnrQ3euNdYRk7';

/** Where to apply for an opening: its own form if set, otherwise the default one. */
export const applyUrlFor = (opening: Pick<Opening, 'apply_url'>) => opening.apply_url || APPLY_URL;

/** "12 January 2027" for a YYYY-MM-DD date (read as UTC, so it never shifts a day). */
export function formatDeadline(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
