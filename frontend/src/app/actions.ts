'use server';

import { updateTag } from 'next/cache';
import { CACHE_TAGS, type CacheTag } from '@/lib/api';

/*
 * On-demand refresh of the public pages after a change in /host.
 *
 * A server action (a POST to the page that uses it, not a route under /api, which next.config.ts
 * forwards to the backend). Server actions can be called by anyone who finds their id, so this one
 * first checks the host's login token with the backend (GET /api/auth/me) and does nothing unless
 * it is valid. No secret or extra environment variable is needed: the backend is the judge.
 */

const API_URL = (process.env.API_URL ?? 'http://localhost:8000').replace(/\/$/, '');
const ALLOWED = new Set<string>(Object.values(CACHE_TAGS));

/** Expires the cached public data for `tags` if `token` is a valid host token. Returns whether it did. */
export async function refreshPublicPages(token: string, tags: CacheTag[]): Promise<boolean> {
  if (typeof token !== 'string' || !token || token.length > 4096 || !Array.isArray(tags)) return false;
  const wanted = [...new Set(tags)].filter((t) => typeof t === 'string' && ALLOWED.has(t));
  if (wanted.length === 0) return false;
  try {
    const res = await fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return false;
  } catch {
    return false;
  }
  // updateTag: the next visit waits for fresh data instead of being served the old copy once more.
  // Pages that used these fetches (static or dynamic, the root layout's Events link included) are
  // invalidated with them.
  for (const tag of wanted) updateTag(tag);
  return true;
}
