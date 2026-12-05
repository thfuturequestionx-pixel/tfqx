import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { getOpenings, openingHref, type Opening, type OpeningKind } from '@/lib/api';
import { applyUrlFor, formatDeadline } from '@/lib/apply';
import { OPENINGS_EMPTY_LINKS } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Openings',
  description: 'Current TFQX project openings and roles for students, with a link to apply.',
};

const GROUPS: { kind: OpeningKind; title: string }[] = [
  { kind: 'project', title: 'Project openings' },
  { kind: 'role', title: 'Roles' },
];

const panelCls = 'rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-8 backdrop-blur-sm';
const linkCls = 'font-medium text-[var(--accent-start)] hover:underline';

function OpeningCard({ opening, index }: { opening: Opening; index: number }) {
  // TODO(content): skills needed and team size (content document, Openings; item 26) have no fields yet.
  const facts = [opening.commitment, opening.duration].filter(Boolean);
  return (
    <li
      style={{ '--d': `${(index % 2) * 10}%` } as React.CSSProperties}
      className="reveal flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-sm sm:p-7"
    >
      {opening.group && (
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--accent-start)]">{opening.group}</p>
      )}
      <h3 className="mt-2 text-xl font-semibold text-[var(--foreground)]">
        <Link href={openingHref(opening.id)} className="hover:underline">
          {opening.title}
        </Link>
      </h3>
      <p className="mt-2 text-sm text-[var(--muted)] sm:text-base">{opening.summary}</p>

      {(facts.length > 0 || opening.deadline) && (
        <ul className="mt-5 flex flex-wrap gap-2 text-sm">
          {facts.map((fact) => (
            <li key={fact} className="rounded-full border border-[var(--border)] px-3 py-1 text-[var(--foreground)]">
              {fact}
            </li>
          ))}
          {opening.deadline && (
            <li className="rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] px-3 py-1 text-[var(--foreground)]">
              Apply by {formatDeadline(opening.deadline)}
            </li>
          )}
        </ul>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-4 pt-1">
        <a
          href={applyUrlFor(opening)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-5 py-2.5 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
        >
          Apply<span className="sr-only"> for {opening.title} (opens the application form in a new tab)</span> →
        </a>
        <Link href={openingHref(opening.id)} className={`text-sm ${linkCls}`}>
          Details<span className="sr-only"> about {opening.title}</span>
        </Link>
      </div>
    </li>
  );
}

export default async function OpeningsPage() {
  // null = the API could not be reached. The API only returns openings that are open now.
  const openings: Opening[] | null = await getOpenings().catch(() => null);
  const { linkedin, contact } = OPENINGS_EMPTY_LINKS;

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <PageHeader
        badge="Openings · For students"
        title={
          <>
            Current <span className="text-gradient">openings</span>
          </>
        }
        intro="Current project openings and roles, each with a link to apply."
      />
      {/* TODO(content): who can apply — years, colleges (content document, item 28). Hidden until supplied.
          TODO(content): common questions — who can apply, how selection works, how much time it takes
          (items 29 and 30). Hidden until supplied. */}

      {openings === null ? (
        <p className={`mt-12 text-[var(--muted)] ${panelCls}`}>
          Openings could not be loaded right now. Please try again in a moment.
        </p>
      ) : openings.length === 0 ? (
        <div className={`mt-12 ${panelCls}`}>
          <p className="font-medium text-[var(--foreground)]">Nothing is open right now.</p>
          {(linkedin || contact) && (
            <p className="mt-2 text-[var(--muted)]">
              {linkedin && (
                <a href={linkedin} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  Follow TFQX on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              {linkedin && contact && ' or '}
              {contact && (
                <a href={contact} className={linkCls}>
                  get in touch
                </a>
              )}
              {' to hear when something opens.'}
            </p>
          )}
        </div>
      ) : (
        GROUPS.map(({ kind, title }) => {
          const group = openings.filter((o) => o.kind === kind);
          if (group.length === 0) return null;
          return (
            <section key={kind} aria-labelledby={`openings-${kind}`} className="mt-16">
              <h2 id={`openings-${kind}`} className="reveal text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
                {title}
              </h2>
              <ul className="mt-8 grid gap-6 md:grid-cols-2">
                {group.map((opening, i) => (
                  <OpeningCard key={opening.id} opening={opening} index={i} />
                ))}
              </ul>
            </section>
          );
        })
      )}
    </section>
  );
}
