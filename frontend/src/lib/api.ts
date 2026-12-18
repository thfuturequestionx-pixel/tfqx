/**
 * Where requests go.
 *  - On the server (rendering pages) we call the API directly, using API_URL.
 *  - In the browser we call this site's own address (/api/..., /files/...). next.config.ts
 *    forwards those to the API. So it works from any device (a phone can't reach "localhost"
 *    on your computer) and no CORS setup is needed.
 */
const SERVER_API_URL = (process.env.API_URL ?? 'http://localhost:8000').replace(/\/$/, '');
const apiBase = () => (typeof window === 'undefined' ? SERVER_API_URL : '');

/** The four areas, in this order everywhere (Finance became the fourth area in December 2026). */
export const AREAS = ['Strategy', 'Finance', 'Data & Analytics', 'Market & Business Intelligence'] as const;
export type Area = (typeof AREAS)[number];

/** Project categories, in display order: the four areas, then "Other". */
export const CATEGORIES = [...AREAS, 'Other'] as const;
export type Category = (typeof CATEGORIES)[number];

/** Names used before December 2026. The API normalises them; links may still carry them. */
const LEGACY_CATEGORIES: Record<string, Category> = {
  Analytics: 'Data & Analytics',
  'Market Intelligence': 'Market & Business Intelligence',
};

/** A category from a URL or old data, as a current category name (undefined if unknown). */
export function toCategory(value: string | undefined | null): Category | undefined {
  if (!value) return undefined;
  const name = LEGACY_CATEGORIES[value] ?? value;
  return CATEGORIES.find((c) => c === name);
}

/** "project" is shown on /work; "capital_forum" is a Capital Forum report (never on /work). */
export const PROJECT_KINDS = ['project', 'capital_forum'] as const;
export type ProjectKind = (typeof PROJECT_KINDS)[number];

export const PROJECT_KIND_LABEL: Record<ProjectKind, string> = {
  project: 'Project',
  capital_forum: 'Capital Forum report',
};

export const AUTHOR_TYPES = ['host', 'group', 'individual'] as const;
export type AuthorType = (typeof AUTHOR_TYPES)[number];

/** Label used in filters and form dropdowns. */
export const AUTHOR_TYPE_LABEL: Record<AuthorType, string> = {
  host: 'TFQX',
  group: 'Groups',
  individual: 'Individuals',
};

export interface ProjectLink {
  label: string;
  url: string;
}

export interface ProjectInput {
  title: string;
  summary: string;
  description: string;
  category: Category;
  author_type: AuthorType;
  author_name: string;
  members: string[];
  tags: string[];
  cover_image: string | null;
  links: ProjectLink[];
  completed_on: string | null; // YYYY-MM-DD
  featured: boolean;
  kind: ProjectKind;
  // Case-study fields: optional, "" when not set
  /** One line, shown on cards instead of the summary when set (max 160). */
  outcome: string;
  question: string;
  approach: string;
  findings: string;
  client_quote: string;
  /** Shown only together with client_quote. */
  client_quote_by: string;
  /** Capital Forum reports: the PDF, as an uploaded /files/... path or an http(s) URL */
  report_file: string | null;
}

export interface Project extends ProjectInput {
  id: string;
  created_at: string;
  updated_at: string;
  views: number;
}

export interface ProjectList {
  items: Project[];
  total: number;
}

export interface CategoryCount {
  category: Category;
  count: number;
}

/** Public page for a project. Capital Forum reports get their own pages in Step 6. */
export const workHref = (id: string) => `/work/${encodeURIComponent(id)}`;

/** Public page for a Capital Forum report (kind "capital_forum"). */
export const reportHref = (id: string) => `/capital-forum/${encodeURIComponent(id)}`;

export const ENQUIRY_TYPES = ['company', 'student', 'other'] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];
export type EnquiryStatus = 'new' | 'handled';

/** "Start a project" areas: the four areas, or not sure (docs/website-content.md). */
export const ENQUIRY_AREAS = [...AREAS, 'Not sure'] as const;
export type EnquiryArea = (typeof ENQUIRY_AREAS)[number];

export interface EnquiryInput {
  type: EnquiryType;
  name: string;
  email: string;
  organization: string;
  message: string;
  // Start a project (optional; leave out or send "" / null when not given)
  stage?: string;
  area?: EnquiryArea | null;
  timeline?: string;
  budget?: string;
  /** Website or LinkedIn: a full http(s) URL or a bare domain (the API adds https://) */
  company_url?: string | null;
  /** Honeypot: always empty for real people */
  website: string;
}

