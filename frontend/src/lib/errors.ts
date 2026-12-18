import { ApiError, errorMessage } from '@/lib/api';

/**
 * Plain-English error messages for the /host forms (Projects, Openings, Events, Team).
 * Turns the API's validation messages, e.g. "title: String should have at least 3 characters",
 * into sentences such as "Title must be at least 3 characters."
 */

/** Field names as the forms label them. Unknown fields fall back to "Snake case" → "Snake case". */
const FIELD_LABELS: Record<string, string> = {
  title: 'Title',
  summary: 'Short summary',
  description: 'Description',
  category: 'Category',
  author_type: 'Project done by',
  author_name: 'Name',
  members: 'Team members',
  tags: 'Tags',
  cover_image: 'Cover image',
  links: 'Links and files',
  completed_on: 'Date',
  outcome: 'Outcome',
  question: 'The question',
  approach: 'Our approach',
  findings: 'Findings',
  client_quote: 'Client quote',
  client_quote_by: 'Quote attribution',
  report_file: 'Report PDF',
  group: 'Team',
  eligibility: 'Who can apply',
  commitment: 'Time commitment',
  duration: 'Duration',
  apply_url: 'Application link',
  deadline: 'Deadline',
  skills: 'Skills needed',
  team_size: 'Team size',
  responsibilities: 'What you would do',
  requirements: 'What we look for',
  kind: 'Type',
  organiser: 'Organiser',
  starts_at: 'Start time',
  ends_at: 'End time',
  venue: 'Venue',
  online_url: 'Online link',
  registration_url: 'Registration link',
  image: 'Image',
  name: 'Name',
  section: 'Where it appears',
  photo: 'Photo',
  linkedin: 'LinkedIn link',
};

/** Whole-form checks from the API (no single field), in plain English. */
const FORM_MESSAGES: [RegExp, string][] = [
  [/ends_at must not be before starts_at/, "The end time can't be before the start time."],
  [/name is required unless this is an open role/, 'Please enter a name, or tick "This is an open role".'],
];

const labelFor = (field: string) =>
  FIELD_LABELS[field] ?? field.charAt(0).toUpperCase() + field.slice(1).replace(/_/g, ' ');

/** One API message about one field, as a sentence. */
export function plainFieldMessage(field: string, raw: string): string {
  const label = labelFor(field);
  const msg = raw.replace(/^Value error, /, '');
  let m: RegExpMatchArray | null;
  if ((m = msg.match(/at least (\d+) characters?/))) return `${label} must be at least ${m[1]} characters.`;
  if ((m = msg.match(/at most (\d+) characters?/))) return `${label} must be at most ${m[1]} characters.`;
  if ((m = msg.match(/at least (\d+) items?/))) return `${label} needs at least ${m[1]}.`;
  if ((m = msg.match(/at most (\d+) items?/))) return `${label} can have at most ${m[1]} entries.`;
  if ((m = msg.match(/greater than or equal to (-?\d+)/))) return `${label} must be ${m[1]} or more.`;
  if ((m = msg.match(/less than or equal to (-?\d+)/))) return `${label} must be ${m[1]} or less.`;
  if (/^Field required/i.test(msg)) return `${label} is required.`;
  if (/http|web address|URL/i.test(msg)) return `${label}: paste the full link, starting with https://`;
  if (/valid date|date format/i.test(msg)) return `${label} must be a valid date.`;
  if (/valid datetime|timezone/i.test(msg)) return `${label} must be a valid date and time.`;
  if (/^Input should be /.test(msg)) return `${label}: please choose one of the options.`;
  return `${label}: ${msg.charAt(0).toUpperCase()}${msg.slice(1)}${/[.!?]$/.test(msg) ? '' : '.'}`;
}

/** Any error from the dashboard's API calls, as plain English. */
export function friendlyError(err: unknown): string {
  if (err instanceof ApiError) {
    const fields = Object.entries(err.fields);
    if (fields.length > 0) return fields.map(([f, msg]) => plainFieldMessage(f, msg)).join(' ');
    for (const [pattern, text] of FORM_MESSAGES) if (pattern.test(err.message)) return text;
    // "field → 0 → url: message" (a field inside a list) or "field: message"
    const m = err.message.match(/^([a-z_]+)(?: → [^:]+)?: (.+)$/);
    if (m && err.status === 422) return plainFieldMessage(m[1], m[2]);
    return err.message.replace(/^Value error, /, '');
  }
  return errorMessage(err);
}
