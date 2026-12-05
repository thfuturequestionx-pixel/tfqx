import type { MetadataRoute } from 'next';
import { getProjects, workHref } from '@/lib/api';
import { PUBLIC_ROUTES, SITE_URL } from '@/lib/site';

const MAX_PAGES = 20; // 20 × 50 = up to 1,000 project pages

/** Every published project page on /work. Any API failure gives [] (static pages only). */
async function projectEntries(): Promise<MetadataRoute.Sitemap> {
  try {
    const entries: MetadataRoute.Sitemap = [];
    for (let page = 0; page < MAX_PAGES; page++) {
      const { items, total } = await getProjects({ kind: 'project', limit: 50, skip: page * 50 });
      for (const p of items) {
        entries.push({ url: `${SITE_URL}${workHref(p.id)}`, lastModified: p.updated_at, changeFrequency: 'monthly', priority: 0.6 });
      }
      if (entries.length >= total || items.length === 0) break;
    }
    return entries;
  } catch {
    return [];
  }
}

/** Public routes from the site plan (docs/website-content.md, section 2), plus project pages. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = PUBLIC_ROUTES.map((path) => ({
    url: `${SITE_URL}${path === '/' ? '' : path}`,
    changeFrequency: 'weekly',
    priority: path === '/' ? 1 : 0.7,
  }));
  return [...staticEntries, ...(await projectEntries())];
}
