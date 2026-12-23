import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import EventCard from '@/components/EventCard';
import PageHeader from '@/components/PageHeader';
import { getEvents, type EventList, type EventWhen } from '@/lib/api';
import { EVENTS_TZ_LABEL } from '@/lib/events';
import { SOCIAL_LINKS } from '@/lib/site';
import LoadFallback from '@/components/LoadFallback';

// Data loads can retry for up to 50 s while a sleeping backend wakes (lib/api.ts publicGet)
export const maxDuration = 60;

type SearchParams = Promise<{ when?: string | string[] }>;

const toWhen = (v: string | string[] | undefined): EventWhen | undefined => {
  const s = Array.isArray(v) ? v[0] : v;
  return s === 'upcoming' || s === 'past' ? s : undefined;
};

/** null = the API could not be reached */
const load = cache(async (when: EventWhen | undefined): Promise<EventList | null> => {
  try {
    return await getEvents(when);
  } catch {
    return null;
  }
});

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const when = toWhen((await searchParams).when);
  const data = await load(when);
  const any = !!data && data.upcoming_count + data.past_count > 0;
  return {
    title: 'Events',
    description: 'Workshops, talks, competitions and orientation sessions from TFQX, with dates and times in India time.',
    alternates: { canonical: '/events' },
    // An empty events page (or one that could not load) is not worth indexing
    robots: any ? undefined : { index: false, follow: true },
  };
}

const TABS: { when: EventWhen | undefined; label: string }[] = [
  { when: undefined, label: 'All' },
  { when: 'upcoming', label: 'Upcoming' },
  { when: 'past', label: 'Past' },
];

const panelCls = 'glass rounded-2xl border border-[var(--border)] p-8';
const linkCls = 'font-medium text-[var(--accent-start)] hover:underline';

export default async function EventsPage({ searchParams }: { searchParams: SearchParams }) {
  const when = toWhen((await searchParams).when);
  const data = await load(when);
  const total = data ? data.upcoming_count + data.past_count : 0;
  const count = (w: EventWhen | undefined) => (!data ? 0 : w === 'upcoming' ? data.upcoming_count : w === 'past' ? data.past_count : total);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <PageHeader
        badge="Events"
        title={
          <>
            TFQX <span className="text-gradient">events</span>
          </>
        }
        intro={`Workshops, talks, competitions and orientation sessions. Times are shown in India time (${EVENTS_TZ_LABEL}).`}
      />

      {data === null ? (
        <LoadFallback className="mt-12" message="Events are taking a moment to load. Please refresh in a few seconds." />
      ) : total === 0 ? (
        <div className={`mt-12 ${panelCls}`}>
          <p className="font-medium text-[var(--foreground)]">No events have been announced yet.</p>
          <p className="mt-2 text-[var(--muted)]">
            <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" className={linkCls}>
              Follow TFQX on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>{' '}
            to hear about the next one.
          </p>
        </div>
      ) : (
        <>
          {/* Plain links (?when=), rendered on the server, so they work without JavaScript and can be shared */}
          <nav aria-label="Show events" className="glass mt-12 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] p-4">
            {TABS.map((t) => {
              const active = t.when === when;
              return (
                <Link
                  key={t.label}
                  href={t.when ? `/events?when=${t.when}` : '/events'}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'border-transparent bg-[var(--foreground)] text-[var(--background)]'
                      : 'glass-field text-[var(--foreground)] hover:border-[var(--accent-start)]/40'
                  }`}
                >
                  {t.label} <span className="opacity-70">({count(t.when)})</span>
                </Link>
              );
            })}
          </nav>

          {data.items.length === 0 ? (
            <div className={`mt-10 ${panelCls}`}>
              <p className="font-medium text-[var(--foreground)]">
                {when === 'upcoming' ? 'No upcoming events right now.' : 'No past events yet.'}
              </p>
              <p className="mt-2">
                <Link href={when === 'upcoming' ? '/events?when=past' : '/events?when=upcoming'} className={linkCls}>
                  {when === 'upcoming' ? 'See past events' : 'See upcoming events'}
                </Link>
              </p>
            </div>
          ) : (
            <ul className="mt-10 grid gap-6 md:grid-cols-2">
              {data.items.map((ev) => (
                <li key={ev.id} className="reveal">
                  <EventCard event={ev} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
