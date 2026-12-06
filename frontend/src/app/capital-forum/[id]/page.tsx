import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ResearchDisclaimer from '@/components/ResearchDisclaimer';
import ViewTracker from '@/components/ViewTracker';
import { assetUrl, getProject, reportHref, type Project } from '@/lib/api';
import { formatDate } from '@/lib/format';

/** null = not found, or not a Capital Forum report (projects live under /work). */
const loadReport = cache(async (id: string): Promise<Project | null> => {
  try {
    const report = await getProject(id);
    return report && report.kind === 'capital_forum' ? report : null;
  } catch {
    return null;
  }
});

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) return { title: 'Report not found' };
  const cover = assetUrl(report.cover_image);
  return {
    title: report.title,
    description: report.summary,
    alternates: { canonical: reportHref(report.id) },
    openGraph: {
      type: 'article',
      title: report.title,
      description: report.summary,
      images: cover ? [{ url: cover, alt: report.title }] : undefined,
    },
  };
}

export default async function ReportPage({ params }: { params: Params }) {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) notFound();

  const pdf = assetUrl(report.report_file);
  const cover = assetUrl(report.cover_image);
  // Contributors credited by name (docs/website-content.md, Capital Forum)
  const contributors = report.members.filter((m) => m !== report.author_name);

  return (
    <article className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <ViewTracker id={report.id} />
      <Link href="/capital-forum" className="text-sm font-medium text-[var(--accent-start)] hover:opacity-80">
        ← All Capital Forum reports
      </Link>

      <p className="mt-6 text-xs font-medium uppercase tracking-wide text-[var(--accent-start)]">
        Capital Forum
        {report.completed_on && (
          <>
            {' · '}
            <time dateTime={report.completed_on}>{formatDate(report.completed_on)}</time>
          </>
        )}
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-5xl">
        {report.title}
      </h1>
      <p className="mt-4 text-lg text-[var(--muted)]">{report.summary}</p>

      {pdf && (
        <a
          href={pdf}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
        >
          Download the report (PDF)<span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}

      {cover && (
        <div className="mt-8 overflow-hidden rounded-3xl border border-[var(--border)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- images come from the API host */}
          <img src={cover} alt={`Cover image for ${report.title}`} className="aspect-[16/9] w-full object-cover" />
        </div>
      )}

      <dl className="mt-8 grid gap-6 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 text-sm backdrop-blur-sm sm:grid-cols-2">
        <div>
          <dt className="text-[var(--muted)]">{report.author_type === 'individual' ? 'Author' : 'By'}</dt>
          <dd className="mt-1 font-semibold text-[var(--foreground)]">{report.author_name}</dd>
        </div>
        {contributors.length > 0 && (
          <div>
            <dt className="text-[var(--muted)]">Contributors</dt>
            <dd className="mt-1 font-semibold text-[var(--foreground)]">{contributors.join(', ')}</dd>
          </div>
        )}
      </dl>

      {report.description && (
        <div className="mt-10 whitespace-pre-line text-base leading-relaxed text-[var(--foreground)]/90 sm:text-lg">
          {report.description}
        </div>
      )}

      <ResearchDisclaimer className="mt-12 border-t border-[var(--border)] pt-6" />
    </article>
  );
}
