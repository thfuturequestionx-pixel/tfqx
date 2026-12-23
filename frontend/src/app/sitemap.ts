import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { getOpenings, getProjects, openingHref, reportHref, workHref, type ProjectKind } from '@/lib/api';
import { hasPublishedEvents } from '@/lib/events';
import { EVENTS_HREF, PUBLIC_ROUTES, SITE_URL } from '@/lib/site';

const MAX_PAGES = 20; // 20 × 50 = up to 1,000 project pages

/** Every page of one kind: projects on /work, reports on /capital-forum. Any API failure gives []. */
async function projectEntries(kind: ProjectKind): Promise<MetadataRoute.Sitemap> {
  const href = kind === 'capital_forum' ? reportHref : workHref;
  try {
    const entries: MetadataRoute.Sitemap = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const { items, total } = await getProjects({ kind, limit: 50, skip: page * 50 });
      for (const p of items) {
        entries.push({ url: `${SITE_URL}${href(p.id)}`, lastModified: p.updated_at, changeFrequency: 'monthly', priority: 0.6 });
      }
      if (entries.length >= total || items.length === 0) break;
    }
    return entries;
  } catch {
    return [];
  }
}

/** Openings that are open now (the API leaves out closed ones). Any API failure gives []. */
async function openingEntries(): Promise<MetadataRoute.Sitemap> {
  try {
    return (await getOpenings()).map((o) => ({
      url: `${SITE_URL}${openingHref(o.id)}`,
      lastModified: o.updated_at,
      changeFrequency: 'weekly',
      priority: 0.5,
    }));
  } catch {
    return [];
  }
}

/** Public routes from the site plan (docs/website-content.md, section 2), plus project, report and opening pages. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Built per request (its data comes from the tagged fetch cache), so a failed load is never stored
  await connection();
  // /events is listed only once a published event exists (an empty /events page is noindex)
  const events = await hasPublishedEvents();
  const routes = events.ok && events.items ? [...PUBLIC_ROUTES, EVENTS_HREF] : PUBLIC_ROUTES;
  const staticEntries: MetadataRoute.Sitemap = routes.map((path) => ({
    url: `${SITE_URL}${path === '/' ? '' : path}`,
    changeFrequency: 'weekly',
    priority: path === '/' ? 1 : 0.7,
  }));
  const [projects, reports, openings] = await Promise.all([
    projectEntries('project'),
    projectEntries('capital_forum'),
    openingEntries(),
  ]);
  return [...staticEntries, ...projects, ...reports, ...openings];
}
