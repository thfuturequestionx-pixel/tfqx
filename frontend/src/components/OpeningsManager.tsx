'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AREAS,
  ApiError,
  deleteOpening,
  getOpeningsToManage,
  openingHref,
  saveOpening,
  OPENING_KINDS,
  type OpeningInput,
  type OpeningKind,
  type OpeningStatus,
  type OpeningWithCounts,
} from '@/lib/api';
import { friendlyError } from '@/lib/errors';

const inputCls =
  'mt-1 w-full rounded-xl border border-[var(--border)] glass-field px-3 py-2 text-sm font-normal text-[var(--foreground)] placeholder:text-[var(--muted)]/70';
const labelCls = 'block text-sm font-medium text-[var(--foreground)]';
const hintCls = 'mt-1 block text-xs font-normal text-[var(--muted)]';
const primaryBtn =
  'rounded-full bg-[var(--foreground)] px-5 py-2.5 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90 disabled:opacity-50';
const ghostBtn =
  'rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40 disabled:opacity-50';

const toInput = (o: OpeningWithCounts): OpeningInput => ({
  title: o.title,
  group: o.group,
  summary: o.summary,
  description: o.description,
  eligibility: o.eligibility,
  commitment: o.commitment,
  duration: o.duration,
  order: o.order,
  status: o.status,
  kind: o.kind,
  apply_url: o.apply_url,
  deadline: o.deadline,
  skills: o.skills,
  team_size: o.team_size,
  responsibilities: o.responsibilities ?? [],
  requirements: o.requirements ?? [],
});

/** One list item per line; blank lines dropped. The API allows at most 8 items of 160 characters. */
const LIST_MAX_ITEMS = 8;
const LIST_MAX_CHARS = 160;
const toLines = (text: string) =>
  text
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);

const KIND_LABEL: Record<OpeningKind, string> = { project: 'Project opening', role: 'Role' };

