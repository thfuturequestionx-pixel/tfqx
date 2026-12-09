'use client';

import { useMemo, useRef, useState, type FormEvent } from 'react';
import ReportCard from '@/components/ReportCard';
import type { Project } from '@/lib/api';

const ALL = '';

const chipCls = (active: boolean) =>
  `rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
    active
      ? 'border-transparent bg-[var(--foreground)] text-[var(--background)]'
      : 'glass-field text-[var(--foreground)] hover:border-[var(--accent-start)]/60'
  }`;

/** Reports matching the search text (title, summary, tags, contributors) and area. */
export function filterReports(reports: Project[], query: string, category: string): Project[] {
  const q = query.trim().toLowerCase();
  return reports.filter((r) => {
    if (category && r.category !== category) return false;
    if (!q) return true;
    return [r.title, r.summary, r.author_name, ...r.tags, ...r.members].some((x) => x?.toLowerCase().includes(q));
  });
}

/** Keep ?category= in the address bar in step with the filter, so filtered views can be shared. */
function syncUrl(category: string) {
  const url = new URL(window.location.href);
  url.searchParams.delete('q');
  if (category) url.searchParams.set('category', category);
  else url.searchParams.delete('category');
  window.history.replaceState(window.history.state, '', url);
}

/**
 * The Capital Forum report archive: search, area chips, a live count and the report cards (newest
 * first; the newest is larger while no filter is on). The caller hides it when there are no
 * reports at all.
 *
 * Progressive enhancement, as on /openings: a plain GET form (chips are submit buttons named
 * "category", the search box is "q"), so it filters through the server without JavaScript; with
 * JavaScript, filtering is instant.
 */
export default function ReportsArchive({
  reports,
  initialQuery,
  initialCategory,
}: {
  reports: Project[];
  initialQuery: string;
  initialCategory: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const searchRef = useRef<HTMLInputElement>(null);

  const categories = useMemo(() => [...new Set(reports.map((r) => r.category))].sort(), [reports]);
  const visible = useMemo(() => filterReports(reports, query, category), [reports, query, category]);
  const filtered = !!query.trim() || !!category;

  function choose(next: string) {
    setCategory(next);
    syncUrl(next);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (submitter?.name === 'category') choose(submitter.value);
  }

  function clearAll() {
    setQuery('');
    choose(ALL);
    searchRef.current?.focus();
  }

  const [first, ...rest] = visible;

  return (
    <div>
      <form
        action="/capital-forum#reports"
        method="get"
        role="search"
        aria-label="Search and filter reports"
        onSubmit={onSubmit}
        className="glass space-y-5 rounded-2xl border border-[var(--border)] p-5 sm:p-6"
      >
        <div>
          <label htmlFor="reports-search" className="block text-sm font-medium text-[var(--foreground)]">
            Search reports
          </label>
          <input
            ref={searchRef}
            id="reports-search"
            type="search"
            name="q"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, topic or contributor"
            autoComplete="off"
            className="glass-field mt-2 w-full rounded-full px-5 py-3 text-base text-[var(--foreground)] placeholder:text-[var(--muted)]/80"
          />
        </div>
        {categories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-labelledby="reports-filter-label">
            <span id="reports-filter-label" className="mr-1 text-sm font-medium text-[var(--foreground)]">
              Filter by area
            </span>
            {[ALL, ...categories].map((c) => (
              <button
                key={c || 'all'}
                type="submit"
                name="category"
                value={c}
                aria-pressed={category === c}
                className={chipCls(category === c)}
              >
                {c || 'All'}
              </button>
            ))}
          </div>
        )}
      </form>

      <p aria-live="polite" className="mt-8 text-sm text-[var(--muted)]">
        {visible.length} {visible.length === 1 ? 'report' : 'reports'}
        {category ? ` in ${category}` : ''}
      </p>

      {visible.length === 0 ? (
        <div className="glass mt-4 rounded-2xl border border-[var(--border)] px-6 py-10 text-center">
          <p className="font-medium text-[var(--foreground)]">No reports match your search.</p>
          <button
            type="button"
            onClick={clearAll}
            className="glass-field mt-5 rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold text-[var(--foreground)]"
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <>
          {!filtered ? (
            <>
              <ReportCard report={first} highlight className="reveal mt-4" />
              {rest.length > 0 && (
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((report) => (
                    <ReportCard key={report.id} report={report} className="reveal" />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((report) => (
                <ReportCard key={report.id} report={report} className="reveal" />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
