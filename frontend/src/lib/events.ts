import { getEvents, type Loaded, type TfqxEvent } from '@/lib/api';

/*
 * Events. The "Events" menu and footer links, the sitemap entry and the Home "Upcoming events"
 * strip only appear once at least one published event exists (upcoming or past).
 */

export const EVENTS_TZ = 'Asia/Kolkata';
export const EVENTS_TZ_LABEL = 'IST';

/**
 * Whether any published event exists (upcoming or past). `ok: false` when the API couldn't be
 * reached: the root layout then shows the Events link anyway (the /events page explains when there
 * is nothing yet), so a slow backend never hides it; the sitemap leaves /events out.
 */
export async function hasPublishedEvents(): Promise<Loaded<boolean>> {
  try {
    const d = await getEvents('upcoming');
    return { ok: true, items: d.upcoming_count + d.past_count > 0 };
  } catch {
    return { ok: false };
  }
}

/** Up to `limit` upcoming published events, soonest first. `ok: false` when the API couldn't be reached. */
export async function getUpcomingEvents(limit = 2): Promise<Loaded<TfqxEvent[]>> {
  try {
    return { ok: true, items: (await getEvents('upcoming')).items.slice(0, limit) };
  } catch {
    return { ok: false };
  }
}

const dayFmt = new Intl.DateTimeFormat('en-GB', { timeZone: EVENTS_TZ, day: 'numeric', month: 'long', year: 'numeric' });
const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: EVENTS_TZ, hour: 'numeric', minute: '2-digit', hour12: true });
const dayKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: EVENTS_TZ }).format(d);

const time = (d: Date) => timeFmt.format(d).replace(' ', ' ');

/**
 * When an event happens, in India time with the label, e.g.
 * "20 December 2026, 6:00 pm to 7:30 pm IST" or, across days,
 * "20 December 2026, 6:00 pm to 21 December 2026, 1:00 pm IST".
 */
export function formatEventWhen(startsAt: string, endsAt: string | null): string {
  const s = new Date(startsAt);
  const start = `${dayFmt.format(s)}, ${time(s)}`;
  if (!endsAt) return `${start} ${EVENTS_TZ_LABEL}`;
  const e = new Date(endsAt);
  const end = dayKey(s) === dayKey(e) ? time(e) : `${dayFmt.format(e)}, ${time(e)}`;
  return `${start} to ${end} ${EVENTS_TZ_LABEL}`;
}

/** Anchor of an event's card on /events (there is no separate page per event). */
export const eventHref = (id: string) => `/events#event-${encodeURIComponent(id)}`;
