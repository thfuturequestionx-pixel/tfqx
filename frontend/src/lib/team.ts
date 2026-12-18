import { getTeam, type TeamEntry, type TeamSection } from '@/lib/api';

/**
 * The team on /about (all sections) and the Home team strip (leadership only).
 *
 * Since 18 December 2026 the team is managed in /host (Team tab) and read from GET /api/team.
 * The list below is only the FALLBACK, shown when the API can't be reached or has no published
 * entries yet, so the page never goes blank. Once any entry is published in the database, the
 * database wins completely. backend/scripts/seed_team.py loads this same list into the database.
 *
 * Earlier members (four people, with photos) were removed on 12 December 2026; their names,
 * titles, LinkedIn links and photos are in git history (commit 11edfa6 and before).
 *
 * Photos: square, cropped around the face, metadata stripped. Site photos live in /public/team/
 * (rename the file whenever a photo changes: the image optimiser, browsers and CDNs cache photos
 * by their address). Photos uploaded in /host are processed by the API and served from /files/.
 * TODO(content): a line of background / short bio for each person (content document, item 15).
 */
export type TeamPerson = {
  /** Empty for an open role */
  name: string;
  title: string;
  section: TeamSection;
  /** /team/... or /files/...; null = initials circle */
  photo: string | null;
  linkedin?: string | null;
  /** An open role: a "We're hiring" card linking to /openings */
  vacant: boolean;
};

export const FALLBACK_TEAM: TeamPerson[] = [
  {
    section: 'leadership',
    name: 'Kartikey',
    title: 'Founder & President',
    photo: '/team/kartikey-2026-12.jpg',
    linkedin: 'https://www.linkedin.com/in/ikartikyy',
    vacant: false,
  },
  // TODO(content): Saumya's LinkedIn link, if wanted.
  { section: 'leadership', name: 'Saumya', title: 'Vice President', photo: '/team/saumya-2026-12.jpg', vacant: false },
  {
    section: 'directorate',
    name: 'Saniya Singh',
    title: 'Director of Corporate Relations',
    photo: '/team/saniya-singh.jpg',
    vacant: false,
  },
  { section: 'directorate', name: '', title: 'Director of Research', photo: null, vacant: true },
  { section: 'directorate', name: '', title: 'Director of Strategy', photo: null, vacant: true },
  { section: 'directorate', name: '', title: 'Director of Business Development', photo: null, vacant: true },
  // Associates: none hired yet (13 December 2026), so none in the fallback; the section stays hidden.
];

export type TeamData = {
  leadership: TeamPerson[];
  directorates: TeamPerson[];
  associates: TeamPerson[];
  /** Where the list came from (for debugging; not shown) */
  source: 'database' | 'fallback';
};

const fromEntry = (e: TeamEntry): TeamPerson => ({
  name: e.name,
  title: e.title,
  section: e.section,
  photo: e.photo,
  linkedin: e.linkedin,
  vacant: e.vacant,
});

/**
 * The team to show: published entries from the API (already sorted by section, then order), or
 * the fallback list when the API fails or has nothing published. Cached for a minute.
 */
export async function getTeamData(): Promise<TeamData> {
  let people: TeamPerson[] = FALLBACK_TEAM;
  let source: TeamData['source'] = 'fallback';
  try {
    const entries = await getTeam();
    if (entries.length > 0) {
      people = entries.map(fromEntry);
      source = 'database';
    }
  } catch {
    // API down: keep the fallback
  }
  return {
    leadership: people.filter((p) => p.section === 'leadership'),
    directorates: people.filter((p) => p.section === 'directorate'),
    associates: people.filter((p) => p.section === 'associate'),
    source,
  };
}
