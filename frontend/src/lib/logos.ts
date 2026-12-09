/**
 * Logo strips on Home. Each strip is hidden until it has at least one logo.
 * Put the files in public/logos/ and list them here.
 *
 * TODO(content): "Where our people have worked" needs the organisations and permission to show
 * their logos; "Worked with" needs the startups TFQX has delivered projects for, with their
 * consent. Never list an organisation without confirmation.
 */
export type Logo = { name: string; src: string; width: number; height: number; href?: string };

/** "Where our people have worked" */
export const PEOPLE_WORKED_AT: Logo[] = [];

/** "Worked with" */
export const WORKED_WITH: Logo[] = [];
