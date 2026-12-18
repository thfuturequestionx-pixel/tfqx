import type { ReactNode } from 'react';

/**
 * The four services / verticals, in the area order (Strategy, Finance, Data & Analytics, Market &
 * Business Intelligence). Card titles and paragraphs are the approved text of 12 December 2026.
 * `name` is the short area name used by filters, forms and the database; `title` is used on the
 * Services page and the Home "What we do" cards only. Used by /services and the home page.
 */
export type Service = {
  /** Short area name (AREAS in lib/api.ts) */
  name: string;
  /** Card title */
  title: string;
  /** Full paragraph, shown in full on the cards */
  description: string;
  /** What the client receives. null = not supplied yet, so the line is hidden. */
  receives: string | null;
  icon: ReactNode;
};

// TODO(content): for each service, example questions we answer, a typical timeline and a
// sample output (content document, item 10). Hidden until supplied.
export const SERVICES: Service[] = [
  {
    name: 'Strategy',
    title: 'Strategy & Business Consulting',
    description:
      'We partner with businesses to solve strategic challenges, assess growth opportunities, evaluate business models and develop actionable plans for market entry, expansion and sustainable growth.',
    receives: 'A strategy deck and recommendations.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 8.5l-2 5-5 2 2-5 5-2z" />
      </svg>
    ),
  },
  {
    name: 'Finance',
    title: 'Finance & Investment Research',
    description:
      'Equity research, company valuation, financial statement analysis, investment thesis development and sector intelligence to support informed investment decisions.',
    // TODO(content): what the client receives from Finance & Investment Research (item 10). Hidden until supplied.
    receives: null,
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 19h16M5 15l4.5-4.5 3.5 3.5L19 8" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 8h4v4" />
      </svg>
    ),
  },
  {
    name: 'Data & Analytics',
    title: 'Data & Analytics',
    description:
      'From financial modelling and valuation to advanced dashboards and performance analytics, we turn complex datasets into measurable insights that drive business and investment decisions.',
    // TODO(content): what the client receives from Data & Analytics (item 10). Hidden until supplied.
    receives: null,
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path strokeLinecap="round" d="M5 20V10M12 20V4M19 20v-7" />
      </svg>
    ),
  },
  {
    name: 'Market & Business Intelligence',
    title: 'Market & Business Intelligence',
    description:
      'We conduct in-depth industry research, competitive intelligence, market assessments and consumer analysis to identify opportunities, evaluate risks and uncover insights that shape business strategy.',
    receives: 'A market report and competitor map.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path strokeLinecap="round" d="M20 20l-4.35-4.35" />
      </svg>
    ),
  },
];

/** A step in a StepRow. `description` stays empty until the content document supplies one. */
export type Step = { title: string; description?: string };

/** The four steps for startups (docs/website-content.md, Home → How we work; How We Work).
 * TODO(content): a one- or two-line description for each step — what happens, what we need from
 * you and what you get (content document, item 7). Hidden until supplied. */
export const STEPS: Step[] = [
  { title: 'Understand your needs' },
  { title: 'Define the scope' },
  { title: 'Agree the deliverables' },
  { title: 'Begin the project' },
];

/** The route for students (Join Us → How it works; approved text of 12 December 2026). */
export const STUDENT_STEPS: Step[] = [
  { title: 'Apply for a relevant project' },
  { title: 'Screening process' },
  { title: 'Personal or group interview', description: 'Depends on the participants' },
  { title: 'Selection email', description: 'Shortlisted candidates receive a congratulations email.' },
];
