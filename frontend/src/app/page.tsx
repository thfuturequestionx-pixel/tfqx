import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import EventCard from '@/components/EventCard';
import LoadFallback from '@/components/LoadFallback';
import HeroCarousel from '@/components/HeroCarousel';
import LogoStrip from '@/components/LogoStrip';
import ProjectCard from '@/components/ProjectCard';
import ResearchCard from '@/components/ResearchCard';
import ClosingCta from '@/components/ClosingCta';
import StatsRow from '@/components/StatsRow';
import SectionHeading, { GLASS_PANEL } from '@/components/SectionHeading';
import StepRow from '@/components/StepRow';
import TeamAvatar from '@/components/TeamAvatar';
import { LinkedInIcon } from '@/components/SocialIcons';
import { getOpenings, getProjects, loaded } from '@/lib/api';
import { studentCta } from '@/lib/apply';
import { getUpcomingEvents } from '@/lib/events';
import { HERO_IMAGES } from '@/lib/hero-images';
import { PEOPLE_WORKED_AT, WORKED_WITH } from '@/lib/logos';
import { SERVICES, STEPS, STUDENT_STEPS } from '@/lib/services';
import { CAPABILITY_DECK_URL, EVENTS_HREF, START_PROJECT_HREF } from '@/lib/site';
import { getTeamData } from '@/lib/team';

// No title: the home page uses the site default "TFQX | Strategy & Analytics Lab".
// The data loads can retry for up to 50 s while a sleeping backend wakes (lib/api.ts publicGet)
export const maxDuration = 60;

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  description:
    'One Question. Four Verticals. One Integrated Approach. TFQX is a Strategy & Analytics Lab working across Strategy, Finance, Data & Analytics, and Market & Business Intelligence.',
};

// Every read below reports `{ok: false}` when the API couldn't be reached (it sleeps on Render's
// free plan). A section then shows a calm "taking a moment to load" note with a Refresh button
// (components/LoadFallback); a section whose data is genuinely empty stays hidden as before.

const sectionCls = 'mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8';
const primaryBtnCls =
  'rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90';
const secondaryBtnCls =
  'rounded-full border border-[var(--border)] bg-[var(--background)]/40 px-6 py-3 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40';

