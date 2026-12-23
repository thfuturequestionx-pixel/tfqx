import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import ProjectCard from '@/components/ProjectCard';
import StartProjectCta from '@/components/StartProjectCta';
import {
  CATEGORIES,
  getCategoryCounts,
  getProjects,
  toCategory,
  type Category,
  type CategoryCount,
  type ProjectList,
} from '@/lib/api';
import LoadFallback from '@/components/LoadFallback';

// Data loads can retry for up to 50 s while a sleeping backend wakes (lib/api.ts publicGet)
export const maxDuration = 60;

export const metadata: Metadata = {
  // Filtered views (?category=, ?for=) share this canonical address
  alternates: { canonical: '/work' },
  title: 'Work',
  description:
    'Projects and case studies across Strategy, Finance, Data & Analytics and Market & Business Intelligence.',
};

const PAGE_SIZE = 12;

type SearchParams = Promise<{ category?: string; page?: string }>;

const chip = (active: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
    active
      ? 'border-transparent bg-[var(--foreground)] text-[var(--background)]'
      : 'glass-field text-[var(--muted)] hover:border-[var(--accent-start)]/40 hover:text-[var(--foreground)]'
  }`;

const noticeCls =
  'mt-12 rounded-2xl border border-[var(--border)] glass p-8 text-[var(--muted)]';

/** Link to this page for a category and page number. Rendered on the server, so filtered views can be shared. */
function listHref(category: Category | undefined, page = 1) {
  const params = new URLSearchParams();
  if (category) params.set('category', category);
  if (page > 1) params.set('page', String(page));
  const qs = params.toString();
  return qs ? `/work?${qs}` : '/work';
}

export default async function WorkPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  // Old links may carry a legacy category name ("Analytics"): toCategory maps it to the new one
  const category = toCategory(sp.category);
  const page = Math.max(1, parseInt(sp.page ?? '1', 10) || 1);

  // Only kind=project: Capital Forum reports never appear on /work
  const [data, counts] = await Promise.all([
    getProjects({ kind: 'project', category, limit: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }).catch(
      (): ProjectList | null => null,
    ),
    getCategoryCounts('project').catch((): CategoryCount[] => []),
  ]);

  // Chips only for categories that have projects (and the one being viewed, so it stays visible)
  const withProjects = new Set(counts.map((c) => c.category));
  const chips = CATEGORIES.filter((c) => withProjects.has(c) || c === category);
  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <PageHeader
        badge="Work"
        title={
          <>
            Projects and <span className="text-gradient">case studies</span>
          </>
        }
        intro="Projects across Strategy, Finance, Data & Analytics and Market & Business Intelligence."
      />
      {/* TODO(content): startup case studies (content document, items 5 and 21) and the "type" filter
          (startup project or TFQX research), which needs that data first. */}

      {chips.length > 0 && (
        <nav
          aria-label="Filter by category"
          className="glass mt-12 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] p-4"
        >
          <span aria-hidden="true" className="mr-1 text-sm font-medium text-[var(--foreground)]">
            Filter by
          </span>
          <Link href={listHref(undefined)} aria-current={!category ? 'page' : undefined} className={chip(!category)}>
            All
          </Link>
          {chips.map((c) => (
            <Link
              key={c}
              href={listHref(c)}
              aria-current={category === c ? 'page' : undefined}
              className={chip(category === c)}
            >
              {c}
            </Link>
          ))}
        </nav>
      )}

      {data === null ? (
        <LoadFallback className="mt-12" message="Our work is taking a moment to load. Please refresh in a few seconds." />
      ) : data.items.length === 0 ? (
        <div className={noticeCls}>
          <p className="font-medium text-[var(--foreground)]">
            {category ? `No projects in ${category} yet.` : 'No projects have been published yet.'}
          </p>
          {category && (
            <p className="mt-2">
              <Link href="/work" className="font-medium text-[var(--accent-start)] hover:underline">
                See all work
              </Link>
            </p>
          )}
        </div>
      ) : (
        <>
          <p className="mt-10 text-sm text-[var(--muted)]" aria-live="polite">
            {data.total} {data.total === 1 ? 'project' : 'projects'}
            {category ? ` in ${category}` : ''}
          </p>
          <h2 className="sr-only">Projects</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((project) => (
              <ProjectCard key={project.id} project={project} className="reveal" />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="mt-12 flex items-center justify-between text-sm" aria-label="Pagination">
              {page > 1 ? (
                <Link href={listHref(category, page - 1)} className={chip(false)}>
                  ← Previous page
                </Link>
              ) : (
                <span />
              )}
              <span className="text-[var(--muted)]">
                Page {page} of {totalPages}
              </span>
              {page < totalPages ? (
                <Link href={listHref(category, page + 1)} className={chip(false)}>
                  Next page →
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}
        </>
      )}

      <StartProjectCta />
    </section>
  );
}
