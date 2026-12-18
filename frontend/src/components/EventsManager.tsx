'use client';

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ApiError,
  assetUrl,
  deleteEvent,
  EVENT_KIND_LABEL,
  EVENT_KINDS,
  getEventsToManage,
  saveEvent,
  uploadFile,
  type EventInput,
  type EventKind,
  type EventStatus,
  type TfqxEvent,
} from '@/lib/api';
import { eventHref, formatEventWhen } from '@/lib/events';
import { friendlyError } from '@/lib/errors';

const inputCls =
  'mt-1 w-full rounded-xl border border-[var(--border)] glass-field px-3 py-2 text-sm font-normal text-[var(--foreground)] placeholder:text-[var(--muted)]/70';
const labelCls = 'block text-sm font-medium text-[var(--foreground)]';
const hintCls = 'mt-1 block text-xs font-normal text-[var(--muted)]';
const primaryBtn =
  'rounded-full bg-[var(--foreground)] px-5 py-2.5 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90 disabled:opacity-50';
const ghostBtn =
  'rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40 disabled:opacity-50';

/*
 * Dates and times are typed in India time (Asia/Kolkata). India has no daylight saving, so the
 * offset is always +05:30; the API stores UTC.
 */
const IST_OFFSET = '+05:30';
const istParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** "2026-12-20T12:30:00Z" → "2026-12-20T18:00" (for a datetime-local input, India time) */
function toIstInput(iso: string | null | undefined): string {
  if (!iso) return '';
  const p = Object.fromEntries(istParts.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** "2026-12-20T18:00" (India time) → "2026-12-20T18:00:00+05:30" */
const fromIstInput = (value: string): string | null => (value ? `${value}:00${IST_OFFSET}` : null);

const toInput = (e: TfqxEvent): EventInput => ({
  title: e.title,
  kind: e.kind,
  description: e.description,
  organiser: e.organiser,
  starts_at: e.starts_at,
  ends_at: e.ends_at,
  venue: e.venue,
  online_url: e.online_url,
  registration_url: e.registration_url,
  image: e.image,
  status: e.status,
});

/** Events in /host: list (drafts too), create, edit, delete and publish / unpublish. */
export default function EventsManager({ token, onUnauthorized }: { token: string; onUnauthorized: () => void }) {
  const [items, setItems] = useState<TfqxEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<TfqxEvent | null>(null);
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
      setItems(await getEventsToManage(token));
      setError('');
    } catch (err) {
      fail(err);
    } finally {
      setLoading(false);
    }
  }, [token, fail]);

  useEffect(() => {
    let cancelled = false;
    getEventsToManage(token)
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

  async function togglePublished(e: TfqxEvent) {
    const status: EventStatus = e.status === 'published' ? 'draft' : 'published';
    try {
      await saveEvent(token, { ...toInput(e), status }, e.id);
      setMessage(status === 'published' ? `"${e.title}" is published.` : `"${e.title}" is now a draft.`);
      await load();
    } catch (err) {
      fail(err);
    }
  }

  async function remove(e: TfqxEvent) {
    if (!window.confirm(`Delete "${e.title}"? This cannot be undone.`)) return;
    try {
      await deleteEvent(token, e.id);
      setMessage('Event deleted.');
      await load();
    } catch (err) {
      fail(err);
    }
  }

  return (
    <section aria-label="Events" className="space-y-8">
      <div className="space-y-2">
        <p className="text-sm text-[var(--muted)]">
          Published events appear on the Events page (and the next two upcoming ones on Home). Drafts are only
          visible here. The Events menu link appears once at least one event is published.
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
            + New event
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
        <EventForm
          key={editing?.id ?? 'new'}
          token={token}
          initial={editing}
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
          No events yet. Add one and publish it to show it on the Events page.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] glass">
          {items.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate font-medium text-[var(--foreground)]">
                  {e.title}
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                      e.status === 'published'
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-start)]'
                        : 'border border-[var(--border)] text-[var(--muted)]'
                    }`}
                  >
                    {e.status === 'published' ? (e.finished ? 'Published: finished' : 'Published') : 'Draft'}
                  </span>
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {[EVENT_KIND_LABEL[e.kind], formatEventWhen(e.starts_at, e.ends_at), e.venue, e.online_url && 'Online']
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {e.status === 'published' && (
                  <a href={eventHref(e.id)} target="_blank" rel="noopener noreferrer" className={ghostBtn}>
                    View<span className="sr-only"> {e.title} (opens in a new tab)</span>
                  </a>
                )}
                <button
                  type="button"
                  className={ghostBtn}
                  onClick={() => {
                    setEditing(e);
                    setShowForm(true);
                    setMessage('');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Edit<span className="sr-only"> {e.title}</span>
                </button>
                <button type="button" className={ghostBtn} onClick={() => togglePublished(e)}>
                  {e.status === 'published' ? 'Unpublish' : 'Publish'}
                  <span className="sr-only"> {e.title}</span>
                </button>
                <button type="button" className={`${ghostBtn} text-[var(--danger)]`} onClick={() => remove(e)}>
                  Delete<span className="sr-only"> {e.title}</span>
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

function EventForm({
  token,
  initial,
  onSaved,
  onCancel,
  onUnauthorized,
}: {
  token: string;
  initial: TfqxEvent | null;
  onSaved: (saved: { title: string }) => void | Promise<void>;
  onCancel: () => void;
  onUnauthorized: () => void;
}) {
  const [f, setF] = useState({
    title: initial?.title ?? '',
    kind: (initial?.kind ?? 'workshop') as EventKind,
    description: initial?.description ?? '',
    organiser: initial?.organiser ?? '',
    startsAt: toIstInput(initial?.starts_at),
    endsAt: toIstInput(initial?.ends_at),
    venue: initial?.venue ?? '',
    onlineUrl: initial?.online_url ?? '',
    registrationUrl: initial?.registration_url ?? '',
    image: initial?.image ?? '',
    status: (initial?.status ?? 'draft') as EventStatus,
  });
  const [busy, setBusy] = useState<'save' | 'image' | null>(null);
  const [error, setError] = useState('');

  const set = <K extends keyof typeof f>(key: K, value: (typeof f)[K]) => setF((prev) => ({ ...prev, [key]: value }));
  const fail = (err: unknown) => {
    if (err instanceof ApiError && err.status === 401) return onUnauthorized();
    setError(friendlyError(err));
  };

  async function onImageFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy('image');
    setError('');
    try {
      set('image', (await uploadFile(token, file)).url);
    } catch (err) {
      fail(err);
    } finally {
      setBusy(null);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (f.endsAt && f.startsAt && f.endsAt < f.startsAt) {
      setError('The end time cannot be before the start time.');
      return;
    }
    setBusy('save');
    setError('');
    const input: EventInput = {
      title: f.title.trim(),
      kind: f.kind,
      description: f.description.trim(),
      organiser: f.organiser.trim(),
      starts_at: fromIstInput(f.startsAt) ?? '',
      ends_at: fromIstInput(f.endsAt),
      venue: f.venue.trim(),
      online_url: f.onlineUrl.trim() || null,
      registration_url: f.registrationUrl.trim() || null,
      image: f.image.trim() || null,
      status: f.status,
    };
    try {
      await onSaved(await saveEvent(token, input, initial?.id));
    } catch (err) {
      fail(err);
    } finally {
      setBusy(null);
    }
  }

  const preview = assetUrl(f.image.trim() || null);

  return (
    <form onSubmit={submit} className="space-y-6 rounded-2xl border border-[var(--border)] glass p-6">
      <h2 className="text-xl font-semibold text-[var(--foreground)]">{initial ? 'Edit event' : 'New event'}</h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className={`${labelCls} sm:col-span-2`}>
          Title
          <input className={inputCls} value={f.title} onChange={(e) => set('title', e.target.value)} required minLength={3} maxLength={120} />
        </label>
        <label className={labelCls}>
          Kind
          <select className={inputCls} value={f.kind} onChange={(e) => set('kind', e.target.value as EventKind)}>
            {EVENT_KINDS.map((k) => (
              <option key={k} value={k}>
                {k === 'other' ? 'Other' : EVENT_KIND_LABEL[k]}
              </option>
            ))}
          </select>
        </label>
        <label className={labelCls}>
          Organiser
          <input
            className={inputCls}
            value={f.organiser}
            onChange={(e) => set('organiser', e.target.value)}
            maxLength={100}
            placeholder="e.g. TFQX Capital Forum"
          />
          <span className={hintCls}>Optional.</span>
        </label>
        <label className={`${labelCls} sm:col-span-2`}>
          Description
          <textarea className={inputCls} rows={5} value={f.description} onChange={(e) => set('description', e.target.value)} maxLength={2000} />
          <span className={hintCls}>Optional, up to 2,000 characters. Line breaks are kept.</span>
        </label>
        <label className={labelCls}>
          Starts (India time)
          <input type="datetime-local" className={inputCls} value={f.startsAt} onChange={(e) => set('startsAt', e.target.value)} required />
          <span className={hintCls}>Enter the date and time in India time (IST, Asia/Kolkata), whatever your computer&apos;s time zone.</span>
        </label>
        <label className={labelCls}>
          Ends (India time)
          <input
            type="datetime-local"
            className={inputCls}
            value={f.endsAt}
            min={f.startsAt || undefined}
            onChange={(e) => set('endsAt', e.target.value)}
          />
          <span className={hintCls}>Optional, in India time (IST). Not before the start.</span>
        </label>
        <label className={labelCls}>
          Venue
          <input className={inputCls} value={f.venue} onChange={(e) => set('venue', e.target.value)} maxLength={120} />
          <span className={hintCls}>Optional. Leave empty for an online-only event.</span>
        </label>
        <label className={labelCls}>
          Online link
          <input type="url" className={inputCls} value={f.onlineUrl} onChange={(e) => set('onlineUrl', e.target.value)} placeholder="https://" />
          <span className={hintCls}>Optional. Shown only until the event is over.</span>
        </label>
        {/* Gentle warning: saving still works */}
        {!f.venue.trim() && !f.onlineUrl.trim() && (
          <p role="status" className="rounded-xl border border-[var(--border)] glass-field px-3 py-2 text-sm text-[var(--foreground)] sm:col-span-2">
            People won&rsquo;t see where this event happens. Add a venue, an online link, or both.
          </p>
        )}
        <label className={`${labelCls} sm:col-span-2`}>
          Registration link
          <input
            type="url"
            className={inputCls}
            value={f.registrationUrl}
            onChange={(e) => set('registrationUrl', e.target.value)}
            placeholder="https://"
          />
          <span className={hintCls}>Optional. Adds a &ldquo;Register&rdquo; button while the event is upcoming.</span>
        </label>
      </div>

      <div className="space-y-3">
        <p className={labelCls}>Image</p>
        {preview && (
          // eslint-disable-next-line @next/next/no-img-element -- preview of an API-hosted image
          <img src={preview} alt="Image preview" className="aspect-[16/9] w-full max-w-xs rounded-xl object-cover" />
        )}
        <div className="flex flex-wrap items-center gap-3">
          <label className={`${ghostBtn} cursor-pointer`}>
            {busy === 'image' ? 'Uploading…' : preview ? 'Replace image' : 'Upload image'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onImageFile} disabled={busy !== null} />
          </label>
          {preview && (
            <button type="button" className={ghostBtn} onClick={() => set('image', '')}>
              Remove
            </button>
          )}
        </div>
        <p className={hintCls}>Optional. JPG, PNG or WebP, up to 15 MB. A 16:9 image works best.</p>
      </div>

      <label className={labelCls}>
        Status
        <select className={inputCls} value={f.status} onChange={(e) => set('status', e.target.value as EventStatus)}>
          <option value="draft">Draft: only visible here</option>
          <option value="published">Published: shown on the Events page</option>
        </select>
      </label>

      {error && (
        <p role="alert" className="text-sm text-[var(--danger)]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={busy !== null} className={primaryBtn}>
          {busy === 'save' ? 'Saving…' : initial ? 'Save changes' : 'Add event'}
        </button>
        <button type="button" onClick={onCancel} disabled={busy !== null} className={ghostBtn}>
          Cancel
        </button>
      </div>
    </form>
  );
}
