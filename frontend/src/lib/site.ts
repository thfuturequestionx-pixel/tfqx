/**
 * Site-wide settings shared by the header, footer, metadata and sitemap.
 * Content comes from docs/website-content.md; do not invent values here.
 */

/** Public address of the site. No domain yet, so it comes from the environment. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export const SITE_NAME = 'TFQX';

export const SITE_DESCRIPTION =
  'TFQX is an organisation that helps startups answer real business questions through strategy, data and market intelligence.';

export type NavLink = { label: string; href: string };

/**
 * Main menu (centre of the header). "Events" is listed only while a published event exists
 * (see lib/events.ts); How We Work and Join Us live in the footer and are linked from Home.
 */
export const NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'Work', href: '/work' },
  { label: 'Capital Forum', href: '/capital-forum' },
  { label: 'Events', href: '/events' },
  { label: 'About', href: '/about' },
  { label: 'Openings', href: '/openings' },
];

export const EVENTS_HREF = '/events';

/** The menu with "Events" left out until there is a published event. */
export const navLinks = (showEvents: boolean) => NAV_LINKS.filter((l) => showEvents || l.href !== EVENTS_HREF);

/** Text link beside the "Start a project" button in the header, and the second button of the sticky bar. */
export const JOIN_LINK: NavLink = { label: 'Join', href: '/join' };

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

// TODO(content): the link to the TFQX WhatsApp community, if there is one. The footer icon is
// hidden while this is null.
export const WHATSAPP_URL: string | null = null;

// TODO(content): a link to the TFQX capability deck (a PDF or a shared file). The "View capability
// deck" button on Home is hidden while this is null.
export const CAPABILITY_DECK_URL: string | null = null;

// TODO(content): how quickly the team replies to messages, in their words (e.g. "We reply within
// N working days"), once they commit to it (content document, item 17). The line under the
// contact form is hidden while this is null.
export const REPLY_TIME: string | null = null;

// The team's address from the Capital Forum deck (content document, item 16). TODO(content): the
// team is confirming it; check the spelling ("thfuture…") before launch.
export const CONTACT_EMAIL: string | null = 'thfuturequestionx@gmail.com';

/** Public routes in the plan (docs/website-content.md, section 2), for the sitemap. */
export const PUBLIC_ROUTES = [
  // Events joins the sitemap with the Events feature
  ...navLinks(false).map((l) => l.href),
  '/how-we-work',
  '/join',
  '/contact',
  ...LEGAL_LINKS.map((l) => l.href),
];

/**
 * The three teams (and the three services, the tagline's "Three Teams"). The areas are a separate
 * list of four, with Finance (AREAS in lib/api.ts).
 * TODO(content): confirm whether Finance is also a fourth team / service. If so, add it here and add
 * its service text (covers, what you receive) to lib/services.tsx; nothing is shown until then.
 */
export const TEAMS = ['Strategy', 'Data & Analytics', 'Market & Business Intelligence'] as const;

/** Links in the empty state of /openings (decision 6: no email sign-up). Each is hidden if set to null. */
export const OPENINGS_EMPTY_LINKS: { linkedin: string | null; contact: string | null } = {
  linkedin: SOCIAL_LINKS.linkedin,
  contact: '/contact',
};

/** Footer link columns. "Events" is dropped from "Our work" until there is a published event. */
export const FOOTER_COLUMNS: { title: string; links: NavLink[] }[] = [
  {
    title: 'Our work',
    links: [
      { label: 'Services', href: '/services' },
      { label: 'Work', href: '/work' },
      { label: 'Capital Forum', href: '/capital-forum' },
      { label: 'Events', href: EVENTS_HREF },
    ],
  },
  {
    title: 'Join',
    links: [
      { label: 'Openings', href: '/openings' },
      { label: 'Join Us', href: '/join' },
      { label: 'How We Work', href: '/how-we-work' },
    ],
  },
  {
    title: 'Partner',
    links: [
      { label: 'Start a project', href: START_PROJECT_HREF },
      { label: 'About', href: '/about' },
    ],
  },
];

/** The short line on the left of the sticky bottom bar (from the closing band in the content document). */
export const STICKY_BAR_LINE = 'Have a business question?';
