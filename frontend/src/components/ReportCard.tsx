import Link from 'next/link';
import { reportHref, type Project } from '@/lib/api';
import { formatDate } from '@/lib/format';

/** A Capital Forum report in a list: title, publish date, summary and a link to its page. */
export default function ReportCard({
  report,
  headingLevel = 'h3',
  highlight = false,
  className = '',
}: {
  report: Project;
  headingLevel?: 'h2' | 'h3';
  /** The latest report: larger, with an accent border */
  highlight?: boolean;
  className?: string;
}) {
  const Heading = headingLevel;
  return (
    <article
      className={`flex flex-col rounded-2xl border bg-[var(--panel)] backdrop-blur-sm ${
        highlight ? 'border-[var(--accent-start)]/40 p-8 sm:p-10' : 'border-[var(--border)] p-6'
      } ${className}`}
    >
      {report.completed_on && (
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--accent-start)]">
          <time dateTime={report.completed_on}>{formatDate(report.completed_on)}</time>
        </p>
      )}
      <Heading
        className={`mt-2 font-semibold text-[var(--foreground)] ${highlight ? 'text-2xl sm:text-3xl' : 'text-lg'}`}
      >
        {report.title}
      </Heading>
      <p className={`mt-3 text-[var(--muted)] ${highlight ? 'text-base sm:text-lg' : 'text-sm'}`}>{report.summary}</p>
      <Link
        href={reportHref(report.id)}
        className={`mt-6 inline-flex w-fit ${
          highlight
            ? 'rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90'
            : 'text-sm font-medium text-[var(--accent-start)] hover:underline'
        }`}
      >
        Read the report<span className="sr-only">: {report.title}</span>
        {!highlight && ' →'}
      </Link>
    </article>
  );
}
