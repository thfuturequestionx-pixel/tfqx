'use client';

import { useMemo, useRef, useState, type FormEvent } from 'react';
import ReportCard from '@/components/ReportCard';
import type { Project } from '@/lib/api';
import { filterReports, sortReports, toReportSort, type ReportSort } from '@/lib/reports';

const ALL = '';

const SORTS: { value: ReportSort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
];

const chipCls = (active: boolean) =>
  `rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
    active
      ? 'border-transparent bg-[var(--foreground)] text-[var(--background)]'
      : 'glass-field text-[var(--foreground)] hover:border-[var(--accent-start)]/60'
  }`;

/** Keep ?q=, ?category= and ?sort= in the address bar in step with the archive, so views can be shared. */
function syncUrl(query: string, category: string, sort: ReportSort) {
  const url = new URL(window.location.href);
  const q = query.trim();
  if (q) url.searchParams.set('q', q);
  else url.searchParams.delete('q');
  if (category) url.searchParams.set('category', category);
  else url.searchParams.delete('category');
  if (sort === 'oldest') url.searchParams.set('sort', sort);
  else url.searchParams.delete('sort');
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
  initialSort,
}: {
  reports: Project[];
  initialQuery: string;
  initialCategory: string;
  initialSort: ReportSort;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<ReportSort>(initialSort);
  const searchRef = useRef<HTMLInputElement>(null);

  // Chip counts cover all reports (not narrowed by the search), so chips don't jump while typing
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of reports) m.set(r.category, (m.get(r.category) ?? 0) + 1);
    return m;
  }, [reports]);
  const categories = useMemo(() => [...counts.keys()].sort(), [counts]);
  const visible = useMemo(
    () => sortReports(filterReports(reports, query, category), sort),
    [reports, query, category, sort],
  );
  const filtered = !!query.trim() || !!category;

  function update(next: { query?: string; category?: string; sort?: ReportSort }) {
    const q = next.query ?? query;
    const c = next.category ?? category;
    const s = next.sort ?? sort;
    setQuery(q);
    setCategory(c);
    setSort(s);
    syncUrl(q, c, s);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    // With JavaScript, filtering is instant; chips, sort buttons and Enter don't reload the page
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (submitter?.name === 'category') update({ category: submitter.value });
    else if (submitter?.name === 'sort') update({ sort: toReportSort(submitter.value) });
    else update({});
  }

  function clearAll() {
    update({ query: '', category: ALL });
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
          <div className="mt-2 flex gap-2">
            <input
              ref={searchRef}
              id="reports-search"
              type="search"
              name="q"
              value={query}
              onChange={(e) => update({ query: e.target.value })}
              placeholder="Title, topic or contributor"
              autoComplete="off"
              className="glass-field w-full rounded-full px-5 py-3 text-base text-[var(--foreground)] placeholder:text-[var(--muted)]/80"
            />
            {/* The form's first submit button, so Enter in the search box searches instead of
                "pressing" the first chip (which would reset the area filter) */}
            <button
              type="submit"
              className="rounded-full border border-[var(--border)] glass-field px-5 py-3 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/60 shrink-0"
            >
              Search
            </button>
          </div>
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
                {c || 'All'} <span className="opacity-70">({c ? counts.get(c) : reports.length})</span>
              </button>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-labelledby="reports-sort-label">
          <span id="reports-sort-label" className="mr-1 text-sm font-medium text-[var(--foreground)]">
            Sort by date
          </span>
          {SORTS.map((s) => (
            <button
              key={s.value}
              type="submit"
              name="sort"
              value={s.value}
              aria-pressed={sort === s.value}
              className={chipCls(sort === s.value)}
            >
              {s.label}
            </button>
          ))}
        </div>
        {/* Without JavaScript only the clicked button's own value is sent, so these carry the other
            choice along. They come after the buttons: the server reads the first value of each name. */}
        <input type="hidden" name="category" value={category} />
        <input type="hidden" name="sort" value={sort} />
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
          {!filtered && sort === 'newest' ? (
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
