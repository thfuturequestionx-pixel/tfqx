import type { Opening, OpeningKind } from '@/lib/api';

/** The type filter on /openings: "all", or one opening kind (?type=project / ?type=role). */
export type OpeningTypeFilter = 'all' | OpeningKind;

/** ?type= value from the URL; anything unknown or missing means "all". */
export function toTypeFilter(value: string | string[] | undefined): OpeningTypeFilter {
  return value === 'project' || value === 'role' ? value : 'all';
}

/** Label shown above an opening's title when it has no team/group. */
export const OPENING_KIND_LABEL: Record<OpeningKind, string> = { project: 'Project opening', role: 'Role' };

/**
 * Search and type filter, combined with AND. The search is case-insensitive and matches the title,
 * summary, team/group and skills. Used by the server (initial render, no-JS) and the browser, so
 * both always agree. Keeps the API's order.
 */
export function filterOpenings(openings: Opening[], query: string, type: OpeningTypeFilter): Opening[] {
  const q = query.trim().toLowerCase();
  return openings.filter(
    (o) =>
      (type === 'all' || o.kind === type) &&
      (q === '' || [o.title, o.summary, o.group, ...o.skills].some((v) => v.toLowerCase().includes(q))),
  );
}

/** "1 position open" / "3 positions open" (label only; the number is shown separately). */
export const positionsLabel = (n: number) => (n === 1 ? 'position open' : 'positions open');