export interface Enquiry {
  id: string;
  type: EnquiryType;
  name: string;
  email: string;
  organization: string;
  message: string;
  // Empty / null on enquiries sent before December 2026, and on student / other enquiries
  stage: string;
  area: EnquiryArea | null;
  timeline: string;
  budget: string;
  company_url: string | null;
  status: EnquiryStatus;
  created_at: string;
}

export interface EnquiryList {
  items: Enquiry[];
  total: number;
  new_count: number;
}

export const STUDY_YEARS = ['First year', 'Second year', 'Third year', 'Fourth year', 'Postgraduate', 'Other'] as const;
export type StudyYear = (typeof STUDY_YEARS)[number];
export type OpeningStatus = 'open' | 'closed';

/** A project opening or a role opening. Openings saved before December 2026 are "project". */
export const OPENING_KINDS = ['project', 'role'] as const;
export type OpeningKind = (typeof OPENING_KINDS)[number];
export type ApplicationStatus = 'new' | 'shortlisted' | 'declined';

export interface OpeningInput {
  title: string;
  group: string;
  summary: string;
  description: string;
  eligibility: string;
  commitment: string;
  duration: string;
  order: number;
  status: OpeningStatus;
  kind: OpeningKind;
  /** This opening's application form (http/https); null = the default form in lib/apply.ts */
  apply_url: string | null;
  /** Last day to apply, YYYY-MM-DD; hidden from the public list once that day has ended (India time) */
  deadline: string | null;
  /** Skills needed, short strings (optional) */
  skills: string[];
  /** e.g. "4 to 5 students" (optional, "" when not set) */
  team_size: string;
  /** "What you would do" on the opening's page; at most 8 items of 160 characters. Empty = hidden. */
  responsibilities: string[];
  /** "What we look for" on the opening's page; at most 8 items of 160 characters. Empty = hidden. */
  requirements: string[];
}

export interface Opening extends OpeningInput {
  id: string;
  created_at: string;
  updated_at: string;
  /** The deadline day has ended (India time) */
  deadline_passed: boolean;
  /** Not accepting applications: status "closed" or deadline passed */
  closed: boolean;
  /** Open, and the deadline is 7 days away or less (India time). Calculated by the API. */
  closing_soon: boolean;
}

/** Public page for an opening. */
export const openingHref = (id: string) => `/openings/${encodeURIComponent(id)}`;

/** What the host sees: an opening plus how many applications it has. */
export interface OpeningWithCounts extends Opening {
  applications: number;
  new_applications: number;
}

export interface ApplicationInput {
  name: string;
  email: string;
  college: string;
  year: StudyYear;
  message: string;
  link: string | null;
  /** Honeypot: always empty for real people */
  website: string;
}

export interface Application {
  id: string;
  opening_id: string;
  opening_title: string;
  name: string;
  email: string;
  college: string;
  year: StudyYear;
  message: string;
  link: string | null;
  status: ApplicationStatus;
  created_at: string;
}

export interface ApplicationList {
  items: Application[];
  total: number;
  new_count: number;
}

/** Uploaded files are stored as /files/... paths, which this site forwards to the API. */
export function assetUrl(path: string | null | undefined): string | null {
  return path || null;
}

export class ApiError extends Error {
  status: number;
  /** Validation errors by field name (422 responses), e.g. { company_url: "enter a web address…" } */
  fields: Record<string, string>;
  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

async function toApiError(res: Response): Promise<ApiError> {
  let message = `Request failed (${res.status})`;
  const fields: Record<string, string> = {};
  try {
    const body = await res.json();
    if (Array.isArray(body.detail)) {
      for (const d of body.detail) {
        const field = Array.isArray(d.loc) && d.loc[0] === 'body' ? d.loc[1] : undefined;
        if (typeof field === 'string' && !(field in fields)) fields[field] = String(d.msg).replace(/^Value error, /, '');
      }
    }
    if (typeof body.detail === 'string') {
      message = body.detail;
    } else if (Array.isArray(body.detail) && body.detail.length > 0) {
      const first = body.detail[0];
      const field = Array.isArray(first.loc)
        ? first.loc.filter((p: unknown) => p !== 'body').join(' → ')
        : '';
      message = field ? `${field}: ${first.msg}` : String(first.msg);
    }
  } catch {
    // response had no JSON body
  }
  return new ApiError(res.status, message, fields);
}

/** Human-readable text for anything thrown by the helpers below. */
export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof TypeError) return 'Could not reach the server. Is the API running?';
  return 'Something went wrong. Please try again.';
}

// ---------- Public reads (used by server components) ----------

