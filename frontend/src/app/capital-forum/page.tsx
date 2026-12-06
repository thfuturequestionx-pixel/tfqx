import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import ReportCard from '@/components/ReportCard';
import ResearchDisclaimer from '@/components/ResearchDisclaimer';
import { getProjects, type ProjectList } from '@/lib/api';
import { SOCIAL_LINKS } from '@/lib/site';

export const metadata: Metadata = {
  alternates: { canonical: '/capital-forum' },
  title: 'Capital Forum',
  description:
    "Capital Forum is TFQX's initiative for finance, investment and corporate strategy research, including The Unseen Capital, its venture capital research series.",
};

const noticeCls = 'rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-8 text-[var(--muted)] backdrop-blur-sm';
const h2Cls = 'reveal text-2xl font-bold text-[var(--foreground)] sm:text-3xl';

export default async function CapitalForumPage() {
  // Reports are projects with kind "capital_forum", newest publish date (completed_on) first
  const data = await getProjects({ kind: 'capital_forum', sort: 'published', limit: 50 }).catch(
    (): ProjectList | null => null,
  );
  const [latest, ...earlier] = data?.items ?? [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      {/* Wording from docs/website-content.md (Capital Forum) */}
      <PageHeader
        badge="Capital Forum"
        title={
          <>
            Capital <span className="text-gradient">Forum</span>
          </>
        }
        intro="TFQX's initiative for finance, investment and corporate strategy research, including The Unseen Capital, our venture capital research series."
      />
      <div style={{ '--delay': '0.3s' } as React.CSSProperties} className="motion-in mt-6 space-y-2">
        <ResearchDisclaimer />
        <p className="text-sm">
          <a
            href={SOCIAL_LINKS.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[var(--accent-start)] hover:underline"
          >
            Follow TFQX on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
      {/* TODO(content): how we research — sources labelled, third-party estimates and TFQX analysis
          marked, corrections published (content document, item 13). Hidden until the wording is approved.
          TODO(content): Capital Forum scope (reports only, or sessions and events too) and who to credit
          (item 12). Contributors are credited by name on each report's page. */}

      {data === null ? (
        <p className={`mt-12 ${noticeCls}`}>Reports could not be loaded right now. Please try again in a moment.</p>
      ) : !latest ? (
        <div className={`mt-12 ${noticeCls}`}>
          <p className="font-medium text-[var(--foreground)]">No reports have been published yet.</p>
          {/* TODO(content): a "first report coming soon" line, in the team's wording (item 11). Hidden until supplied. */}
        </div>
      ) : (
        <>
          <section aria-labelledby="latest-report" className="mt-14">
            <h2 id="latest-report" className={h2Cls}>
              Latest report
            </h2>
            <ReportCard report={latest} highlight className="reveal mt-6" />
          </section>

          {earlier.length > 0 && (
            <section aria-labelledby="report-library" className="mt-16">
              <h2 id="report-library" className={h2Cls}>
                Report library
              </h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {earlier.map((report) => (
                  <ReportCard key={report.id} report={report} className="reveal" />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </section>
  );
}
