import Link from 'next/link';
import { assetUrl, reportHref, type Project } from '@/lib/api';
import { formatDate } from '@/lib/format';

/**
 * A Capital Forum report as a card for "Latest research" on Home: cover image (or a blue panel
 * with the category), category tag, title, excerpt and date. Capital Forum uses the blue research
 * accent (--research) so reports read apart from project work.
 */
export default function ResearchCard({ report, className = '' }: { report: Project; className?: string }) {
  const cover = assetUrl(report.cover_image);
  return (
    <Link
      href={reportHref(report.id)}
      className={`group flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] glass transition-colors hover:border-[var(--research)]/50 ${className}`}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--research-soft)]">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- images come from the API host
          <img
            src={cover}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-center text-sm font-medium text-[var(--foreground)]">
            Capital Forum
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <span className="w-fit rounded-full bg-[var(--research-soft)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--research)]">
          {report.category}
        </span>
        <h3 className="mt-3 text-lg font-semibold text-[var(--foreground)] group-hover:underline">{report.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm text-[var(--muted)]">{report.summary}</p>
        {report.completed_on && (
          <p className="mt-auto pt-4 text-xs font-medium text-[var(--muted)]">
            <time dateTime={report.completed_on}>{formatDate(report.completed_on)}</time>
          </p>
        )}
      </div>
    </Link>
  );
}
