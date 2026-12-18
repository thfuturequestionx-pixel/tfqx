'use client';

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import TeamAvatar from '@/components/TeamAvatar';
import {
  ApiError,
  deleteTeamEntry,
  errorMessage,
  getTeamToManage,
  reorderTeam,
  saveTeamEntry,
  TEAM_SECTION_LABEL,
  TEAM_SECTIONS,
  uploadTeamPhoto,
  type TeamEntry,
  type TeamEntryInput,
  type TeamSection,
  type TeamStatus,
} from '@/lib/api';

const inputCls =
  'mt-1 w-full rounded-xl border border-[var(--border)] glass-field px-3 py-2 text-sm font-normal text-[var(--foreground)] placeholder:text-[var(--muted)]/70';
const labelCls = 'block text-sm font-medium text-[var(--foreground)]';
const hintCls = 'mt-1 block text-xs font-normal text-[var(--muted)]';
const primaryBtn =
  'rounded-full bg-[var(--foreground)] px-5 py-2.5 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90 disabled:opacity-50';
const ghostBtn =
  'rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40 disabled:opacity-40';

const SECTION_HINT: Record<TeamSection, string> = {
  leadership: 'The main row on the About page and the team strip on the home page.',
  directorate: 'The Directorates cards on the About page.',
  associate: 'Small round photos on the About page. The section only shows once something in it is published.',
};

const FIELD_LABEL: Record<string, string> = { name: 'Name', title: 'Title', linkedin: 'LinkedIn link', photo: 'Photo' };

/** The API's validation messages, in plain English. */
function friendlyError(err: unknown): string {
  if (err instanceof ApiError && Object.keys(err.fields).length > 0) {
    return Object.entries(err.fields)
      .map(([field, msg]) => {
        const label = FIELD_LABEL[field] ?? field;
        const max = msg.match(/at most (\d+) characters/);
        if (max) return `${label} is too long: use ${max[1]} characters or fewer.`;
        if (field === 'linkedin') return 'LinkedIn link: paste the full address, starting with https://';
        return `${label}: ${msg.charAt(0).toUpperCase()}${msg.slice(1)}.`;
      })
      .join(' ');
  }
  if (err instanceof ApiError && err.status === 422 && /name is required/.test(err.message)) {
    return 'Please enter a name, or tick "This is an open role".';
  }
  return errorMessage(err);
}

const toInput = (e: TeamEntry): TeamEntryInput => ({
  name: e.name,
  title: e.title,
  section: e.section,
  photo: e.photo,
  linkedin: e.linkedin,
  order: e.order,
  vacant: e.vacant,
  status: e.status,
});

