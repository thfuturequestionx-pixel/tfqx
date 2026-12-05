import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import StartProjectCta from '@/components/StartProjectCta';
import { TEAMS } from '@/lib/site';

export const metadata: Metadata = {
  title: 'How We Work',
  description:
    'How a TFQX project runs: the four steps from understanding your needs to beginning the project, the three teams, and the kinds of deliverables we produce.',
};

// The four steps, from docs/website-content.md (Home → How we work; How We Work).
// TODO(content): for each step, what happens, what we need from you and what you get
// (content document, item 7). Hidden until supplied.
const STEPS = ['Understand your needs', 'Define the scope', 'Agree the deliverables', 'Begin the project'];

// From docs/website-content.md, How We Work → Examples of deliverables.
const DELIVERABLES = ['A strategy deck', 'An analytical report', 'A dashboard', 'A decision framework'];

const cardCls = 'rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-sm';
const h2Cls = 'reveal text-2xl font-bold text-[var(--foreground)] sm:text-3xl';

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

      {/* The four steps */}
      <section aria-labelledby="steps" className="mt-14">
        <h2 id="steps" className={h2Cls}>
          Four steps
        </h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li
              key={step}
              style={{ '--d': `${(i % 4) * 8}%` } as React.CSSProperties}
              className={`reveal ${cardCls}`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] text-sm font-semibold text-[var(--accent-start)]">
                <span className="sr-only">Step </span>
                {i + 1}
              </span>
              <h3 className="mt-5 text-lg font-semibold text-[var(--foreground)]">{step}</h3>
            </li>
          ))}
        </ol>
      </section>

      {/* The three teams */}
      <section aria-labelledby="teams" className="mt-20">
        <h2 id="teams" className={h2Cls}>
          The three teams
        </h2>
        {/* TODO(content): who is on a project team and how the work is checked before it is
            delivered (content document, How We Work; items 1 and 7). Hidden until supplied. */}
        <ul className="mt-8 grid gap-6 sm:grid-cols-3">
          {TEAMS.map((team, i) => (
            <li
              key={team}
              style={{ '--d': `${i * 10}%` } as React.CSSProperties}
              className={`reveal ${cardCls} text-lg font-semibold text-[var(--foreground)]`}
            >
              {team}
            </li>
          ))}
        </ul>
        <p className="reveal mt-6 text-[var(--muted)]">
          Most projects use all three teams.{' '}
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
        <h2 id="deliverables" className={h2Cls}>
          Examples of deliverables
        </h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DELIVERABLES.map((item, i) => (
            <li
              key={item}
              style={{ '--d': `${(i % 4) * 8}%` } as React.CSSProperties}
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
