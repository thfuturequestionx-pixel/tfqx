import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import StartProjectCta from '@/components/StartProjectCta';
import ViewTracker from '@/components/ViewTracker';
import { assetUrl, getProject, type Project } from '@/lib/api';
import LoadFallback from '@/components/LoadFallback';

// Data loads can retry for up to 50 s while a sleeping backend wakes (lib/api.ts publicGet)
export const maxDuration = 60;

/**
 * project null = not found, or not shown on /work (Capital Forum reports have their own pages).
 * failed = the API could not be reached: say so instead of answering "not found".
 */
const loadProject = cache(async (id: string): Promise<{ project: Project | null; failed: boolean }> => {
  try {
    const project = await getProject(id);
    return { project: project && project.kind !== 'capital_forum' ? project : null, failed: false };
  } catch {
    return { project: null, failed: true };
  }
});

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const { project, failed } = await loadProject(id);
  if (!project) return { title: failed ? 'Project' : 'Project not found' };
  const cover = assetUrl(project.cover_image);
  // Relative image paths (/files/...) are made absolute with metadataBase (NEXT_PUBLIC_SITE_URL)
  const images = cover ? [{ url: cover, alt: project.title }] : undefined;
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/work/${project.id}` },
    openGraph: { type: 'article', title: project.title, description: project.summary, images },
    twitter: { card: cover ? 'summary_large_image' : 'summary', title: project.title, description: project.summary, images: cover ? [cover] : undefined },
  };
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

const CASE_SECTIONS = [
  { key: 'question', title: 'The question' },
  { key: 'approach', title: 'Our approach' },
  { key: 'findings', title: 'Findings' },
] as const;

const AUTHOR_ROLE = {
  host: 'Project by TFQX',
  group: 'Group project',
  individual: 'Individual project',
} as const;

export default async function WorkProjectPage({ params }: { params: Params }) {
  const { id } = await params;
  const { project, failed } = await loadProject(id);
  if (failed) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <Link href="/work" className="text-sm font-medium text-[var(--accent-start)] hover:opacity-80">
          ← All work
        </Link>
        <h1 className="sr-only">Project</h1>
        <LoadFallback className="mt-8" message="This project is taking a moment to load. Please refresh in a few seconds." />
      </section>
    );
  }
  if (!project) notFound();

  const cover = assetUrl(project.cover_image);

  return (
    <article className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <ViewTracker id={project.id} />
      <Link href="/work" className="text-sm font-medium text-[var(--accent-start)] hover:opacity-80">
        ← All work
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-medium">
        <Link
          href={`/work?category=${encodeURIComponent(project.category)}`}
          className="rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] px-3 py-1 text-[var(--accent-start)] hover:underline"
        >
          {project.category}
          <span className="sr-only"> (see all projects in this category)</span>
        </Link>
        <span className="rounded-full border border-[var(--border)] px-3 py-1 text-[var(--muted)]">
          {AUTHOR_ROLE[project.author_type]}
        </span>
        {project.featured && (
          <span className="rounded-full bg-[var(--foreground)] px-3 py-1 text-[var(--background)]">Featured</span>
        )}
        {project.views > 0 && (
          <span className="text-[var(--muted)]">
            {project.views.toLocaleString('en-IN')} {project.views === 1 ? 'view' : 'views'}
          </span>
        )}
      </div>

      <h1 className="mt-5 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-5xl">
        {project.title}
      </h1>
      <p className="mt-4 text-lg text-[var(--muted)]">{project.summary}</p>

      {cover && (
        <div className="mt-8 overflow-hidden rounded-3xl border border-[var(--border)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- images come from the API host */}
          <img src={cover} alt={`Cover image for ${project.title}`} className="aspect-[16/9] w-full object-cover" />
        </div>
      )}

      <dl className="reveal mt-8 grid gap-6 rounded-2xl border border-[var(--border)] glass p-6 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-[var(--muted)]">{project.author_type === 'individual' ? 'Author' : 'By'}</dt>
          <dd className="mt-1 font-semibold text-[var(--foreground)]">{project.author_name}</dd>
        </div>
        {project.members.length > 0 && (
          <div>
            <dt className="text-[var(--muted)]">Team</dt>
            <dd className="mt-1 font-semibold text-[var(--foreground)]">{project.members.join(', ')}</dd>
          </div>
        )}
        {project.completed_on && (
          <div>
            <dt className="text-[var(--muted)]">Completed</dt>
            <dd className="mt-1 font-semibold text-[var(--foreground)]">{formatDate(project.completed_on)}</dd>
          </div>
        )}
      </dl>

      {project.description && (
        <div className="mt-10 whitespace-pre-line text-base leading-relaxed text-[var(--foreground)]/90 sm:text-lg">
          {project.description}
        </div>
      )}

      {/* Case study: each section only when filled, in this order (docs/website-content.md, Work).
          TODO(content): "what we delivered" has no field yet; the description carries it for now. */}
      {CASE_SECTIONS.filter(({ key }) => project[key]).map(({ key, title }) => (
        <section key={key} aria-labelledby={`case-${key}`} className="mt-10">
          <h2 id={`case-${key}`} className="text-xl font-semibold text-[var(--foreground)] sm:text-2xl">
            {title}
          </h2>
          <div className="mt-3 whitespace-pre-line text-base leading-relaxed text-[var(--foreground)]/90 sm:text-lg">
            {project[key]}
          </div>
        </section>
      ))}

      {/* Client quote: only with both the quote and who said it */}
      {project.client_quote && project.client_quote_by && (
        <figure className="reveal mt-10 rounded-2xl border border-[var(--border)] glass p-6 sm:p-8">
          <blockquote className="text-lg leading-relaxed text-[var(--foreground)] sm:text-xl">
            <p>&ldquo;{project.client_quote}&rdquo;</p>
          </blockquote>
          <figcaption className="mt-4 text-sm font-medium text-[var(--muted)]">{project.client_quote_by}</figcaption>
        </figure>
      )}

      {project.links.length > 0 && (
        <section aria-labelledby="links" className="mt-10">
          <h2 id="links" className="text-lg font-semibold text-[var(--foreground)]">
            Links and files
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {project.links.map((link) => (
              <a
                key={`${link.label}-${link.url}`}
                href={assetUrl(link.url) ?? link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-5 py-2.5 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
              >
                {link.label} ↗<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </div>
        </section>
      )}

      {project.tags.length > 0 && (
        <ul aria-label="Tags" className="mt-10 flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)]">
              {tag}
            </li>
          ))}
        </ul>
      )}

      <StartProjectCta />
    </article>
  );
}