export async function getProjects(params: {
  category?: Category;
  author_type?: AuthorType;
  /** Without it, every kind is listed (the host dashboard relies on that). */
  kind?: ProjectKind;
  q?: string;
  featured?: boolean;
  /** "published": newest completed_on first (Capital Forum's publish date) */
  sort?: 'recent' | 'views' | 'published';
  limit?: number;
  skip?: number;
}): Promise<ProjectList> {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') qs.set(key, String(value));
  }
  const res = await fetch(`${apiBase()}/api/projects?${qs}`, { cache: 'no-store' });
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

/** How many projects each category has. Categories with none are left out. */
export async function getCategoryCounts(kind?: ProjectKind): Promise<CategoryCount[]> {
  const qs = kind ? `?kind=${kind}` : '';
  const res = await fetch(`${apiBase()}/api/projects/categories${qs}`, { cache: 'no-store' });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()).items;
}

export async function getProject(id: string): Promise<Project | null> {
  const res = await fetch(`${apiBase()}/api/projects/${encodeURIComponent(id)}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

/** Tells the API that someone opened a project page (the API ignores repeat visits). */
export function recordView(id: string): void {
  fetch(`${apiBase()}/api/projects/${encodeURIComponent(id)}/view`, { method: 'POST', keepalive: true }).catch(() => {
    // view counting must never get in the visitor's way
  });
}

// ---------- Host actions (used by the /host page, in the browser) ----------

export async function login(username: string, password: string): Promise<string> {
  const res = await fetch(`${apiBase()}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()).access_token;
}

