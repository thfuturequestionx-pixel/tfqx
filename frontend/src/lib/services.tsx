import type { ReactNode } from 'react';

/**
 * The three services / teams. Wording from docs/website-content.md (Services); names follow
 * the teams (decision 2 in CLAUDE.md). Used by /services and the home page.
 */
export type Service = {
  name: string;
  /** One line for the home page cards. */
  summary: string;
  /** Full description of what the team works on (Services page). */
  covers: string;
  /** What the client receives. null = not supplied yet, so the line is hidden. */
  receives: string | null;
  icon: ReactNode;
};

// TODO(content): for each service, example questions we answer, a typical timeline and a
// sample output (content document, item 10). Hidden until supplied.
export const SERVICES: Service[] = [
  {
    name: 'Strategy',
    summary: 'Market entry, expansion, customer acquisition and business model review.',
    covers: 'Market entry, expansion, customer acquisition and business model review.',
    receives: 'A strategy deck and recommendations.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 8.5l-2 5-5 2 2-5 5-2z" />
      </svg>
    ),
  },
  {
    name: 'Data & Analytics',
    summary: 'Performance and financial analysis, dashboards and decision support.',
    covers:
      'Performance and financial analysis, dashboards and decision support, using tools such as Excel, SQL and Power BI.',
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
    summary: 'Industry trends, competitors, target markets and customer behaviour.',
    covers: 'Industry trends, competitors, target markets and customer behaviour.',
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

/** The route for students (docs/website-content.md, Join Us → How it works).
 * TODO(content): a line on each step, e.g. how selection works (items 28 and 29). Hidden until supplied. */
export const STUDENT_STEPS: Step[] = [
  { title: 'Apply' },
  { title: 'Selection' },
  { title: 'Placed in a team' },
  { title: 'Work on a project' },
];