export default async function Home() {
  // Render per request (never a statically cached page), so a failed load is never stored as the
  // page; the data itself comes from the tagged fetch cache (lib/api.ts publicGet).
  await connection();
  const [openings, research, projectCount, featured, events, team] = await Promise.all([
    loaded(getOpenings),
    // The three newest Capital Forum reports, and how many there are in all
    loaded(() => getProjects({ kind: 'capital_forum', sort: 'published', limit: 3 })),
    // How many projects are on /work
    loaded(async () => (await getProjects({ kind: 'project', limit: 1 })).total),
    // Up to 3 featured projects
    loaded(async () => (await getProjects({ kind: 'project', featured: true, limit: 3 })).items),
    getUpcomingEvents(),
    getTeamData(), // never fails: falls back to the built-in list (lib/team.ts)
  ]);
  const leaders = team.leadership.filter((p) => !p.vacant);
  const anyOpen = openings.ok && openings.items.length > 0;
  // "Apply to join" only while an opening is open; otherwise "See current openings" (lib/apply.ts)
  const student = studentCta(openings);

  // "See the work before you start a project": live counts, each card shown only above zero
  const proofFailed = !research.ok || !projectCount.ok || !openings.ok;
  const proof = proofFailed
    ? []
    : [
        { value: research.items.total, label: research.items.total === 1 ? 'Report published' : 'Reports published', href: '/capital-forum', cta: 'Read the research' },
        { value: projectCount.items, label: projectCount.items === 1 ? 'Project delivered' : 'Projects delivered', href: '/work', cta: 'See the work' },
        {
          value: openings.items.length,
          label: openings.items.length === 1 ? 'Open position' : 'Open positions',
          href: '/openings',
          cta: 'See openings',
        },
      ].filter((s) => s.value > 0);

  const hasPhotos = HERO_IMAGES.length > 0;

  return (
    <>
      {/* 1. Hero: status pill, label, tagline, positioning, buttons, figures; photos on the right when there are any */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 lg:px-8 lg:pb-24 lg:pt-24">
        <div className={hasPhotos ? 'grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]' : ''}>
          <div className="flex flex-col items-start">
            <Link
              href="/openings"
              className="glass-field inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3.5 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40"
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${anyOpen ? 'bg-[var(--accent-start)]' : 'bg-[var(--muted)]'}`}
              />
              {/* While openings can't be loaded, a neutral label instead of guessing "open" or "soon" */}
              {!openings.ok ? 'See current openings' : anyOpen ? 'Applications open' : 'Applications open soon'}
              <span aria-hidden="true">→</span>
            </Link>
            <p className="eyebrow mt-8">Strategy &amp; Analytics Lab</p>
            <h1
              style={{ '--delay': '0.1s' } as React.CSSProperties}
              className={`motion-in mt-4 text-4xl font-bold tracking-tight text-[var(--foreground)] sm:text-5xl ${
                hasPhotos ? 'max-w-2xl' : 'max-w-4xl lg:text-6xl'
              }`}
            >
              One Question. Four Verticals. <span className="text-gradient">One Integrated Approach.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base text-[var(--muted)] sm:text-lg">
              TFQX is a Strategy &amp; Analytics Lab working across Strategy, Finance, Data &amp; Analytics, and
              Market &amp; Business Intelligence. We partner with organisations to solve complex business
              challenges through structured research, rigorous analysis and actionable insights.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href={START_PROJECT_HREF} className={primaryBtnCls}>
                Start a project
              </Link>
              <Link href="/work" className={secondaryBtnCls}>
                Explore our work
              </Link>
            </div>
            {/* Figures row: hidden until lib/stats.ts holds verified figures and a note (item 6) */}
            <StatsRow />
          </div>
          {/* TODO(content): photos for the carousel go in lib/hero-images.ts. Hidden while empty. */}
          {hasPhotos && <HeroCarousel images={HERO_IMAGES} />}
        </div>
      </section>

      {/* Everything below the hero is stacked above it, so the hero text never covers it */}
      <div className="relative z-[1]">
        {/* 2. Logo strips. TODO(content): lib/logos.ts. Each strip is hidden while its list is empty. */}
        {(PEOPLE_WORKED_AT.length > 0 || WORKED_WITH.length > 0) && (
          <section aria-label="Organisations" className={`${sectionCls} space-y-6`}>
            {PEOPLE_WORKED_AT.length > 0 && (
              <LogoStrip id="logos-people" title="Where our people have worked" logos={PEOPLE_WORKED_AT} />
            )}
            {WORKED_WITH.length > 0 && <LogoStrip id="logos-clients" title="Worked with" logos={WORKED_WITH} />}
          </section>
        )}

        {/* 3. The four services / verticals: full paragraphs, 2x2 on wide screens */}
        <section aria-labelledby="what-we-do" className={sectionCls}>
          <SectionHeading id="what-we-do" eyebrow="Services" title="What we do" more={{ label: 'See all services →', href: '/services' }} />
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {SERVICES.map((service) => (
              <li key={service.name} className="reveal">
                <Link
                  href="/services"
                  className="flex h-full flex-col rounded-2xl border border-[var(--border)] glass p-6 transition-colors hover:border-[var(--accent-start)]/40"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] text-[var(--accent-start)]">
                    {service.icon}
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-[var(--foreground)] sm:text-xl">{service.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] sm:text-base">{service.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* TODO(content): "Who it is for" (content document, Home): the kind of startups we help on one
            side, and a note for students who want to join on the other. Hidden as a whole until the
            startup half is written; no item in the needs list covers it yet. */}

        {/* 4. Two ways in: startups and students, each a numbered route in its own glass block */}
        <section aria-labelledby="two-ways" className={sectionCls}>
          <SectionHeading id="two-ways" eyebrow="How we work" title="Two ways to get involved" more={{ label: 'See how we work →', href: '/how-we-work' }} />
          <p className="mt-3 max-w-2xl text-[var(--muted)]">
            Startups bring a business question; students join the teams that answer it.
          </p>
          {/* TODO(content): a short explanation of how a project runs across the four verticals
              (content document, Home → "One Question. Four Verticals."; item 7). Hidden until supplied. */}
          <div className="mt-10 space-y-6">
            <div className={GLASS_PANEL}>
              <StepRow
                id="route-startups"
                audience="For startups"
                steps={STEPS}
                cta={{ label: 'Start a project', href: START_PROJECT_HREF }}
              />
            </div>
            <div className={GLASS_PANEL}>
              <StepRow
                id="route-students"
                audience="For students"
                steps={STUDENT_STEPS}
                cta={student.cta}
                note={student.note}
              />
              <p className="mt-6 text-sm">
                <Link href="/join" className="font-medium text-[var(--accent-start)] hover:underline">
                  More about joining TFQX →
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* 5. Proof from live data. Hidden when no count is above zero; a note while the counts can't load. */}
        {(proofFailed || proof.length > 0) && (
          <section aria-labelledby="see-the-work" className={sectionCls}>
            <SectionHeading id="see-the-work" eyebrow="Our track record" title="See the work before you start a project" />
            {proofFailed && <LoadFallback className="mt-10" />}
            {proof.length > 0 && (
            <ul className={`mt-10 grid gap-6 ${proof.length === 3 ? 'md:grid-cols-3' : proof.length === 2 ? 'sm:grid-cols-2' : ''}`}>
              {proof.map((s) => (
                <li key={s.href} className="reveal">
                  <Link
                    href={s.href}
                    className="flex h-full flex-col rounded-2xl border border-[var(--border)] glass p-6 transition-colors hover:border-[var(--accent-start)]/40 sm:p-8"
                  >
                    <span className="text-4xl font-bold tracking-tight text-[var(--foreground)] sm:text-5xl">{s.value}</span>
                    <span className="mt-2 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">{s.label}</span>
                    <span className="mt-6 text-sm font-medium text-[var(--accent-start)]">{s.cta} →</span>
                  </Link>
                </li>
              ))}
            </ul>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href={START_PROJECT_HREF} className={primaryBtnCls}>
                Start a project
              </Link>
              {/* TODO(content): CAPABILITY_DECK_URL in lib/site.ts. The button is hidden until it is set. */}
              {CAPABILITY_DECK_URL && (
                <a href={CAPABILITY_DECK_URL} target="_blank" rel="noopener noreferrer" className={secondaryBtnCls}>
                  View capability deck<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </section>
        )}

        {/* 6. Latest research: the three newest Capital Forum reports (blue research accent). Hidden with none. */}
        {(!research.ok || research.items.items.length > 0) && (
          <section aria-labelledby="latest-research" className={sectionCls}>
            <SectionHeading id="latest-research" eyebrow="Capital Forum" title="Latest research" />
            <p className="mt-3 max-w-2xl text-[var(--muted)]">
              TFQX&apos;s initiative for finance, investment and corporate strategy research, including The
              Unseen Capital, our venture capital research series.
            </p>
            {research.ok ? (
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {research.items.items.map((report) => (
                  <ResearchCard key={report.id} report={report} className="reveal" />
                ))}
              </div>
            ) : (
              <LoadFallback className="mt-10" />
            )}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-[var(--muted)]">Reports are educational research and not investment advice.</p>
              <Link
                href="/capital-forum"
                className="rounded-full bg-[var(--background)]/80 px-3 py-1 text-sm font-medium text-[var(--research)] hover:opacity-80"
              >
                Browse the archive →
              </Link>
            </div>
          </section>
        )}

        {/* 7. Featured work: hidden when there are no featured projects; a note while they can't load.
            TODO(content): the first startup case study (item 11); until then this shows projects marked
            "featured" in /host. */}
        {(!featured.ok || featured.items.length > 0) && (
          <section aria-labelledby="featured-work" className={sectionCls}>
            <SectionHeading id="featured-work" eyebrow="Work" title="Featured work" more={{ label: 'See all our work →', href: '/work' }} />
            {featured.ok ? (
              <div className="mt-10 grid gap-6 md:grid-cols-3">
                {featured.items.map((project) => (
                  <ProjectCard key={project.id} project={project} className="reveal" />
                ))}
              </div>
            ) : (
              <LoadFallback className="mt-10" />
            )}
          </section>
        )}

        {/* Team: the leadership row (people only; open roles are listed on /about) */}
        {leaders.length > 0 && (
        <section aria-labelledby="team" className={sectionCls}>
          <SectionHeading id="team" eyebrow="About" title="Team" more={{ label: 'More about TFQX →', href: '/about' }} />
          <ul className="mt-10 grid max-w-3xl gap-4 sm:grid-cols-2">
            {leaders.map((member) => (
              <li
                key={member.name}
                className="reveal flex items-center gap-4 rounded-2xl border border-[var(--border)] glass p-4"
              >
                <TeamAvatar size="sm" name={member.name} image={member.photo} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[var(--foreground)]">{member.name}</p>
                  <p className="text-sm text-[var(--muted)]">{member.title}</p>
                </div>
                {member.linkedin && (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${member.name} on LinkedIn (opens in a new tab)`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--accent-start)] transition-colors hover:border-[var(--accent-start)]/40"
                  >
                    <LinkedInIcon />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
        )}

        {/* 8. Upcoming events: up to two upcoming published events. Hidden when there are none; a note
            while they can't load. */}
        {(!events.ok || events.items.length > 0) && (
          <section aria-labelledby="upcoming-events" className={sectionCls}>
            <SectionHeading id="upcoming-events" eyebrow="Events" title="Upcoming events" more={{ label: 'All events →', href: EVENTS_HREF }} />
            {events.ok ? (
              <ul className="mt-10 grid gap-6 md:grid-cols-2">
                {events.items.slice(0, 2).map((ev) => (
                  <li key={ev.id} className="reveal">
                    <EventCard event={ev} headingLevel="h3" compact />
                  </li>
                ))}
              </ul>
            ) : (
              <LoadFallback className="mt-10" />
            )}
          </section>
        )}

        {/* TODO(content): common questions — cost, who works on the project, confidentiality, timeline,
            what you receive (content document, Home; item 30). Hidden until supplied. */}

        {/* 9. Closing call to action: full-width band, two buttons */}
        <ClosingCta className="mt-0" />
      </div>
    </>
  );
}
