import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import StartProjectCta from '@/components/StartProjectCta';
import SectionHeading, { GLASS_PANEL } from '@/components/SectionHeading';
import StepRow from '@/components/StepRow';
import { STEPS } from '@/lib/services';
import { START_PROJECT_HREF, TEAMS } from '@/lib/site';

export const metadata: Metadata = {
  alternates: { canonical: '/how-we-work' },
  title: 'How We Work',
  description:
    'How a TFQX project runs: the four steps from understanding your needs to beginning the project, the four teams, and the kinds of deliverables we produce.',
};

// The four steps come from lib/services.tsx (docs/website-content.md, Home → How we work).

// From docs/website-content.md, How We Work → Examples of deliverables.
const DELIVERABLES = ['A strategy deck', 'An analytical report', 'A dashboard', 'A decision framework'];

const cardCls = 'rounded-2xl border border-[var(--border)] glass p-6';

export default function HowWeWork() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <PageHeader
        badge="How We Work"
        title={
          <>
            How a project <span className="text-gradient">runs</span>
          </>
        }
      />

      {/* The four steps, as the startup route */}
      <section aria-labelledby="process" className="mt-14">
        <SectionHeading id="process" eyebrow="Process" title="The process" />
        <div className={`${GLASS_PANEL} mt-8`}>
          <StepRow
            id="route-startups"
            audience="For startups"
            steps={STEPS}
            cta={{ label: 'Start a project', href: START_PROJECT_HREF }}
            // TODO(content): per step, what happens, what we need from you and what you get (item 7).
            // Render it here when it arrives; nothing is shown until then.
            details={() => null}
          />
        </div>
      </section>

      {/* The four teams */}
      <section aria-labelledby="teams" className="mt-20">
        <SectionHeading id="teams" eyebrow="Teams" title="The four teams" />
        {/* TODO(content): who is on a project team and how the work is checked before it is
            delivered (content document, How We Work; items 1 and 7). Hidden until supplied. */}
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TEAMS.map((team) => (
            <li
              key={team}
              className={`reveal ${cardCls} text-lg font-semibold text-[var(--foreground)]`}
            >
              {team}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[var(--muted)]">
          {/* TODO(content): "Most projects use all three teams." was removed with the move to four
              verticals; add a line on how the verticals combine on a project if the team supplies one. */}
          <Link href="/services" className="font-medium text-[var(--accent-start)] hover:underline">
            What each team covers
          </Link>
        </p>
      </section>

      {/* TODO(content): project terms — duration, team size, deliverables, cost, confidentiality,
          who owns the output and how often we update you (content document, items 7 and 8).
          Hidden until supplied. */}

      {/* Examples of deliverables */}
      <section aria-labelledby="deliverables" className="mt-20">
        <SectionHeading id="deliverables" eyebrow="Deliverables" title="Examples of deliverables" />
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DELIVERABLES.map((item) => (
            <li
              key={item}
              className={`reveal ${cardCls} text-base font-semibold text-[var(--foreground)]`}
            >
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* TODO(content): common questions and answers (content document, item 30). Hidden until supplied. */}

      <StartProjectCta />
    </section>
  );
}