export async function verifyToken(token: string): Promise<boolean> {
  const res = await fetch(`${apiBase()}/api/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
  return res.ok;
}

export async function saveProject(token: string, input: ProjectInput, id?: string): Promise<Project> {
  const res = await fetch(`${apiBase()}/api/projects${id ? `/${id}` : ''}`, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

export async function deleteProject(token: string, id: string): Promise<void> {
  const res = await fetch(`${apiBase()}/api/projects/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await toApiError(res);
}

export async function uploadFile(token: string, file: File): Promise<{ url: string; filename: string }> {
  const body = new FormData();
  body.append('file', file);
  const res = await fetch(`${apiBase()}/api/uploads`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

// ---------- Enquiries ----------

/** Public: anyone can send one. */
export async function submitEnquiry(input: EnquiryInput): Promise<void> {
  const res = await fetch(`${apiBase()}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await toApiError(res);
}

/** Host only. */
export async function getEnquiries(
  token: string,
  params: { status?: EnquiryStatus; limit?: number; skip?: number } = {},
): Promise<EnquiryList> {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) qs.set(key, String(value));
  }
  const res = await fetch(`${apiBase()}/api/enquiries?${qs}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

export async function setEnquiryStatus(token: string, id: string, status: EnquiryStatus): Promise<Enquiry> {
  const res = await fetch(`${apiBase()}/api/enquiries/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

export async function deleteEnquiry(token: string, id: string): Promise<void> {
  const res = await fetch(`${apiBase()}/api/enquiries/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await toApiError(res);
}

// ---------- Openings (open positions for students) ----------

/** Public: the positions that are open right now. */
export async function getOpenings(): Promise<Opening[]> {
  const res = await fetch(`${apiBase()}/api/openings`, { cache: 'no-store' });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()).items;
}

/** Public: one opening (closed ones too, so a shared link can say "applications are closed"). */
export async function getOpening(id: string): Promise<Opening | null> {
  const res = await fetch(`${apiBase()}/api/openings/${encodeURIComponent(id)}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

/** Public: apply for a position. */
export async function applyToOpening(id: string, input: ApplicationInput): Promise<void> {
  const res = await fetch(`${apiBase()}/api/openings/${encodeURIComponent(id)}/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await toApiError(res);
}

/** Host only. */
export async function getOpeningsToManage(token: string): Promise<OpeningWithCounts[]> {
  const res = await fetch(`${apiBase()}/api/openings/manage`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()).items;
}

export async function saveOpening(token: string, input: OpeningInput, id?: string): Promise<Opening> {
  const res = await fetch(`${apiBase()}/api/openings${id ? `/${id}` : ''}`, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

export async function deleteOpening(token: string, id: string): Promise<void> {
  const res = await fetch(`${apiBase()}/api/openings/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await toApiError(res);
}

export async function getApplications(
  token: string,
  params: { opening_id?: string; status?: ApplicationStatus; limit?: number; skip?: number } = {},
): Promise<ApplicationList> {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') qs.set(key, String(value));
  }
  const res = await fetch(`${apiBase()}/api/applications?${qs}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

export async function setApplicationStatus(token: string, id: string, status: ApplicationStatus): Promise<Application> {
  const res = await fetch(`${apiBase()}/api/applications/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

export async function deleteApplication(token: string, id: string): Promise<void> {
  const res = await fetch(`${apiBase()}/api/applications/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await toApiError(res);
}
// ---------- Events ----------

export const EVENT_KINDS = ['workshop', 'talk', 'competition', 'orientation', 'other'] as const;
export type EventKind = (typeof EVENT_KINDS)[number];
export type EventStatus = 'published' | 'draft';

export const EVENT_KIND_LABEL: Record<EventKind, string> = {
  workshop: 'Workshop',
  talk: 'Talk',
  competition: 'Competition',
  orientation: 'Orientation',
  other: 'Event',
};

export interface EventInput {
  title: string;
  kind: EventKind;
  description: string;
  organiser: string;
  /** ISO 8601 with a time zone; the API stores UTC */
  starts_at: string;
  ends_at: string | null;
  venue: string;
  online_url: string | null;
  registration_url: string | null;
  /** An uploaded file (/files/...) or an http(s) address */
  image: string | null;
  status: EventStatus;
}

export interface TfqxEvent extends EventInput {
  id: string;
  created_at: string;
  updated_at: string;
  /** The event has ended (its end time, or its start time when it has none) */
  finished: boolean;
}

export interface EventList {
  items: TfqxEvent[];
  upcoming_count: number;
  past_count: number;
}

export type EventWhen = 'upcoming' | 'past';

/** Public: published events, all or one group, with the counts of both groups. */
export async function getEvents(when?: EventWhen, init: RequestInit = { cache: 'no-store' }): Promise<EventList> {
  const res = await fetch(`${apiBase()}/api/events${when ? `?when=${when}` : ''}`, init);
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

export async function getEventsToManage(token: string): Promise<TfqxEvent[]> {
  const res = await fetch(`${apiBase()}/api/events/manage`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()).items;
}

export async function saveEvent(token: string, input: EventInput, id?: string): Promise<TfqxEvent> {
  const res = await fetch(`${apiBase()}/api/events${id ? `/${id}` : ''}`, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

export async function deleteEvent(token: string, id: string): Promise<void> {
  const res = await fetch(`${apiBase()}/api/events/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await toApiError(res);
}

// ---------- Team ----------

export const TEAM_SECTIONS = ['leadership', 'directorate', 'associate'] as const;
export type TeamSection = (typeof TEAM_SECTIONS)[number];
export type TeamStatus = 'published' | 'draft';

export const TEAM_SECTION_LABEL: Record<TeamSection, string> = {
  leadership: 'Leadership',
  directorate: 'Directorates',
  associate: 'Associates',
};

export interface TeamEntryInput {
  /** Empty for an open role */
  name: string;
  title: string;
  section: TeamSection;
  /** /files/... (uploaded) or /team/... (a site photo); null = initials */
  photo: string | null;
  linkedin: string | null;
  order: number;
  /** An open role: a "We're hiring" card linking to /openings */
  vacant: boolean;
  status: TeamStatus;
}

export interface TeamEntry extends TeamEntryInput {
  id: string;
  created_at: string;
  updated_at: string;
}

/** Public: published entries, by section then order. Cached for a minute (pages stay static). */
export async function getTeam(): Promise<TeamEntry[]> {
  const res = await fetch(`${apiBase()}/api/team`, { next: { revalidate: 60 } });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()).items;
}

export async function getTeamToManage(token: string): Promise<TeamEntry[]> {
  const res = await fetch(`${apiBase()}/api/team/manage`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()).items;
}

export async function saveTeamEntry(token: string, input: TeamEntryInput, id?: string): Promise<TeamEntry> {
  const res = await fetch(`${apiBase()}/api/team${id ? `/${id}` : ''}`, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw await toApiError(res);
  return res.json();
}

export async function deleteTeamEntry(token: string, id: string): Promise<void> {
  const res = await fetch(`${apiBase()}/api/team/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw await toApiError(res);
}

/** Saves a new order: the ids get order 10, 20, 30... in this sequence. Returns every entry. */
export async function reorderTeam(token: string, ids: string[]): Promise<TeamEntry[]> {
  const res = await fetch(`${apiBase()}/api/team/reorder`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ ids }),
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()).items;
}

/** Uploads a team photo; the API crops, cleans and converts it. Returns its /files/ path. */
export async function uploadTeamPhoto(token: string, file: File): Promise<string> {
  const body = new FormData();
  body.append('file', file);
  const res = await fetch(`${apiBase()}/api/team/photo`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()).url;
}
