import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOpening, type Opening } from '@/lib/api';
import { deadlineNote } from '@/components/OpeningFacts';
import { applyUrlFor, formatDeadline } from '@/lib/apply';
import { OPENING_KIND_LABEL } from '@/lib/openings';
import LoadFallback from '@/components/LoadFallback';

// Data loads can retry for up to 50 s while a sleeping backend wakes (lib/api.ts publicGet)
export const maxDuration = 60;

type Params = Promise<{ id: string }>;

const load = cache(async (id: string): Promise<{ opening: Opening | null; failed: boolean }> => {
  try {
    return { opening: await getOpening(id), failed: false };
  } catch {
    return { opening: null, failed: true };
  }
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const { opening } = await load(id);
  if (!opening) return { title: 'Opening' };
  return {
    title: opening.closed ? `${opening.title} (applications closed)` : `${opening.title}: apply`,
    description: opening.summary,
    alternates: { canonical: `/openings/${opening.id}` },
    openGraph: { title: opening.title, description: opening.summary },
    // Closed openings stay reachable for shared links, but search engines need not list them
    robots: opening.closed ? { index: false, follow: true } : undefined,
  };
}

export default async function OpeningPage({ params }: { params: Params }) {
  const { id } = await params;
  const { opening, failed } = await load(id);

  const back = (
    <Link href="/openings" className="text-sm font-medium text-[var(--accent-start)] hover:opacity-80">
      ← All open positions
    </Link>
  );

  if (failed) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
        {back}
        <h1 className="sr-only">Opening</h1>
        <LoadFallback className="mt-8" message="This position is taking a moment to load. Please refresh in a few seconds." />
      </section>
    );
  }
  if (!opening) notFound();

  // closed = status "closed" or the deadline has passed (worked out by the API)
  const isOpen = !opening.closed;
  const note = deadlineNote(opening);

  // The facts row: each label/value pair only when set
  const facts: { label: string; value: React.ReactNode }[] = [
    { label: 'Open to', value: opening.eligibility },
    { label: 'Commitment', value: opening.commitment },
    { label: 'Term', value: opening.duration },
    { label: 'Team size', value: opening.team_size },
    {
      label: 'Deadline',
      value: opening.deadline && (
        <>
          {formatDeadline(opening.deadline)}
          {opening.closing_soon && (
            <span className="ml-2 inline-block rounded-full bg-[var(--foreground)] px-2 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wide text-[var(--background)]">
              Closing soon
            </span>
          )}
        </>
      ),
    },
  ].filter((f) => f.value);

  const lists = [
    { id: 'role-do', title: 'What you would do', items: opening.responsibilities ?? [] },
    { id: 'role-look', title: 'What we look for', items: opening.requirements ?? [] },
  ].filter((l) => l.items.length > 0);

  return (
    <article className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="motion-in">{back}</div>

      <p style={{ '--delay': '0.05s' } as React.CSSProperties} className="eyebrow motion-in mt-8">
        {opening.group || OPENING_KIND_LABEL[opening.kind]}
      </p>
      <h1
        style={{ '--delay': '0.1s' } as React.CSSProperties}
        className="motion-in mt-3 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-5xl"
      >
        {opening.title}
      </h1>
      <p style={{ '--delay': '0.18s' } as React.CSSProperties} className="motion-in mt-4 max-w-3xl text-lg text-[var(--muted)]">
        {opening.summary}
      </p>

      {facts.length > 0 && (
        <dl className="motion-in mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-[var(--border)] pt-8 sm:grid-cols-3 lg:grid-cols-5">
          {facts.map((f) => (
            <div key={f.label} className="min-w-0">
              <dt className="eyebrow">{f.label}</dt>
              <dd className="mt-2 text-sm font-medium text-[var(--foreground)] sm:text-base">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {opening.skills.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium text-[var(--foreground)]">Skills needed:</span>
          <ul className="flex flex-wrap gap-1.5" aria-label="Skills needed">
            {opening.skills.map((skill) => (
              <li key={skill} className="glass-field rounded-full border border-[var(--border)] px-2.5 py-0.5 text-xs text-[var(--foreground)]">
                {skill}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-12 space-y-6">
        {opening.description && (
          <section aria-labelledby="role-about" className="reveal glass rounded-3xl border border-[var(--border)] p-6 sm:p-10">
            <h2 id="role-about" className="text-2xl font-bold text-[var(--foreground)]">
              About the role
            </h2>
            <div className="mt-4 whitespace-pre-line text-base leading-relaxed text-[var(--foreground)]/90 sm:text-lg">
              {opening.description}
            </div>
          </section>
        )}

        {/* "What you would do" and "What we look for": each list is hidden when empty */}
        {lists.length > 0 && (
          <div className={`reveal glass grid gap-10 rounded-3xl border border-[var(--border)] p-6 sm:p-10 ${lists.length === 2 ? 'md:grid-cols-2' : ''}`}>
            {lists.map((l) => (
              <section key={l.id} aria-labelledby={l.id}>
                <h2 id={l.id} className="text-2xl font-bold text-[var(--foreground)]">
                  {l.title}
                </h2>
                <ul className="mt-5 space-y-3">
                  {l.items.map((item, i) => (
                    <li key={i} className="flex gap-3 text-base text-[var(--foreground)]/90">
                      <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-start)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        <section aria-labelledby="role-apply" className="reveal glass-strong rounded-3xl border border-[var(--border)] p-6 sm:p-10">
          {isOpen ? (
            <>
              <h2 id="role-apply" className="text-2xl font-bold text-[var(--foreground)]">
                Apply
              </h2>
              {opening.apply_url ? (
                <p className="mt-3 text-[var(--muted)]">The application form opens in a new tab.</p>
              ) : (
                <p className="mt-3 text-[var(--muted)]">
                  Applications use one shared Google Form. It opens in a new tab. Mention that you are applying for{' '}
                  <span className="font-medium text-[var(--foreground)]">{opening.title}</span>.
                </p>
              )}
              <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
                <a
                  href={applyUrlFor(opening)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
                >
                  Apply now<span className="sr-only"> for {opening.title} (opens the application form in a new tab)</span> →
                </a>
                {note && <p className="text-sm text-[var(--muted)]">{note}</p>}
              </div>
            </>
          ) : (
            <>
              <h2 id="role-apply" className="text-2xl font-bold text-[var(--foreground)]">
                Applications closed
              </h2>
              <p className="mt-3 text-[var(--muted)]">
                <Link href="/openings" className="font-medium text-[var(--accent-start)] hover:underline">
                  See what is open now
                </Link>
                , or{' '}
                <Link href="/contact?for=student" className="font-medium text-[var(--accent-start)] hover:underline">
                  send us a message
                </Link>{' '}
                if you have a question about this position.
              </p>
            </>
          )}
        </section>
      </div>
    </article>
  );
}
