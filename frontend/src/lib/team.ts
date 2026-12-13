/**
 * The team on /about (all sections) and the home page (main row only). Updated 12 December 2026.
 *
 * Earlier members (four people, with photos) were removed from this list on 12 December 2026; their
 * names, titles, LinkedIn links and photos are in git history (commit 11edfa6 and before).
 *
 * Photos: square, cropped around the face, metadata stripped, under /public/team/. Main and
 * directorate photos 800px (under 150KB) or the source's own size when smaller (Saniya Singh's is
 * 600px: never upscaled); associate photos 160px (under 30KB). A missing photo shows the initials
 * circle. Kartikey's and Saniya Singh's photos: supplied 13 December 2026; Saumya's: 13 December 2026. When a photo changes,
 * give the file a new name: the image optimiser, browsers and CDNs cache photos by their address.
 * TODO(content): a line of background / short bio for each person (content document, item 15).
 */
export type TeamMember = {
  name: string;
  role: string;
  /** Path under /public; null = no photo yet (initials circle) */
  image: string | null;
  linkedin?: string;
};

/** Main row: only these two. */
export const TEAM: TeamMember[] = [
  {
    name: 'Kartikey',
    role: 'Founder & President',
    image: '/team/kartikey-2026-12.jpg',
    linkedin: 'https://www.linkedin.com/in/ikartikyy',
  },
  // TODO(content): Saumya's LinkedIn link, if wanted.
  { name: 'Saumya', role: 'Vice President', image: '/team/saumya-2026-12.jpg' },
];

/** A directorate seat: filled (with a person) or open ("We're hiring", links to /openings). */
export type Directorate = { role: string; member: { name: string; image: string | null } | null };

export const DIRECTORATES: Directorate[] = [
  { role: 'Director of Corporate Relations', member: { name: 'Saniya Singh', image: '/team/saniya-singh.jpg' } },
  { role: 'Director of Research', member: null },
  { role: 'Director of Strategy', member: null },
  { role: 'Director of Business Development', member: null },
];

/**
 * Associates: a compact grid of small round photos with the name and "Associate".
 * No associates have been hired yet (13 December 2026). Once they are: TODO(content) names and photos
 * from the team (160px square photos under /public/team/associates/).
 * The whole section is hidden while this is empty.
 */
export type Associate = { name: string; image: string | null };

export const ASSOCIATES: Associate[] = [];