/** Add, edit, open/close and delete the openings listed on the /openings page. */
export default function OpeningsManager({ token, onUnauthorized }: { token: string; onUnauthorized: () => void }) {
  const [items, setItems] = useState<OpeningWithCounts[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<OpeningWithCounts | null>(null);
  const [showForm, setShowForm] = useState(false);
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
      setItems(await getOpeningsToManage(token));
      setError('');
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  }, [token, fail]);

  // First load. (load() is for after changes; here the state is only set once the request is back.)
  useEffect(() => {
    let cancelled = false;
    getOpeningsToManage(token)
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

  async function toggleStatus(o: OpeningWithCounts) {
    const status: OpeningStatus = o.status === 'open' ? 'closed' : 'open';
    try {
      await saveOpening(token, { ...toInput(o), status }, o.id);
      setMessage(status === 'open' ? `"${o.title}" is open for applications.` : `"${o.title}" is closed.`);
      await load();
    } catch (err) {
      fail(err);
    }
  }

  // Up/Down: the list is shown in its saved order; moving one renumbers the list 10, 20, 30...
  const [moving, setMoving] = useState(false);
  async function move(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const list = [...items];
    [list[index], list[target]] = [list[target], list[index]];
    setMoving(true);
    try {
      for (const [i, o] of list.entries()) {
        const order = (i + 1) * 10;
        if (o.order !== order) await saveOpening(token, { ...toInput(o), order }, o.id);
      }
      setMessage(`Moved "${items[index].title}" ${delta < 0 ? 'up' : 'down'}.`);
      await load();
    } catch (err) {
      fail(err);
    } finally {
      setMoving(false);
    }
  }
  const nextOrder = Math.min(10000, Math.max(0, ...items.map((o) => o.order)) + 10);

  async function remove(o: OpeningWithCounts) {
    if (!window.confirm(`Delete "${o.title}"? This cannot be undone.`)) return;
    try {
      await deleteOpening(token, o.id);
      setMessage('Opening deleted.');
      await load();
    } catch (err) {
      fail(err);
    }
  }

  // Suggestions for the Team field: the four teams first, then any other team already in use
  const groups = [...new Set([...AREAS, ...items.map((o) => o.group).filter(Boolean)])];

  return (
    <section aria-label="Openings" className="space-y-8">
      <div className="space-y-2">
        <p className="text-sm text-[var(--muted)]">
          These appear on the Openings page, under &ldquo;Project openings&rdquo; or &ldquo;Roles&rdquo;. Visitors only
          see open ones whose deadline has not passed. Each opening can have its own application form; without one,
          the default Google Form in <code>lib/apply.ts</code> is used.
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
            + New opening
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
        <OpeningForm
          key={editing?.id ?? 'new'}
          token={token}
          initial={editing}
          groups={groups}
          nextOrder={nextOrder}
          onUnauthorized={onUnauthorized}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSaved={async (saved) => {
            setMessage(editing ? `Updated "${saved.title}".` : `Added "${saved.title}".`);
            setShowForm(false);
            setEditing(null);
            await load();
          }}
        />
      )}

      {loading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-[var(--border)] glass p-6 text-sm text-[var(--muted)]">
          No openings yet. Add one and it will appear on the Openings page.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] glass">
          {items.map((o, i) => (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate font-medium text-[var(--foreground)]">
                  {o.title}
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                      !o.closed
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-start)]'
                        : 'border border-[var(--border)] text-[var(--muted)]'
                    }`}
                  >
                    {o.status !== 'open'
                      ? 'Closed'
                      : o.deadline_passed
                        ? 'Closed: deadline passed'
                        : o.closing_soon
                          ? 'Open: closing soon'
                          : 'Open'}
                  </span>
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {[
                    KIND_LABEL[o.kind],
                    o.group,
                    o.deadline && `Deadline ${o.deadline}`,
                    o.apply_url ? 'Own form' : 'Default form',
                    o.commitment,
                    o.duration,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={ghostBtn}
                  disabled={moving || i === 0}
                  onClick={() => move(i, -1)}
                  aria-label={`Move ${o.title} up`}
                >
                  ↑ Up
                </button>
                <button
                  type="button"
                  className={ghostBtn}
                  disabled={moving || i === items.length - 1}
                  onClick={() => move(i, 1)}
                  aria-label={`Move ${o.title} down`}
                >
                  ↓ Down
                </button>
                <a href={openingHref(o.id)} target="_blank" rel="noopener noreferrer" className={ghostBtn}>
                  View<span className="sr-only"> {o.title} (opens in a new tab)</span>
                </a>
                <button
                  type="button"
                  className={ghostBtn}
                  onClick={() => {
                    setEditing(o);
                    setShowForm(true);
                    setMessage('');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Edit
                </button>
                <button type="button" className={ghostBtn} onClick={() => toggleStatus(o)}>
                  {o.status === 'open' ? 'Close' : 'Reopen'}
                </button>
                <button type="button" className={`${ghostBtn} text-[var(--danger)]`} onClick={() => remove(o)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ----------------------------------------------------------------- form */

function OpeningForm({
  token,
  initial,
  groups,
  nextOrder,
  onSaved,
  onCancel,
  onUnauthorized,
}: {
  token: string;
  initial: OpeningWithCounts | null;
  groups: string[];
  /** Where a new opening goes: the end of the list */
  nextOrder: number;
  onSaved: (saved: { title: string }) => void | Promise<void>;
  onCancel: () => void;
  onUnauthorized: () => void;
}) {
  const [f, setF] = useState({
    title: initial?.title ?? '',
    group: initial?.group ?? '',
    summary: initial?.summary ?? '',
    description: initial?.description ?? '',
    eligibility: initial?.eligibility ?? '',
    commitment: initial?.commitment ?? '',
    duration: initial?.duration ?? '',
    order: String(initial?.order ?? nextOrder),
    status: (initial?.status ?? 'open') as OpeningStatus,
    kind: (initial?.kind ?? 'project') as OpeningKind,
    applyUrl: initial?.apply_url ?? '',
    deadline: initial?.deadline ?? '',
    skills: (initial?.skills ?? []).join(', '),
    teamSize: initial?.team_size ?? '',
    responsibilities: (initial?.responsibilities ?? []).join('\n'),
    requirements: (initial?.requirements ?? []).join('\n'),
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = <K extends keyof typeof f>(key: K, value: (typeof f)[K]) => setF((prev) => ({ ...prev, [key]: value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    // Check the lists here, so the message names the field instead of a generic API error
    for (const [label, text] of [
      ['What you would do', f.responsibilities],
      ['What we look for', f.requirements],
    ] as const) {
      const lines = toLines(text);
      if (lines.length > LIST_MAX_ITEMS || lines.some((l) => l.length > LIST_MAX_CHARS)) {
        setError(`"${label}" can have at most ${LIST_MAX_ITEMS} lines of ${LIST_MAX_CHARS} characters each.`);
        return;
      }
    }
    setBusy(true);
    setError('');
    const input: OpeningInput = {
      title: f.title.trim(),
      group: f.group.trim(),
      summary: f.summary.trim(),
      description: f.description.trim(),
      eligibility: f.eligibility.trim(),
      commitment: f.commitment.trim(),
      duration: f.duration.trim(),
      order: Number.isFinite(Number(f.order)) ? Math.round(Number(f.order)) : 100,
      status: f.status,
      kind: f.kind,
      apply_url: f.applyUrl.trim() || null,
      deadline: f.deadline || null,
      skills: f.skills
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      team_size: f.teamSize.trim(),
      responsibilities: toLines(f.responsibilities),
      requirements: toLines(f.requirements),
    };
    try {
      await onSaved(await saveOpening(token, input, initial?.id));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onUnauthorized();
      setError(friendlyError(err));
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-6 rounded-2xl border border-[var(--border)] glass p-6 sm:p-8"
    >
      <h2 className="text-xl font-semibold text-[var(--foreground)]">{initial ? 'Edit opening' : 'New opening'}</h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={`${labelCls} sm:col-span-2`}>
          Title
          <input
            className={inputCls}
            value={f.title}
            onChange={(e) => set('title', e.target.value)}
            minLength={3}
            maxLength={100}
            required
          />
        </label>

        <label className={labelCls}>
          Type
          <select className={inputCls} value={f.kind} onChange={(e) => set('kind', e.target.value as OpeningKind)}>
            {OPENING_KINDS.map((k) => (
              <option key={k} value={k}>
                {KIND_LABEL[k]}
              </option>
            ))}
          </select>
          <span className={hintCls}>Listed under &ldquo;Project openings&rdquo; or &ldquo;Roles&rdquo;.</span>
        </label>

        <label className={labelCls}>
          Application link
          <input
            type="url"
            className={inputCls}
            value={f.applyUrl}
            onChange={(e) => set('applyUrl', e.target.value)}
            placeholder="https://forms.gle/…"
            maxLength={300}
          />
          <span className={hintCls}>Optional. Paste the full link, starting with https://. Leave empty to use the default Google Form.</span>
        </label>

        <label className={labelCls}>
          Deadline
          <input type="date" className={inputCls} value={f.deadline} onChange={(e) => set('deadline', e.target.value)} />
          <span className={hintCls}>
            Optional. Counts through the end of this day in India time; hidden from visitors after that.
            &ldquo;Closing soon&rdquo; shows in the last 7 days.
          </span>
        </label>

        <label className={labelCls}>
          Team
          <input
            className={inputCls}
            value={f.group}
            onChange={(e) => set('group', e.target.value)}
            list="opening-groups"
            maxLength={60}
          />
          <datalist id="opening-groups">
            {groups.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
          <span className={hintCls}>
            Optional. Shown as a label on the opening, e.g. one of the four teams: Strategy, Finance, Data &amp;
            Analytics, Market &amp; Business Intelligence.
          </span>
        </label>

        <label className={`${labelCls} sm:col-span-2`}>
          Short summary
          <textarea
            className={inputCls}
            rows={2}
            value={f.summary}
            onChange={(e) => set('summary', e.target.value)}
            minLength={10}
            maxLength={300}
            required
          />
          <span className={hintCls}>Shown on the role card. 10 to 300 characters.</span>
        </label>

        <label className={`${labelCls} sm:col-span-2`}>
          About the role
          <textarea
            className={inputCls}
            rows={6}
            value={f.description}
            onChange={(e) => set('description', e.target.value)}
            maxLength={5000}
          />
          <span className={hintCls}>Optional. Shown on the role&apos;s own page. Line breaks are kept.</span>
        </label>

        <label className={labelCls}>
          What you would do
          <textarea
            className={inputCls}
            rows={5}
            value={f.responsibilities}
            onChange={(e) => set('responsibilities', e.target.value)}
          />
          <span className={hintCls}>Optional. One point per line; up to 8 lines of 160 characters. Hidden when empty.</span>
        </label>
        <label className={labelCls}>
          What we look for
          <textarea
            className={inputCls}
            rows={5}
            value={f.requirements}
            onChange={(e) => set('requirements', e.target.value)}
          />
          <span className={hintCls}>Optional. One point per line; up to 8 lines of 160 characters. Hidden when empty.</span>
        </label>

        <label className={labelCls}>
          Who can apply
          <input
            className={inputCls}
            value={f.eligibility}
            onChange={(e) => set('eligibility', e.target.value)}
            placeholder="e.g. First year students"
            maxLength={80}
          />
        </label>
        <label className={labelCls}>
          Time commitment
          <input
            className={inputCls}
            value={f.commitment}
            onChange={(e) => set('commitment', e.target.value)}
            placeholder="e.g. Six to eight hours a week"
            maxLength={80}
          />
        </label>
        <label className={labelCls}>
          Duration
          <input
            className={inputCls}
            value={f.duration}
            onChange={(e) => set('duration', e.target.value)}
            placeholder="e.g. One academic year"
            maxLength={80}
          />
        </label>

        <label className={labelCls}>
          Skills needed
          <input
            className={inputCls}
            value={f.skills}
            onChange={(e) => set('skills', e.target.value)}
            placeholder="e.g. Excel, Research, Writing"
          />
          <span className={hintCls}>Optional. Separate with commas; up to 10, each 40 characters or fewer.</span>
        </label>
        <label className={labelCls}>
          Team size
          <input
            className={inputCls}
            value={f.teamSize}
            onChange={(e) => set('teamSize', e.target.value)}
            placeholder="e.g. 4 to 5 students"
            maxLength={40}
          />
          <span className={hintCls}>Optional. Mostly for project openings.</span>
        </label>


        <label className={labelCls}>
          Status
          <select className={inputCls} value={f.status} onChange={(e) => set('status', e.target.value as OpeningStatus)}>
            <option value="open">Open: shown on the Openings page</option>
            <option value="closed">Closed: hidden from the list</option>
          </select>
        </label>
      </div>

      {error && (
        <p role="alert" className="text-sm text-[var(--danger)]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className={primaryBtn}>
          {busy ? 'Saving…' : initial ? 'Save changes' : 'Add opening'}
        </button>
        <button type="button" onClick={onCancel} disabled={busy} className={ghostBtn}>
          Cancel
        </button>
      </div>
    </form>
  );
}