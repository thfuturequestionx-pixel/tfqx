'use client';

import { useCallback, useEffect, useState, useSyncExternalStore, type ChangeEvent, type FormEvent } from 'react';
import EnquiriesPanel from '@/components/EnquiriesPanel';
import EventsManager from '@/components/EventsManager';
import OpeningsManager from '@/components/OpeningsManager';
import TeamManager from '@/components/TeamManager';
import {
  ApiError,
  AUTHOR_TYPES,
  CATEGORIES,
  PROJECT_KINDS,
  PROJECT_KIND_LABEL,
  reportHref,
  workHref,
  assetUrl,
  deleteProject,
  getEnquiries,
  getProjects,
  login,
  loginErrorMessage,
  saveProject,
  uploadFile,
  verifyToken,
  type AuthorType,
  type Category,
  type Project,
  type ProjectInput,
  type ProjectKind,
  type ProjectLink,
} from '@/lib/api';
import { friendlyError } from '@/lib/errors';

const TOKEN_KEY = 'tfqx-host-token';

const inputCls =
  'w-full rounded-xl border border-[var(--border)] glass-field px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)]/70';
const labelCls = 'block text-sm font-medium text-[var(--foreground)]';
const hintCls = 'mt-1 text-xs text-[var(--muted)]';
const primaryBtn =
  'rounded-full bg-[var(--foreground)] px-5 py-2.5 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90 disabled:opacity-50';
const ghostBtn =
  'rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40 disabled:opacity-50';

const AUTHOR_TYPE_OPTION: Record<AuthorType, string> = {
  host: 'TFQX itself',
  group: 'A group',
  individual: 'An individual',
};

/* ---------------------------------------------------------------- shell */

/*
 * The saved sign-in token lives in sessionStorage (cleared when the tab closes). This small store
 * lets React read it with useSyncExternalStore, so nothing calls setState synchronously inside an
 * effect. If storage is blocked, the token is kept in memory for this page instead.
 */
const tokenListeners = new Set<() => void>();
let memoryToken: string | null = null;

function readToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return memoryToken;
  }
}

function writeToken(token: string | null) {
  memoryToken = token;
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage unavailable: memoryToken still holds it for this page
  }
  tokenListeners.forEach((notify) => notify());
}

function subscribeToken(notify: () => void) {
  tokenListeners.add(notify);
  return () => tokenListeners.delete(notify);
}

export default function HostPanel() {
  // undefined = server render / hydration, before the browser's storage can be read
  const token = useSyncExternalStore(subscribeToken, readToken, () => undefined);
  // Result of checking the saved token with the API (once per token)
  const [checked, setChecked] = useState<string | null>(null);

  useEffect(() => {
    if (!token || checked === token) return;
    let cancelled = false;
    verifyToken(token)
      .then((ok) => {
        if (cancelled) return;
        if (ok) setChecked(token);
        else writeToken(null); // expired or invalid: back to the login form
      })
      .catch(() => {
        if (!cancelled) setChecked(token); // API unreachable: keep the token, show errors later
      });
    return () => {
      cancelled = true;
    };
  }, [token, checked]);

  const handleLogin = useCallback((t: string) => {
    setChecked(t); // just issued by the API, no need to check it again
    writeToken(t);
  }, []);

  const handleLogout = useCallback(() => writeToken(null), []);

  if (token === undefined) return null;
  if (!token) return <LoginForm onLogin={handleLogin} />;
  if (checked !== token) return null; // still checking a saved token
  return <Dashboard token={token} onLogout={handleLogout} />;
}

/* ---------------------------------------------------------------- login */

