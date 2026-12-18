import Link from 'next/link';
import TeamAvatar from '@/components/TeamAvatar';
import { LinkedInIcon } from '@/components/SocialIcons';
import type { TeamData, TeamPerson } from '@/lib/team';

const hiringCardCls =
  'flex h-full flex-col items-start rounded-2xl border border-dashed border-[var(--accent-start)]/50 glass p-6 transition-colors hover:border-[var(--accent-start)]';

/** An open role: no name or photo, links to the openings. */
function HiringCard({ title, Heading }: { title: string; Heading: 'h3' | 'h4' }) {
  return (
    <Link href="/openings" className={hiringCardCls}>
      <span className="rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--foreground)]">
        We&apos;re hiring
      </span>
      <Heading className="mt-5 text-lg font-semibold text-[var(--foreground)]">{title}</Heading>
      <span className="mt-auto pt-6 text-sm font-medium text-[var(--accent-start)]">
        See open positions<span className="sr-only"> for {title}</span> →
      </span>
    </Link>
  );
}

function LinkedInLink({ person }: { person: TeamPerson }) {
  if (!person.linkedin) return null;
  return (
    <a
      href={person.linkedin}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${person.name} on LinkedIn (opens in a new tab)`}
      className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--accent-start)] transition-colors hover:border-[var(--accent-start)]/40"
    >
      <LinkedInIcon />
      LinkedIn
    </a>
  );
}

/**
 * "Meet the team" on /about: the leadership row, Directorates (people and "We're hiring" cards),
 * then Associates as a compact grid of small round photos (hidden while there are none).
 * Data from getTeamData() in lib/team.ts (the /host Team tab, or the built-in fallback).
 */
export default function TeamSection({ team }: { team: TeamData }) {
  const { leadership, directorates, associates } = team;
  return (
    <>
      {leadership.length > 0 && (
        <ul className="mt-10 grid max-w-4xl gap-6 sm:grid-cols-2">
          {leadership.map((p) => (
            <li key={p.vacant ? `open-${p.title}` : p.name} className="reveal">
              {p.vacant ? (
                <HiringCard title={p.title} Heading="h3" />
              ) : (
                <div className="flex h-full flex-col items-start rounded-2xl border border-[var(--border)] glass p-6 sm:p-8">
                  <TeamAvatar name={p.name} image={p.photo} size="xl" />
                  <h3 className="mt-5 text-xl font-semibold text-[var(--foreground)]">{p.name}</h3>
                  <p className="mt-1 text-sm text-[var(--muted)] sm:text-base">{p.title}</p>
                  <LinkedInLink person={p} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {directorates.length > 0 && (
        <>
          <h3 id="directorates" className="mt-16 text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
            Directorates
          </h3>
          <ul aria-labelledby="directorates" className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {directorates.map((p) => (
              <li key={p.vacant ? `open-${p.title}` : p.name} className="reveal">
                {p.vacant ? (
                  <HiringCard title={p.title} Heading="h4" />
                ) : (
                  <div className="flex h-full flex-col items-start rounded-2xl border border-[var(--border)] glass p-6">
                    <TeamAvatar name={p.name} image={p.photo} size="md" />
                    <h4 className="mt-5 text-lg font-semibold text-[var(--foreground)]">{p.name}</h4>
                    <p className="mt-1 text-sm text-[var(--muted)]">{p.title}</p>
                    <LinkedInLink person={p} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      {/* Hidden while there are no published associates (none hired yet, 13 December 2026) */}
      {associates.length > 0 && (
        <>
          <h3 id="associates" className="mt-16 text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
            Associates
          </h3>
          <ul
            aria-labelledby="associates"
            className="reveal mt-8 grid grid-cols-2 gap-x-4 gap-y-8 rounded-2xl border border-[var(--border)] glass p-6 min-[480px]:grid-cols-3 sm:grid-cols-4 sm:p-8 md:grid-cols-5 lg:grid-cols-6"
          >
            {associates.map((p) =>
              p.vacant ? (
                <li key={`open-${p.title}`} className="flex min-w-0 flex-col items-center text-center">
                  {/* An open role: a dashed circle and a link to the openings */}
                  <Link href="/openings" className="group flex flex-col items-center">
                    <span
                      aria-hidden="true"
                      className="flex h-[72px] w-[72px] items-center justify-center rounded-full border-2 border-dashed border-[var(--accent-start)]/60 text-2xl text-[var(--accent-start)] transition-colors group-hover:border-[var(--accent-start)]"
                    >
                      +
                    </span>
                    <span className="mt-3 w-full break-words text-sm font-semibold text-[var(--foreground)]">{p.title}</span>
                    <span className="text-xs font-medium text-[var(--accent-start)] group-hover:underline">
                      We&apos;re hiring<span className="sr-only">: see open positions</span>
                    </span>
                  </Link>
                </li>
              ) : (
                <li key={p.name} className="flex min-w-0 flex-col items-center text-center">
                  <TeamAvatar name={p.name} image={p.photo} size="xs" />
                  <p className="mt-3 w-full break-words text-sm font-semibold text-[var(--foreground)]">{p.name}</p>
                  <p className="text-xs text-[var(--muted)]">Associate</p>
                </li>
              ),
            )}
          </ul>
        </>
      )}
    </>
  );
}
