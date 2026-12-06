/** The core team, shown on /about and the home page. One list, used by both. */

// Names, titles and photos as on the current site (decision 4: keep titles until the team confirms).
// TODO(content): a line of background / short bio for each person (content document, item 15).
// Hidden until supplied. Final team list and titles: item 14.
export type TeamMember = {
  name: string;
  /** Path under /public */
  image: string;
  /** Photo framing, passed to TeamAvatar */
  position?: string;
  zoom?: number;
  origin?: string;
  role: string;
  linkedin: string;
};

export const TEAM: TeamMember[] = [
  {
    name: 'Saumya Singh',
    image: '/team/saumya-singh.jpg',
    position: '50% 0%',
    zoom: 1.9,
    origin: '50% 24%',
    role: 'Business Development Head',
    linkedin: 'https://www.linkedin.com/in/-saumyasingh-',
  },
  {
    name: 'Dwarika Verma',
    image: '/team/dwarika-verma.jpg',
    position: '50% 0%',
    role: 'Founding Member',
    linkedin: 'https://www.linkedin.com/in/dwarika-verma1706',
  },
  {
    name: 'Kartikey Kumar',
    image: '/team/kartikey-kumar.jpg',
    position: '50% 0%',
    zoom: 1.2,
    origin: '50% 100%',
    role: 'Founding Member',
    linkedin: 'https://www.linkedin.com/in/ikartikyy',
  },
  {
    name: 'Radhika Rao',
    image: '/team/radhika-rao.jpg',
    position: '50% 0%',
    role: 'Corporate Relations Head',
    linkedin: 'https://www.linkedin.com/in/radhika-rao-44ab0a304',
  },
];
