/**
 * The team on /about (all sections) and the home page (main row only). Updated 12 December 2026.
 *
 * Earlier members (four people, with photos) were removed from this list on 12 December 2026; their
 * names, titles, LinkedIn links and photos are in git history (commit 11edfa6 and before).
 *
 * Photos: square, cropped around the face, metadata stripped, under /public/team/. Main and
 * directorate photos 800px (under 150KB); associate photos 160px (under 30KB). A missing photo
 * shows the initials circle.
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
    image: '/team/kartikey.jpg',
    linkedin: 'https://www.linkedin.com/in/ikartikyy',
  },
  // TODO(content): Saumya's photo (and LinkedIn link, if wanted). Initials until then.
  { name: 'Saumya', role: 'Vice President', image: null },
];

/** A directorate seat: filled (with a person) or open ("We're hiring", links to /openings). */
export type Directorate = { role: string; member: { name: string; image: string | null } | null };

export const DIRECTORATES: Directorate[] = [
  // TODO(content): Saniya Singh's photo (the attached photo did not reach the build). Initials until then.
  { role: 'Director of Corporate Relations', member: { name: 'Saniya Singh', image: null } },
  { role: 'Director of Research', member: null },
  { role: 'Director of Strategy', member: null },
  { role: 'Director of Business Development', member: null },
];

/**
 * Associates: a compact grid of small round photos with the name and "Associate".
 * TODO(content): names and photos from the team (160px square photos under /public/team/associates/).
 * The whole section is hidden while this is empty.
 */
export type Associate = { name: string; image: string | null };

export const ASSOCIATES: Associate[] = [];
