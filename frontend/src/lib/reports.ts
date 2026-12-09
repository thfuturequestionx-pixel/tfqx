import type { Project } from '@/lib/api';

/*
 * Capital Forum archive helpers, shared by the server page (reading ?q=, ?category=, ?sort=) and
 * the client archive (filtering as the visitor types). Plain functions: no 'use client'.
 */

export type ReportSort = 'newest' | 'oldest';
export const toReportSort = (v: string | undefined): ReportSort => (v === 'oldest' ? 'oldest' : 'newest');

/** Reports matching the search text (title, summary, tags, contributors) and area. */
export function filterReports(reports: Project[], query: string, category: string): Project[] {
  const q = query.trim().toLowerCase();
  return reports.filter((r) => {
    if (category && r.category !== category) return false;
    if (!q) return true;
    return [r.title, r.summary, r.author_name, ...r.tags, ...r.members].some((x) => x?.toLowerCase().includes(q));
  });
}

/** Reports arrive newest first (by publish date); "oldest" reverses them. */
export function sortReports(reports: Project[], sort: ReportSort): Project[] {
  return sort === 'oldest' ? [...reports].reverse() : reports;
}