/** /host Team tab: the people on the About page and the home page team strip. */
export default function TeamManager({ token, onUnauthorized }: { token: string; onUnauthorized: () => void }) {
  const [items, setItems] = useState<TeamEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<TeamEntry | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fail = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) return onUnauthorized();
      setError(friendlyError(err));
    },
    [onUnauthorized],
  );

  const load = useCallback(async () => {
    try {
      setItems(await getTeamToManage(token));
      setError('');
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  }, [token, fail]);

  useEffect(() => {
    let cancelled = false;
    getTeamToManage(token)
      .then((data) => {
        if (cancelled) return;
        setItems(data);
        setError('');
      })
      .catch((err) => {
        if (!cancelled) fail(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [token, fail]);

  const label = (e: TeamEntry) => (e.vacant ? `${e.title} (open role)` : e.name);

  async function togglePublished(e: TeamEntry) {
    const status: TeamStatus = e.status === 'published' ? 'draft' : 'published';
    setBusy(true);
    try {
      await saveTeamEntry(token, { ...toInput(e), status }, e.id);
      setMessage(status === 'published' ? `"${label(e)}" is now shown on the website.` : `"${label(e)}" is now hidden.`);
      await load();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function move(section: TeamSection, index: number, delta: -1 | 1) {
    const list = items.filter((e) => e.section === section);
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    const ids = list.map((e) => e.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    setBusy(true);
    try {
      setItems(await reorderTeam(token, ids));
      setMessage(`Moved "${label(list[index])}" ${delta < 0 ? 'up' : 'down'}.`);
      setError('');
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  async function remove(e: TeamEntry) {
    const what = e.vacant ? `the open role "${e.title}"` : `${e.name} (${e.title})`;
    if (!window.confirm(`Remove ${what} from the team page? This can't be undone.`)) return;
    setBusy(true);
    try {
      await deleteTeamEntry(token, e.id);
      setMessage(`Removed ${what}.`);
      await load();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  }

  const nextOrder = (section: TeamSection) =>
    Math.min(10000, Math.max(0, ...items.filter((e) => e.section === section).map((e) => e.order)) + 10);

  return (
    <section aria-label="Team" className="space-y-8">
      <div className="space-y-2">
        <p className="text-sm text-[var(--muted)]">
          The people on the About page and the team strip on the home page. Only entries marked &ldquo;Shown&rdquo;
          appear on the website, within about a minute. While nothing is shown here, the website uses its
          built-in list.
        </p>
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
            + Add a person or open role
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
        <TeamForm
          key={editing?.id ?? 'new'}
          token={token}
          initial={editing}
          nextOrder={nextOrder}
          onUnauthorized={onUnauthorized}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSaved={async (saved) => {
            setMessage(editing ? `Saved "${label(saved)}".` : `Added "${label(saved)}".`);
            setShowForm(false);
            setEditing(null);
            await load();
          }}
        />
      )}

      {loading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : (
        TEAM_SECTIONS.map((section) => {
          const list = items.filter((e) => e.section === section);
          return (
            <div key={section}>
              <h2 className="text-lg font-semibold text-[var(--foreground)]">{TEAM_SECTION_LABEL[section]}</h2>
              <p className="text-xs text-[var(--muted)]">{SECTION_HINT[section]}</p>
              {list.length === 0 ? (
                <p className="mt-3 rounded-2xl border border-[var(--border)] glass p-4 text-sm text-[var(--muted)]">
                  Nobody here yet.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] glass">
                  {list.map((e, i) => (
                    <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        {e.vacant ? (
                          <span
                            aria-hidden="true"
                            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-[var(--border)] text-xl text-[var(--muted)]"
                          >
                            +
                          </span>
                        ) : (
                          <TeamAvatar name={e.name} image={e.photo} size="sm" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--foreground)]">
                            {e.vacant ? e.title : e.name}
                            <span
                              className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                                e.status === 'published'
                                  ? 'bg-[var(--accent-soft)] text-[var(--accent-start)]'
                                  : 'border border-[var(--border)] text-[var(--muted)]'
                              }`}
                            >
                              {e.status === 'published' ? 'Shown' : 'Hidden'}
                            </span>
                          </p>
                          <p className="text-xs text-[var(--muted)]">
                            {e.vacant ? 'Open role: shows a “We’re hiring” card' : e.title}
                            {!e.vacant && !e.photo && ' · no photo (shows initials)'}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className={ghostBtn}
                          disabled={busy || i === 0}
                          onClick={() => move(section, i, -1)}
                          aria-label={`Move ${label(e)} up`}
                        >
                          ↑ Up
                        </button>
                        <button
                          type="button"
                          className={ghostBtn}
                          disabled={busy || i === list.length - 1}
                          onClick={() => move(section, i, 1)}
                          aria-label={`Move ${label(e)} down`}
                        >
                          ↓ Down
                        </button>
                        <button
                          type="button"
                          className={ghostBtn}
                          disabled={busy}
                          onClick={() => {
                            setEditing(e);
                            setShowForm(true);
                            setMessage('');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          Edit<span className="sr-only"> {label(e)}</span>
                        </button>
                        <button type="button" className={ghostBtn} disabled={busy} onClick={() => togglePublished(e)}>
                          {e.status === 'published' ? 'Hide' : 'Show on website'}
                          <span className="sr-only"> {label(e)}</span>
                        </button>
                        <button
                          type="button"
                          className={`${ghostBtn} text-[var(--danger)]`}
                          disabled={busy}
                          onClick={() => remove(e)}
                        >
                          Remove<span className="sr-only"> {label(e)}</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })
      )}
    </section>
  );
}

/* ----------------------------------------------------------------- form */

function TeamForm({
  token,
  initial,
  nextOrder,
  onSaved,
  onCancel,
  onUnauthorized,
}: {
  token: string;
  initial: TeamEntry | null;
  nextOrder: (section: TeamSection) => number;
  onSaved: (saved: TeamEntry) => void | Promise<void>;
  onCancel: () => void;
  onUnauthorized: () => void;
}) {
  const [f, setF] = useState({
    section: (initial?.section ?? 'leadership') as TeamSection,
    vacant: initial?.vacant ?? false,
    name: initial?.name ?? '',
    title: initial?.title ?? '',
    photo: initial?.photo ?? '',
    linkedin: initial?.linkedin ?? '',
    status: (initial?.status ?? 'published') as TeamStatus,
  });
  const [busy, setBusy] = useState<'save' | 'photo' | null>(null);
  const [error, setError] = useState('');

  const set = <K extends keyof typeof f>(key: K, value: (typeof f)[K]) => setF((prev) => ({ ...prev, [key]: value }));
  const fail = (err: unknown) => {
    if (err instanceof ApiError && err.status === 401) return onUnauthorized();
    setError(friendlyError(err));
  };

  async function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy('photo');
    setError('');
    try {
      set('photo', await uploadTeamPhoto(token, file));
    } catch (err) {
      fail(err);
    } finally {
      setBusy(null);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const name = f.name.trim();
    const title = f.title.trim();
    const linkedin = f.linkedin.trim();
    if (!f.vacant && !name) return setError('Please enter a name, or tick "This is an open role".');
    if (!title) return setError('Please enter a title, for example "Director of Research".');
    if (linkedin && !/^https?:\/\/\S+\.\S+/.test(linkedin)) {
      return setError('LinkedIn link: paste the full address, starting with https://');
    }
    setBusy('save');
    setError('');
    const input: TeamEntryInput = {
      section: f.section,
      vacant: f.vacant,
      name: f.vacant ? '' : name,
      title,
      photo: f.vacant ? null : f.photo || null,
      linkedin: f.vacant ? null : linkedin || null,
      // New entries go to the end of their section; moving one to another section puts it at the end there
      order: initial && initial.section === f.section ? initial.order : nextOrder(f.section),
      status: f.status,
    };
    try {
      await onSaved(await saveTeamEntry(token, input, initial?.id));
    } catch (err) {
      fail(err);
    } finally {
      setBusy(null);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6 rounded-2xl border border-[var(--border)] glass p-6">
      <h2 className="text-xl font-semibold text-[var(--foreground)]">
        {initial ? 'Edit team entry' : 'Add a person or open role'}
      </h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={labelCls}>
          Where it appears
          <select className={inputCls} value={f.section} onChange={(e) => set('section', e.target.value as TeamSection)}>
            {TEAM_SECTIONS.map((s) => (
              <option key={s} value={s}>
                {TEAM_SECTION_LABEL[s]}
              </option>
            ))}
          </select>
          <span className={hintCls}>{SECTION_HINT[f.section]}</span>
        </label>
        <label className={labelCls}>
          Visibility
          <select className={inputCls} value={f.status} onChange={(e) => set('status', e.target.value as TeamStatus)}>
            <option value="published">Shown on the website</option>
            <option value="draft">Hidden (only visible here)</option>
          </select>
        </label>

        <label className="flex items-start gap-3 text-sm font-medium text-[var(--foreground)] sm:col-span-2">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4"
            checked={f.vacant}
            onChange={(e) => set('vacant', e.target.checked)}
          />
          <span>
            This is an open role (no person)
            <span className={hintCls}>
              Shows a &ldquo;We&rsquo;re hiring&rdquo; card with the title, linking to the Openings page.
            </span>
          </span>
        </label>

        {!f.vacant && (
          <label className={labelCls}>
            Name
            <input
              className={inputCls}
              value={f.name}
              onChange={(e) => set('name', e.target.value)}
              maxLength={80}
              autoComplete="off"
            />
            <span className={hintCls}>As it should appear on the website, e.g. a first name only.</span>
          </label>
        )}
        <label className={labelCls}>
          Title
          <input
            className={inputCls}
            value={f.title}
            onChange={(e) => set('title', e.target.value)}
            maxLength={100}
            placeholder={f.vacant ? 'e.g. Director of Research' : 'e.g. Vice President'}
          />
        </label>
        {!f.vacant && (
          <label className={`${labelCls} sm:col-span-2`}>
            LinkedIn link
            <input
              type="url"
              className={inputCls}
              value={f.linkedin}
              onChange={(e) => set('linkedin', e.target.value)}
              placeholder="https://www.linkedin.com/in/…"
            />
            <span className={hintCls}>Optional.</span>
          </label>
        )}
      </div>

      {!f.vacant && (
        <div className="space-y-3">
          <p className={labelCls}>Photo</p>
          <div className="flex flex-wrap items-center gap-4">
            <TeamAvatar name={f.name || '?'} image={f.photo || null} size="md" />
            <div className="flex flex-wrap items-center gap-3">
              <label className={`${ghostBtn} cursor-pointer`}>
                {busy === 'photo' ? 'Uploading…' : f.photo ? 'Replace photo' : 'Upload photo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={onPhoto}
                  disabled={busy !== null}
                />
              </label>
              {f.photo && (
                <button type="button" className={ghostBtn} onClick={() => set('photo', '')}>
                  Remove photo
                </button>
              )}
            </div>
          </div>
          <p className={hintCls}>
            Upload a square photo of at least 600px with the face in the centre. Photos are cropped and cleaned
            automatically. Without a photo, the person&rsquo;s initials are shown.
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-[var(--danger)]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy !== null} className={primaryBtn}>
          {busy === 'save' ? 'Saving…' : initial ? 'Save changes' : 'Add to the team'}
        </button>
        <button type="button" onClick={onCancel} disabled={busy !== null} className={ghostBtn}>
          Cancel
        </button>
      </div>
    </form>
  );
}
