'use client';

import Link from 'next/link';
import { useMemo, useRef, useState, type FormEvent } from 'react';
import OpeningFacts, { deadlineNote } from '@/components/OpeningFacts';
import { openingHref, type Opening } from '@/lib/api';
import { applyUrlFor } from '@/lib/apply';
import {
  OPENING_KIND_LABEL,
  filterOpenings,
  positionsLabel,
  type OpeningTypeFilter,
} from '@/lib/openings';

const CHIPS: { value: OpeningTypeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'project', label: 'Project openings' },
  { value: 'role', label: 'Roles' },
];

const chipCls = (active: boolean) =>
  `rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
    active
      ? 'border-transparent bg-[var(--foreground)] text-[var(--background)]'
      : 'glass-field text-[var(--foreground)] hover:border-[var(--accent-start)]/40'
  }`;

/** Keep ?type= in the address bar in step with the filter, so filtered views can be shared. */
function syncUrl(type: OpeningTypeFilter) {
  const url = new URL(window.location.href);
  url.searchParams.delete('q');
  if (type === 'all') url.searchParams.delete('type');
  else url.searchParams.set('type', type);
  window.history.replaceState(window.history.state, '', url);
}

/**
 * Search, type filter, live count and the list of openings on /openings.
 *
 * Progressive enhancement: the band is a plain GET form (chips are submit buttons named "type",
 * the search box is named "q"), so without JavaScript it still filters through the server. With
 * JavaScript the form is intercepted and filtering happens instantly in the browser.
 */
export default function OpeningsBrowser({
  openings,
  initialType,
  initialQuery,
}: {
  openings: Opening[];
  initialType: OpeningTypeFilter;
  initialQuery: string;
}) {
  const [type, setType] = useState<OpeningTypeFilter>(initialType);
  const [query, setQuery] = useState(initialQuery);
  const searchRef = useRef<HTMLInputElement>(null);

  const visible = useMemo(() => filterOpenings(openings, query, type), [openings, query, type]);
  // Chip counts are per type over all open openings (not narrowed by the search), so chips don't
  // disappear while typing.
  const counts: Record<OpeningTypeFilter, number> = {
    all: openings.length,
    project: openings.filter((o) => o.kind === 'project').length,
    role: openings.filter((o) => o.kind === 'role').length,
  };

  function choose(next: OpeningTypeFilter) {
    setType(next);
    syncUrl(next);
  }

  function clearAll() {
    setQuery('');
    choose('all');
    searchRef.current?.focus();
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    // With JavaScript, filtering is instant; a chip click or Enter in the search box does not reload
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (submitter?.name === 'type') choose(submitter.value as OpeningTypeFilter);
  }

  return (
    <>
      {/* Search and filter band: full width, on the theme's soft accent surface */}
      <div className="glass-strong mt-12">
        <form
          action="/openings"
          method="get"
          role="search"
          aria-label="Search and filter openings"
          onSubmit={onSubmit}
          className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-6 lg:px-8"
        >
          <div>
            <label htmlFor="openings-search" className="block text-sm font-medium text-[var(--foreground)]">
              Search openings
            </label>
            <div className="mt-2 flex gap-2">
              <input
                ref={searchRef}
                id="openings-search"
                type="search"
                name="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Title, team or skill"
                autoComplete="off"
                className="glass-field w-full rounded-full px-5 py-3 text-base text-[var(--foreground)] placeholder:text-[var(--muted)]/80"
              />
              {/* The form's first submit button, so Enter in the search box searches instead of
                  "pressing" the first chip (which would reset the type filter) */}
              <button type="submit" className="rounded-full border border-[var(--border)] glass-field px-5 py-3 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/60 shrink-0">
                Search
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-labelledby="openings-filter-label">
            <span id="openings-filter-label" className="mr-1 text-sm font-medium text-[var(--foreground)]">
              Filter by
            </span>
            {CHIPS.filter((c) => c.value === 'all' || counts[c.value] > 0).map((c) => (
              <button
                key={c.value}
                type="submit"
                name="type"
                value={c.value}
                aria-pressed={type === c.value}
                className={chipCls(type === c.value)}
              >
                {c.label} <span className="opacity-70">({counts[c.value]})</span>
              </button>
            ))}
          </div>
          {/* Without JavaScript only the clicked button's value is sent; this keeps the type when
              searching. After the chips, so a chip's own value comes first (the server reads the first). */}
          <input type="hidden" name="type" value={type} />
        </form>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Big centred count; read out politely when it changes */}
        <p aria-live="polite" className="mt-12 text-center">
          <span className="block text-5xl font-bold tracking-tight text-[var(--foreground)] sm:text-6xl">
            {visible.length}
          </span>
          <span className="mt-1 block text-sm font-medium uppercase tracking-wide text-[var(--muted)]">
            {positionsLabel(visible.length)}
          </span>
        </p>

        <h2 className="sr-only">Open positions</h2>
        {visible.length === 0 ? (
          <div className="glass mt-10 rounded-2xl border border-[var(--border)] px-6 py-12 text-center">
            <p className="font-medium text-[var(--foreground)]">No openings match your search.</p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-5 rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40"
            >
              Clear search and filters
            </button>
          </div>
        ) : (
          // Each opening is its own glass card; the inner spacing matches the earlier divided rows
          <ul className="mt-10 space-y-6">
            {visible.map((o) => {
              const note = deadlineNote(o);
              return (
                <li key={o.id} className="reveal glass rounded-2xl border border-[var(--border)] px-6 py-8 sm:px-10 sm:py-10">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent-start)]">
                    {o.group || OPENING_KIND_LABEL[o.kind]}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
                    <Link href={openingHref(o.id)} className="hover:underline">
                      {o.title}
                    </Link>
                  </h3>
                  <p className="mt-3 line-clamp-2 max-w-3xl text-base text-[var(--muted)]">{o.summary}</p>

                  <OpeningFacts
                    opening={o}
                    variant="row"
                    details={[o.eligibility, o.commitment, o.duration]}
                    className="mt-4"
                  />

                  <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
                    <a
                      href={applyUrlFor(o)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
                    >
                      Apply now<span className="sr-only"> for {o.title} (opens the application form in a new tab)</span> →
                    </a>
                    {note && <p className="text-sm text-[var(--muted)]">{note}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
