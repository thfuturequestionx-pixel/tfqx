import type { Metadata } from 'next';
import OpeningsList from '@/components/OpeningsList';
import PageHeader from '@/components/PageHeader';
import StartProjectCta from '@/components/StartProjectCta';
import { getOpenings, type Opening } from '@/lib/api';
import { SITE_DESCRIPTION } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'The three TFQX services for startups: Strategy, Data & Analytics, and Market & Business Intelligence.',
};

type Service = {
  name: string;
  /** What the team works on (docs/website-content.md, Services) */
  covers: string;
  /** What the client receives. null = not supplied yet, so the line is hidden. */
  receives: string | null;
  icon: React.ReactNode;
};

// Wording from docs/website-content.md, Services. Names follow the teams (decision 2).
// TODO(content): for each service, example questions we answer, a typical timeline and a
// sample output (content document, item 10). Hidden until supplied.
const SERVICES: Service[] = [
  {
    name: 'Strategy',
    covers: 'Market entry, expansion, customer acquisition and business model review.',
    receives: 'A strategy deck and recommendations.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 8.5l-2 5-5 2 2-5 5-2z" />
      </svg>
    ),
  },
  {
    name: 'Data & Analytics',
    covers:
      'Performance and financial analysis, dashboards and decision support, using tools such as Excel, SQL and Power BI.',
    // TODO(content): what the client receives from Data & Analytics (item 10). Hidden until supplied.
    receives: null,
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path strokeLinecap="round" d="M5 20V10M12 20V4M19 20v-7" />
      </svg>
    ),
  },
  {
    name: 'Market & Business Intelligence',
    covers: 'Industry trends, competitors, target markets and customer behaviour.',
    receives: 'A market report and competitor map.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path strokeLinecap="round" d="M20 20l-4.35-4.35" />
      </svg>
    ),
  },
];

// TODO(content): confirm the full list of things we do not do and the disclaimer wording
// (content document, item 9). These four come from the Services section of the document.
const NOT_OFFERED = ['Investment advice', 'Legal advice', 'Tax advice', 'Guaranteed outcomes'];

export default async function Services() {
  // null = the API could not be reached (the rest of the page still works)
  const openings: Opening[] | null = await getOpenings().catch(() => null);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <PageHeader
        badge="Services"
        title={
          <>
            What we do for <span className="text-gradient">startups</span>
          </>
        }
        intro={SITE_DESCRIPTION}
      />

      <h2 className="sr-only">Our three services</h2>
      <ul className="mt-12 grid gap-6 lg:grid-cols-3">
        {SERVICES.map((service, i) => (
          <li
            key={service.name}
            style={{ '--d': `${i * 10}%` } as React.CSSProperties}
            className="reveal flex flex-col rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-8 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-[var(--accent-start)]/40 hover:shadow-lg"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] text-[var(--accent-start)]">
              {service.icon}
            </div>
            <h3 className="mt-6 text-xl font-bold text-[var(--foreground)] sm:text-2xl">{service.name}</h3>
            <p className="mt-3 text-[var(--muted)]">{service.covers}</p>
            {service.receives && (
              <div className="mt-6 border-t border-[var(--border)] pt-5">
                <h4 className="text-sm font-semibold text-[var(--foreground)]">What you receive</h4>
                <p className="mt-1 text-sm text-[var(--muted)] sm:text-base">{service.receives}</p>
              </div>
            )}
          </li>
        ))}
      </ul>

      <p className="reveal mt-8 max-w-2xl text-base text-[var(--foreground)] sm:text-lg">
        Most projects use all three teams.
      </p>

      <section aria-labelledby="not-offered" className="mt-20">
        <h2 id="not-offered" className="reveal text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
          What we do not do
        </h2>
        <ul className="reveal mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {NOT_OFFERED.map((item) => (
            <li
              key={item}
              className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--panel)] px-5 py-4 text-sm text-[var(--foreground)] backdrop-blur-sm sm:text-base"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[var(--accent-start)]" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
              <span>
                <span className="sr-only">No </span>
                {item}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <StartProjectCta />

      {/* Open positions: for students only */}
      <div id="openings" className="mt-24 scroll-mt-24">
        <div className="reveal flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold text-[var(--foreground)] sm:text-3xl">Open positions</h2>
          <span className="rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-start)]">
            For students
          </span>
        </div>
        <p className="reveal mt-3 max-w-2xl text-[var(--muted)]">
          Roles open to students. Open one to see what it involves, then apply through our Google Form.
        </p>

        <div className="mt-8">
          {openings === null ? (
            <p className="rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-8 text-[var(--muted)] backdrop-blur-sm">
              Open positions could not be loaded right now. Please try again in a moment.
            </p>
          ) : (
            <OpeningsList openings={openings} />
          )}
        </div>
      </div>
    </section>
  );
}
