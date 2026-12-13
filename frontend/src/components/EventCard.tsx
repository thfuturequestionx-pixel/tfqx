import { assetUrl, EVENT_KIND_LABEL, type TfqxEvent } from '@/lib/api';
import { formatEventWhen } from '@/lib/events';

const labelCls = 'text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]';
const linkCls = 'font-medium text-[var(--accent-start)] underline underline-offset-4 hover:opacity-80';

/**
 * One event as a glass card: kind tag, title, description, then organiser, when (India time, with
 * the label) and where, and a status: "Event finished", or "Register →" when it is upcoming and has
 * a registration link. Every detail is left out when not set.
 */
export default function EventCard({
  event,
  headingLevel = 'h2',
  compact = false,
  className = '',
}: {
  event: TfqxEvent;
  headingLevel?: 'h2' | 'h3';
  /** Home strip: shorter description, no image */
  compact?: boolean;
  className?: string;
}) {
  const Heading = headingLevel;
  const image = compact ? null : assetUrl(event.image);
  const upcoming = !event.finished;

  return (
    <article
      id={`event-${event.id}`}
      className={`glass flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-[var(--border)] ${className}`}
    >
      {image && (
        <div className="aspect-[16/9] w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- images come from the API host */}
          <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <span className="w-fit rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--foreground)]">
          {EVENT_KIND_LABEL[event.kind]}
        </span>
        <Heading className="mt-4 text-xl font-semibold text-[var(--foreground)] sm:text-2xl">{event.title}</Heading>
        {event.description && (
          <p className={`mt-3 whitespace-pre-line text-sm text-[var(--muted)] sm:text-base ${compact ? 'line-clamp-3' : ''}`}>
            {event.description}
          </p>
        )}

        <dl className="mt-5 grid gap-3 text-sm text-[var(--foreground)]">
          {event.organiser && (
            <div>
              <dt className={labelCls}>Organiser</dt>
              <dd className="mt-0.5">{event.organiser}</dd>
            </div>
          )}
          <div>
            <dt className={labelCls}>When</dt>
            <dd className="mt-0.5">
              <time dateTime={event.starts_at}>{formatEventWhen(event.starts_at, event.ends_at)}</time>
            </dd>
          </div>
          {(event.venue || event.online_url) && (
            <div>
              <dt className={labelCls}>Where</dt>
              <dd className="mt-0.5">
                {event.venue}
                {event.venue && event.online_url && ' and '}
                {event.online_url &&
                  (upcoming ? (
                    <a href={event.online_url} target="_blank" rel="noopener noreferrer" className={linkCls}>
                      online<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    'online'
                  ))}
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-auto pt-6">
          {!upcoming ? (
            <p className="text-sm font-semibold text-[var(--muted)]">Event finished</p>
          ) : event.registration_url ? (
            <a
              href={event.registration_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-5 py-2.5 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
            >
              Register<span className="sr-only"> for {event.title} (opens in a new tab)</span> →
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
