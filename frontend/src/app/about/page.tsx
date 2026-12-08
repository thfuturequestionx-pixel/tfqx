import type { Metadata } from 'next';

import ClosingCta from '@/components/ClosingCta';
import TeamAvatar from '@/components/TeamAvatar';
import { TEAM } from '@/lib/team';
import { SITE_DESCRIPTION, TEAMS } from '@/lib/site';
import { LinkedInIcon } from '@/components/SocialIcons';

export const metadata: Metadata = {
  alternates: { canonical: '/about' },
  title: 'About',
  description: SITE_DESCRIPTION,
};

// From docs/website-content.md, About: "How we approach work".
const APPROACH = ['Real problems', 'Structured analysis', 'Actionable outcomes'];



export default function About() {
  return (
    <>
    <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <span className="motion-in inline-block rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-start)]">
        About
      </span>
      <h1 style={{ '--delay': '0.1s' } as React.CSSProperties} className="motion-in mt-6 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-5xl">
        About TFQX — <span className="text-gradient">The Future Question Xplained</span>
      </h1>

      <div style={{ '--delay': '0.25s' } as React.CSSProperties} className="motion-in mt-10 rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-8 backdrop-blur-sm sm:p-10">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--accent-start)]">Who we are</h2>
        <p className="mt-4 text-base leading-relaxed text-[var(--foreground)] sm:text-lg">{SITE_DESCRIPTION}</p>
        {/* TODO(content): the story of why TFQX started (content document, item 25). Hidden until supplied. */}
      </div>
      {/* TODO(content): vision and mission (content document, About section). Hidden until supplied. */}
    </section>

    {/* How we're organised */}
    <section aria-labelledby="organised" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <h2 id="organised" className="reveal text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
        How we&apos;re organised
      </h2>
      <p className="reveal mt-3 max-w-2xl text-[var(--muted)]">
        TFQX works in three teams. Most projects use all three.
      </p>
      <ul className="mt-8 grid gap-6 sm:grid-cols-3">
        {TEAMS.map((team, i) => (
          <li
            key={team}
            style={{ '--d': `${i * 10}%` } as React.CSSProperties}
            className="reveal rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 text-lg font-semibold text-[var(--foreground)] backdrop-blur-sm"
          >
            {team}
          </li>
        ))}
      </ul>
    </section>

    {/* How we approach work */}
    <section aria-labelledby="approach" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <h2 id="approach" className="reveal text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
        How we approach work
      </h2>
      <ol className="mt-8 grid gap-6 sm:grid-cols-3">
        {APPROACH.map((item, i) => (
          <li
            key={item}
            style={{ '--d': `${i * 10}%` } as React.CSSProperties}
            className="reveal flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-sm"
          >
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] text-sm font-semibold text-[var(--accent-start)]">
              {i + 1}
            </span>
            <span className="text-lg font-semibold text-[var(--foreground)]">{item}</span>
          </li>
        ))}
      </ol>
    </section>

    {/* Team */}
    <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <h2 className="reveal text-2xl font-bold text-[var(--foreground)] sm:text-3xl">Meet the team</h2>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {TEAM.map((member, i) => (
          <div
            key={member.name}
            style={{ '--d': `${(i % 4) * 10}%` } as React.CSSProperties}
            className="reveal flex flex-col items-start rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-[var(--accent-start)]/40 hover:shadow-lg"
          >
            <TeamAvatar
              name={member.name}
              image={member.image}
              position={member.position}
              zoom={member.zoom}
              origin={member.origin}
            />
            <h3 className="mt-5 text-lg font-semibold text-[var(--foreground)]">{member.name}</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">{member.role}</p>
            <a
              href={member.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${member.name} on LinkedIn`}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--accent-start)] transition-colors hover:border-[var(--accent-start)]/40"
            >
              <LinkedInIcon />
              LinkedIn
            </a>
          </div>
        ))}
      </div>
      {/* TODO(content): mentors, if confirmed, with permission to publish (content document, item 24). Hidden. */}
      {/* TODO(content): the student network — which colleges students come from; logos only with
          permission, otherwise a plain list (content document, item 23). Hidden. */}
    </section>

    {/* Closing call to action: full-width band, two buttons */}
    <ClosingCta className="mt-0" />
    </>
  );
}