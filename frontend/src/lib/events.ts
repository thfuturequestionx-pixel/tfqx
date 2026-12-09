/**
 * Events are not built yet (they are the next step). Until then nothing is published, so the
 * "Events" menu and footer links and the "Upcoming events" block on Home stay hidden.
 *
 * TODO(content): replace with a read from the events API once the Events feature exists.
 */
export type UpcomingEvent = { id: string; title: string; date: string; summary: string; href: string };

export async function getUpcomingEvents(): Promise<UpcomingEvent[]> {
  return [];
}

export async function hasPublishedEvents(): Promise<boolean> {
  return (await getUpcomingEvents()).length > 0;
}
