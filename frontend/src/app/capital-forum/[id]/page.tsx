import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ReportCard from '@/components/ReportCard';
import ResearchDisclaimer from '@/components/ResearchDisclaimer';
import ViewTracker from '@/components/ViewTracker';
import { assetUrl, getProject, getProjects, reportHref, type Project } from '@/lib/api';
import { formatDate } from '@/lib/format';
import LoadFallback from '@/components/LoadFallback';

// Data loads can retry for up to 50 s while a sleeping backend wakes (lib/api.ts publicGet)
export const maxDuration = 60;

/**
 * report null = not found, or not a Capital Forum report (projects live under /work).
 * failed = the API could not be reached: say so instead of answering "not found".
 */
/** Up to 3 other reports: same category first, then the newest. [] if the API fails. */
async function getRelated(report: Project): Promise<Project[]> {
  try {
    const others = (await getProjects({ kind: 'capital_forum', sort: 'published', limit: 50 })).items.filter(
      (r) => r.id !== report.id,
    );
    return [...others.filter((r) => r.category === report.category), ...others.filter((r) => r.category !== report.category)].slice(0, 3);
  } catch {
    return [];
  }
}

const loadReport = cache(async (id: string): Promise<{ report: Project | null; failed: boolean }> => {
  try {
    const report = await getProject(id);
    return { report: report && report.kind === 'capital_forum' ? report : null, failed: false };
  } catch {
    return { report: null, failed: true };
  }
});

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const { report, failed } = await loadReport(id);
  if (!report) return { title: failed ? 'Capital Forum report' : 'Report not found' };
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
  const { report, failed } = await loadReport(id);
  if (failed) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        <Link href="/capital-forum" className="text-sm font-medium text-[var(--accent-start)] hover:opacity-80">
          ← All reports
        </Link>
        <h1 className="sr-only">Capital Forum report</h1>
        <LoadFallback className="mt-8" message="This report is taking a moment to load. Please refresh in a few seconds." />
      </section>
    );
  }
  if (!report) notFound();

  const pdf = assetUrl(report.report_file);
  const cover = assetUrl(report.cover_image);
  // Contributors credited by name (docs/website-content.md, Capital Forum)
  const contributors = report.members.filter((m) => m !== report.author_name);
  const related = await getRelated(report);

  return (
    <article className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <ViewTracker id={report.id} />
      <Link href="/capital-forum#reports" className="text-sm font-medium text-[var(--accent-start)] hover:opacity-80">
        ← All reports
      </Link>

      <p className="mt-6 text-xs font-medium uppercase tracking-wide text-[var(--accent-start)]">
        Capital Forum · {report.category}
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

      <dl className="reveal mt-8 grid gap-6 rounded-2xl border border-[var(--border)] glass p-6 text-sm sm:grid-cols-2">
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

      {/* Important information: the research disclaimer, in a box */}
      <section aria-labelledby="report-info" className="reveal glass mt-12 rounded-2xl border border-[var(--border)] p-6 sm:p-8">
        <h2 id="report-info" className="text-xl text-[var(--foreground)] sm:text-2xl">
          Important information
        </h2>
        <ResearchDisclaimer className="mt-3" />
      </section>

      {/* Related reports: hidden when this is the only one */}
      {related.length > 0 && (
        <section aria-labelledby="related-reports" className="mt-16">
          <h2 id="related-reports" className="text-2xl text-[var(--foreground)] sm:text-3xl">
            Related reports
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <ReportCard key={r.id} report={r} className="reveal" />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
