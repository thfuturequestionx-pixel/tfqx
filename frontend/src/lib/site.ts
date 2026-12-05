/**
 * Site-wide settings shared by the header, footer, metadata and sitemap.
 * Content comes from docs/website-content.md; do not invent values here.
 */

/** Public address of the site. No domain yet, so it comes from the environment. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export const SITE_NAME = 'TFQX';

export const SITE_DESCRIPTION =
  'TFQX is a student-led Strategy & Analytics Lab. We help startups answer real business questions through strategy, data and market intelligence, delivered by student teams, with structured analysis and evidence-backed recommendations.';

export type NavLink = { label: string; href: string };

/** Main menu, in the order set by the content document. */
export const NAV_LINKS: NavLink[] = [
  { label: 'Services', href: '/services' },
  { label: 'How We Work', href: '/how-we-work' },
  { label: 'Work', href: '/work' },
  { label: 'Capital Forum', href: '/capital-forum' },
  { label: 'About', href: '/about' },
  { label: 'Join Us', href: '/join' },
  { label: 'Openings', href: '/openings' },
];

export const START_PROJECT_HREF = '/contact?for=company';

export const LEGAL_LINKS: NavLink[] = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Disclaimer', href: '/disclaimer' },
];

export const SOCIAL_LINKS = {
  linkedin: 'https://www.linkedin.com/company/the-future-questionx/',
  instagram: 'https://www.instagram.com/thefuturequestionx',
} as const;

// TODO(content): one official TFQX email address (content document, item 16).
// The footer hides the email block while this is null.
export const CONTACT_EMAIL: string | null = null;

/** Public routes in the plan (docs/website-content.md, section 2), for the sitemap. */
export const PUBLIC_ROUTES = [
  '/',
  ...NAV_LINKS.map((l) => l.href),
  '/contact',
  ...LEGAL_LINKS.map((l) => l.href),
];

/** The three teams. Their names are also the service / area names (decision 2 in CLAUDE.md). */
export const TEAMS = ['Strategy', 'Data & Analytics', 'Market & Business Intelligence'] as const;

/**
 * Links in the empty state of /openings (decision 6: no email sign-up).
 * TODO(content): confirm both URLs. LinkedIn could be SOCIAL_LINKS.linkedin above; the contact
 * link could be the official email (item 16) or a contact page. Each link is hidden while null.
 */
export const OPENINGS_EMPTY_LINKS: { linkedin: string | null; contact: string | null } = {
  linkedin: null,
  contact: null,
};