function LoginForm({ onLogin }: { onLogin: (token: string) => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<false | 'signing-in' | 'waking'>(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Read what is in the boxes right now. Not React state: browser autofill and password managers
    // can fill the boxes without the change events that would update it, so the state could be
    // empty or out of date while the boxes look right. Only the username is trimmed; a password is
    // sent exactly as typed.
    const form = new FormData(e.currentTarget);
    const username = String(form.get('username') ?? '').trim();
    const password = String(form.get('password') ?? '');
    if (!username || !password) {
      setError('Please enter your username and password.');
      return;
    }
    setBusy('signing-in');
    setError('');
    try {
      onLogin(await login(username, password, () => setBusy('waking')));
    } catch (err) {
      setError(loginErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="max-w-sm space-y-4 rounded-2xl border border-[var(--border)] glass p-6"
    >
      <h2 className="text-lg font-semibold text-[var(--foreground)]">Host login</h2>
      <label className={labelCls}>
        Username
        <input
          name="username"
          className={`${inputCls} mt-1 font-normal`}
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
        />
      </label>
      <label className={labelCls}>
        Password
        <input
          name="password"
          type="password"
          className={`${inputCls} mt-1 font-normal`}
          autoComplete="current-password"
          required
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-[var(--danger)]">
          {error}
        </p>
      )}
      <button type="submit" disabled={!!busy} className={primaryBtn}>
        {busy === 'waking' ? 'Waking the server…' : busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}

/* ------------------------------------------------------------ dashboard */

function Dashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [tab, setTab] = useState<'projects' | 'enquiries' | 'openings' | 'events' | 'team'>('projects');
  const [newCount, setNewCount] = useState(0);

  // Know about unread messages right away, even before the Enquiries tab is opened
  useEffect(() => {
    getEnquiries(token, { limit: 1 })
      .then((d) => setNewCount(d.new_count))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) onLogout();
      });
  }, [token, onLogout]);

  const tabBtn = (value: 'projects' | 'enquiries' | 'openings' | 'events' | 'team', label: string, badge?: number) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === value}
      onClick={() => setTab(value)}
      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
        tab === value
          ? 'border-transparent bg-[var(--foreground)] text-[var(--background)]'
          : 'border-[var(--border)] text-[var(--muted)] hover:text-[var(--foreground)]'
      }`}
    >
      {label}
      {badge ? (
        <span className="ml-2 rounded-full bg-[var(--accent-start)] px-2 py-0.5 text-xs text-[var(--background)]">
          {badge}
        </span>
      ) : null}
    </button>
  );

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Dashboard sections" className="flex flex-wrap gap-2">
          {tabBtn('projects', 'Projects')}
          {tabBtn('enquiries', 'Enquiries', newCount)}
          {tabBtn('openings', 'Openings')}
          {tabBtn('events', 'Events')}
          {tabBtn('team', 'Team')}
        </div>
        <button type="button" className={ghostBtn} onClick={onLogout}>
          Sign out
        </button>
      </div>

      {tab === 'projects' ? (
        <ProjectsTab token={token} onLogout={onLogout} />
      ) : tab === 'enquiries' ? (
        <EnquiriesPanel token={token} onUnauthorized={onLogout} onNewCountChange={setNewCount} />
      ) : tab === 'openings' ? (
        <OpeningsManager token={token} onUnauthorized={onLogout} />
      ) : tab === 'events' ? (
        <EventsManager token={token} onUnauthorized={onLogout} />
      ) : (
        <TeamManager token={token} onUnauthorized={onLogout} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------ projects tab */


function ProjectsTab({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Project | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) {
        onLogout(); // token expired
        return;
      }
      setError(friendlyError(err));
    },
    [onLogout],
  );

  const reload = useCallback(async () => {
    try {
      setProjects((await getProjects({ limit: 50 })).items);
      setError('');
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  // First load. (reload() is for after changes; here the state is only set once the request is back.)
  useEffect(() => {
    let cancelled = false;
    getProjects({ limit: 50 })
      .then((data) => {
        if (cancelled) return;
        setProjects(data.items);
        setError('');
      })
      .catch((err) => {
        if (!cancelled) handleError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [handleError]);

  async function remove(project: Project) {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    try {
      await deleteProject(token, project.id);
      setMessage('Project deleted.');
      await reload();
    } catch (err) {
      handleError(err);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center gap-3">
        {!showForm && (
          <button
            type="button"
            className={primaryBtn}
            onClick={() => {
              setEditing(null);
              setShowForm(true);
              setMessage('');
            }}
          >
            + New project
          </button>
        )}
      </div>

      {message && (
        <p role="status" className="text-sm text-[var(--accent-start)]">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-[var(--danger)]">
          {error}
        </p>
      )}

      {showForm && (
        <ProjectForm
          key={editing?.id ?? 'new'}
          token={token}
          initial={editing}
          onUnauthorized={onLogout}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSaved={async (saved) => {
            setMessage(editing ? `Updated "${saved.title}".` : `Published "${saved.title}".`);
            setShowForm(false);
            setEditing(null);
            await reload();
          }}
        />
      )}

      <section>
        <h2 className="text-xl font-semibold text-[var(--foreground)]">Published projects</h2>
        {loading ? (
          <p className="mt-4 text-sm text-[var(--muted)]">Loading…</p>
        ) : projects.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--muted)]">Nothing published yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] glass">
            {projects.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--foreground)]">
                    {p.title}
                    {p.featured && <span className="ml-2 text-xs text-[var(--accent-start)]">Featured</span>}
                    {p.kind === 'capital_forum' && (
                      <span className="ml-2 text-xs text-[var(--accent-start)]">{PROJECT_KIND_LABEL.capital_forum}</span>
                    )}
                  </p>
                  <p className="text-xs text-[var(--muted)]">
                    {p.category} · {p.author_name} · {p.views} {p.views === 1 ? 'view' : 'views'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={p.kind === 'capital_forum' ? reportHref(p.id) : workHref(p.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={ghostBtn}
                  >
                    View<span className="sr-only"> {p.title} (opens in a new tab)</span>
                  </a>
                  <button
                    type="button"
                    className={ghostBtn}
                    onClick={() => {
                      setEditing(p);
                      setShowForm(true);
                      setMessage('');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className={`${ghostBtn} text-[var(--danger)]`} onClick={() => remove(p)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/* ----------------------------------------------------------------- form */

type FormState = {
  title: string;
  summary: string;
  description: string;
  category: Category;
  kind: ProjectKind;
  authorType: AuthorType;
  authorName: string;
  members: string;
  tags: string;
  coverImage: string;
  reportFile: string;
  completedOn: string;
  featured: boolean;
  links: ProjectLink[];
  outcome: string;
  question: string;
  approach: string;
  findings: string;
  client_quote: string;
  client_quote_by: string;
};

function toState(p: Project | null): FormState {
  return {
    title: p?.title ?? '',
    summary: p?.summary ?? '',
    description: p?.description ?? '',
    category: p?.category ?? 'Strategy',
    kind: p?.kind ?? 'project',
    authorType: p?.author_type ?? 'host',
    authorName: p?.author_name ?? 'TFQX',
    members: p?.members.join(', ') ?? '',
    tags: p?.tags.join(', ') ?? '',
    coverImage: p?.cover_image ?? '',
    reportFile: p?.report_file ?? '',
    completedOn: p?.completed_on ?? '',
    featured: p?.featured ?? false,
    links: p?.links ?? [],
    outcome: p?.outcome ?? '',
    question: p?.question ?? '',
    approach: p?.approach ?? '',
    findings: p?.findings ?? '',
    client_quote: p?.client_quote ?? '',
    client_quote_by: p?.client_quote_by ?? '',
  };
}

const splitList = (s: string) =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

function ProjectForm({
  token,
  initial,
  onSaved,
  onCancel,
  onUnauthorized,
}: {
  token: string;
  initial: Project | null;
  onSaved: (project: Project) => void | Promise<void>;
  onCancel: () => void;
  onUnauthorized: () => void;
}) {
  const [f, setF] = useState<FormState>(() => toState(initial));
  const [busy, setBusy] = useState<'save' | 'cover' | 'file' | 'report' | null>(null);
  const [error, setError] = useState('');

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setF((prev) => ({ ...prev, [key]: value }));

  function fail(err: unknown) {
    if (err instanceof ApiError && err.status === 401) return onUnauthorized();
    setError(friendlyError(err));
  }

  async function onReportFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy('report');
    setError('');
    try {
      set('reportFile', (await uploadFile(token, file)).url);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(null);
    }
  }

  async function onCoverFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy('cover');
    setError('');
    try {
      set('coverImage', (await uploadFile(token, file)).url);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(null);
    }
  }

  async function onAttachment(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy('file');
    setError('');
    try {
      const { url, filename } = await uploadFile(token, file);
      setF((prev) => ({ ...prev, links: [...prev.links, { label: filename, url }] }));
    } catch (err) {
      fail(err);
    } finally {
      setBusy(null);
    }
  }

  const updateLink = (i: number, patch: Partial<ProjectLink>) =>
    setF((prev) => ({ ...prev, links: prev.links.map((l, idx) => (idx === i ? { ...l, ...patch } : l)) }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy('save');
    setError('');
    const input: ProjectInput = {
      title: f.title.trim(),
      summary: f.summary.trim(),
      description: f.description.trim(),
      category: f.category,
      kind: f.kind,
      author_type: f.authorType,
      author_name: f.authorName.trim(),
      members: splitList(f.members),
      tags: splitList(f.tags),
      cover_image: f.coverImage.trim() || null,
      report_file: f.reportFile.trim() || null,
      links: f.links
        .map((l) => ({ label: l.label.trim(), url: l.url.trim() }))
        .filter((l) => l.label || l.url),
      completed_on: f.completedOn || null,
      featured: f.featured,
      outcome: f.outcome.trim(),
      question: f.question.trim(),
      approach: f.approach.trim(),
      findings: f.findings.trim(),
      client_quote: f.client_quote.trim(),
      client_quote_by: f.client_quote_by.trim(),
    };
    try {
      await onSaved(await saveProject(token, input, initial?.id));
    } catch (err) {
      fail(err);
      setBusy(null);
    }
  }

  const cover = assetUrl(f.coverImage.trim() || null);

  return (
    <form
      onSubmit={submit}
      className="space-y-6 rounded-2xl border border-[var(--border)] glass p-6 sm:p-8"
    >
      <h2 className="text-xl font-semibold text-[var(--foreground)]">
        {initial ? 'Edit project' : 'New project'}
      </h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={`${labelCls} sm:col-span-2`}>
          Title
          <input
            className={`${inputCls} mt-1 font-normal`}
            value={f.title}
            onChange={(e) => set('title', e.target.value)}
            minLength={3}
            maxLength={120}
            required
          />
        </label>

        <label className={`${labelCls} sm:col-span-2`}>
          Short summary
          <textarea
            className={`${inputCls} mt-1 font-normal`}
            rows={2}
            value={f.summary}
            onChange={(e) => set('summary', e.target.value)}
            minLength={10}
            maxLength={300}
            required
          />
          <span className={hintCls}>Shown on the project card. 10–300 characters.</span>
        </label>

        <label className={`${labelCls} sm:col-span-2`}>
          Full description
          <textarea
            className={`${inputCls} mt-1 font-normal`}
            rows={8}
            value={f.description}
            onChange={(e) => set('description', e.target.value)}
            maxLength={10000}
          />
          <span className={hintCls}>Optional. Line breaks are kept.</span>
        </label>

        {/* Case-study fields don't apply to Capital Forum reports, so they are hidden for them
            (any values already saved are kept). */}
        {f.kind !== 'capital_forum' && (
          <>
            <p className="text-sm font-semibold text-[var(--foreground)] sm:col-span-2">Case study (all optional)</p>

            <label className={`${labelCls} sm:col-span-2`}>
              Outcome (one line)
              <input
                className={`${inputCls} mt-1 font-normal`}
                value={f.outcome}
                onChange={(e) => set('outcome', e.target.value)}
                maxLength={160}
              />
              <span className={hintCls}>
                Optional. Shown on project cards instead of the summary. {f.outcome.length} / 160
              </span>
            </label>

            <label className={`${labelCls} sm:col-span-2`}>
              The question
              <textarea
                className={`${inputCls} mt-1 font-normal`}
                rows={3}
                value={f.question}
                onChange={(e) => set('question', e.target.value)}
                maxLength={3000}
              />
              <span className={hintCls}>
                Optional. The business question the project answered. {f.question.length} / 3000
              </span>
            </label>

            <label className={`${labelCls} sm:col-span-2`}>
              Our approach
              <textarea
                className={`${inputCls} mt-1 font-normal`}
                rows={5}
                value={f.approach}
                onChange={(e) => set('approach', e.target.value)}
                maxLength={5000}
              />
              <span className={hintCls}>
                Optional. Line breaks are kept. {f.approach.length} / 5000
              </span>
            </label>

            <label className={`${labelCls} sm:col-span-2`}>
              Findings
              <textarea
                className={`${inputCls} mt-1 font-normal`}
                rows={5}
                value={f.findings}
                onChange={(e) => set('findings', e.target.value)}
                maxLength={5000}
              />
              <span className={hintCls}>
                Optional. Line breaks are kept. {f.findings.length} / 5000
              </span>
            </label>

            <label className={`${labelCls} sm:col-span-2`}>
              Client quote
              <textarea
                className={`${inputCls} mt-1 font-normal`}
                rows={3}
                value={f.client_quote}
                onChange={(e) => set('client_quote', e.target.value)}
                maxLength={600}
              />
              <span className={hintCls}>
                Optional. Shown only with an attribution, and only with the client&apos;s permission. {f.client_quote.length} / 600
              </span>
            </label>

            <label className={`${labelCls} sm:col-span-2`}>
              Quote attribution
              <input
                className={`${inputCls} mt-1 font-normal`}
                value={f.client_quote_by}
                onChange={(e) => set('client_quote_by', e.target.value)}
                maxLength={120}
                placeholder="Name, role, company"
              />
              <span className={hintCls}>
                Needed for the quote to show. {f.client_quote_by.length} / 120
              </span>
            </label>
          </>
        )}

        <label className={labelCls}>
          Type
          <select
            className={`${inputCls} mt-1 font-normal`}
            value={f.kind}
            onChange={(e) => set('kind', e.target.value as ProjectKind)}
          >
            {PROJECT_KINDS.map((k) => (
              <option key={k} value={k}>
                {PROJECT_KIND_LABEL[k]}
              </option>
            ))}
          </select>
          <span className={hintCls}>
            Capital Forum reports are not listed on the Work page. Choosing &ldquo;Capital Forum report&rdquo; adds a
            &ldquo;Report PDF&rdquo; section further down: that is where the report&rsquo;s PDF goes.
          </span>
        </label>

        <label className={labelCls}>
          Category
          <select
            className={`${inputCls} mt-1 font-normal`}
            value={f.category}
            onChange={(e) => set('category', e.target.value as Category)}
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>

        <label className={labelCls}>
          {f.kind === 'capital_forum' ? 'Publish date' : 'Completed on'}
          <input
            type="date"
            className={`${inputCls} mt-1 font-normal`}
            value={f.completedOn}
            onChange={(e) => set('completedOn', e.target.value)}
          />
          {f.kind === 'capital_forum' && (
            <span className={hintCls}>Shown on the report, and newest first in the Capital Forum archive.</span>
          )}
        </label>

        <label className={labelCls}>
          Project done by
          <select
            className={`${inputCls} mt-1 font-normal`}
            value={f.authorType}
            onChange={(e) => {
              const next = e.target.value as AuthorType;
              setF((prev) => ({
                ...prev,
                authorType: next,
                // keep the name sensible when switching to/from the host
                authorName: next === 'host' ? 'TFQX' : prev.authorName === 'TFQX' ? '' : prev.authorName,
              }));
            }}
          >
            {AUTHOR_TYPES.map((t) => (
              <option key={t} value={t}>
                {AUTHOR_TYPE_OPTION[t]}
              </option>
            ))}
          </select>
        </label>

        <label className={labelCls}>
          {f.authorType === 'group' ? 'Group name' : f.authorType === 'individual' ? 'Person name' : 'Name'}
          <input
            className={`${inputCls} mt-1 font-normal`}
            value={f.authorName}
            onChange={(e) => set('authorName', e.target.value)}
            maxLength={100}
            required
          />
        </label>

        <label className={`${labelCls} sm:col-span-2`}>
          Team members
          <input
            className={`${inputCls} mt-1 font-normal`}
            value={f.members}
            onChange={(e) => set('members', e.target.value)}
            placeholder="Asha, Ravi, Meera"
          />
          <span className={hintCls}>Optional. Separate names with commas.</span>
        </label>

        <label className={`${labelCls} sm:col-span-2`}>
          Tags
          <input
            className={`${inputCls} mt-1 font-normal`}
            value={f.tags}
            onChange={(e) => set('tags', e.target.value)}
            placeholder="fintech, valuation, case study"
          />
          <span className={hintCls}>Up to 8, separated by commas.</span>
        </label>
      </div>

      {/* Cover image */}
      <div className="space-y-3">
        <p className={labelCls}>Cover image</p>
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element -- preview of an API-hosted image
          <img src={cover} alt="Cover preview" className="aspect-[16/9] w-full max-w-xs rounded-xl object-cover" />
        )}
        <div className="flex flex-wrap items-center gap-3">
          <label className={`${ghostBtn} cursor-pointer`}>
            {busy === 'cover' ? 'Uploading…' : cover ? 'Replace image' : 'Upload image'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={onCoverFile}
              disabled={busy !== null}
            />
          </label>
          {cover && (
            <button type="button" className={ghostBtn} onClick={() => set('coverImage', '')}>
              Remove
            </button>
          )}
        </div>
        <p className={hintCls}>JPG, PNG or WebP, up to 15 MB. A 16:9 image works best.</p>
      </div>

      {/* Report PDF: Capital Forum reports only */}
      {f.kind === 'capital_forum' && (
        <div className="space-y-3">
          <p className={labelCls}>Report PDF</p>
          <p className={hintCls}>Attach the report&rsquo;s PDF here (not under &ldquo;Links and files&rdquo;).</p>
          {f.reportFile && (
            <p className="text-sm">
              <a
                href={assetUrl(f.reportFile) ?? f.reportFile}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--accent-start)] hover:underline"
              >
                Open the current PDF<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <label className={`${ghostBtn} cursor-pointer`}>
              {busy === 'report' ? 'Uploading…' : f.reportFile ? 'Replace PDF' : 'Upload PDF'}
              <input
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={onReportFile}
                disabled={busy !== null}
              />
            </label>
            {f.reportFile && (
              <button type="button" className={ghostBtn} onClick={() => set('reportFile', '')}>
                Remove
              </button>
            )}
          </div>
          <label className={`${labelCls} max-w-xl`}>
            Or a link to the PDF
            <input
              className={`${inputCls} mt-1 font-normal`}
              value={f.reportFile}
              onChange={(e) => set('reportFile', e.target.value)}
              placeholder="https://… or an uploaded /files/… path"
              maxLength={500}
            />
          </label>
          <p className={hintCls}>
            PDF, up to 15 MB. Shown as &ldquo;Download the report (PDF)&rdquo; on the report&apos;s page.
          </p>
        </div>
      )}

      {/* Links and files */}
      <div className="space-y-3">
        <p className={labelCls}>Links and files</p>
        <p className={hintCls}>
          Extra links or files shown on the page.
          {f.kind === 'capital_forum' && ' The report itself goes under “Report PDF” above.'}
        </p>
        {f.links.map((link, i) => (
          <div key={i} className="flex flex-wrap gap-2">
            <input
              className={`${inputCls} sm:w-48 sm:flex-none`}
              placeholder="Label"
              aria-label="Link label"
              value={link.label}
              onChange={(e) => updateLink(i, { label: e.target.value })}
              maxLength={60}
            />
            <input
              className={`${inputCls} min-w-0 flex-1`}
              placeholder="https://… or uploaded file"
              aria-label="Link address"
              value={link.url}
              onChange={(e) => updateLink(i, { url: e.target.value })}
            />
            <button
              type="button"
              className={ghostBtn}
              aria-label="Remove link"
              onClick={() => setF((prev) => ({ ...prev, links: prev.links.filter((_, idx) => idx !== i) }))}
            >
              ✕
            </button>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={ghostBtn}
            disabled={f.links.length >= 8}
            onClick={() => setF((prev) => ({ ...prev, links: [...prev.links, { label: '', url: '' }] }))}
          >
            + Add link
          </button>
          <label className={`${ghostBtn} cursor-pointer`}>
            {busy === 'file' ? 'Uploading…' : 'Upload PDF / image'}
            <input
              type="file"
              accept="application/pdf,image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={onAttachment}
              disabled={busy !== null || f.links.length >= 8}
            />
          </label>
        </div>
        <p className={hintCls}>Reports, decks, repositories, dashboards. Up to 8.</p>
      </div>

      <label className="flex items-center gap-3 text-sm font-medium text-[var(--foreground)]">
        <input
          type="checkbox"
          checked={f.featured}
          onChange={(e) => set('featured', e.target.checked)}
          className="h-4 w-4 accent-[var(--accent-start)]"
        />
        Feature this project (shown first)
      </label>

      {error && (
        <p role="alert" className="text-sm text-[var(--danger)]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy !== null} className={primaryBtn}>
          {busy === 'save' ? 'Saving…' : initial ? 'Save changes' : 'Publish project'}
        </button>
        <button type="button" onClick={onCancel} disabled={busy === 'save'} className={ghostBtn}>
          Cancel
        </button>
      </div>
    </form>
  );
}