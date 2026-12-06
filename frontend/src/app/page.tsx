import type { Metadata } from 'next';
import Link from 'next/link';
import BackgroundVideo from '@/components/BackgroundVideo';
import ProjectCard from '@/components/ProjectCard';
import StartProjectCta from '@/components/StartProjectCta';
import TeamAvatar from '@/components/TeamAvatar';
import { LinkedInIcon } from '@/components/SocialIcons';
import { getProjects, reportHref, type Project } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { SERVICES, STEPS } from '@/lib/services';
import { START_PROJECT_HREF } from '@/lib/site';
import { TEAM } from '@/lib/team';

// No title: the home page uses the site default "TFQX | Student-led Strategy & Analytics Lab".
export const metadata: Metadata = {
  alternates: { canonical: '/' },
  description:
    'One Question. Three Teams. One Project. One Final Answer. TFQX is a student-led Strategy & Analytics Lab that helps startups answer real business questions through strategy, data and market intelligence.',
};

/** Up to 3 featured projects. The home page must still load if the API is down, so failures give []. */
/** The newest Capital Forum report, or null if there is none (or the API is down). */
async function getLatestReport(): Promise<Project | null> {
  try {
    return (await getProjects({ kind: 'capital_forum', sort: 'published', limit: 1 })).items[0] ?? null;
  } catch {
    return null;
  }
}

async function getFeaturedProjects(): Promise<Project[]> {
  try {
    return (await getProjects({ kind: 'project', featured: true, limit: 3 })).items;
  } catch {
    return [];
  }
}

const sectionCls = 'mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8';
const h2Cls = 'text-2xl font-bold text-[var(--foreground)] sm:text-3xl';
// The background video is not darkened on the right, so these right-aligned links get their own
// translucent backdrop to keep their contrast over it.
const moreLinkCls =
  'rounded-full bg-[var(--background)]/80 px-3 py-1 text-sm font-medium text-[var(--accent-start)] backdrop-blur-sm hover:opacity-80';

export default async function Home() {
  const [featured, latestReport] = await Promise.all([getFeaturedProjects(), getLatestReport()]);

  return (
    <>
      {/* Background video: home page only (poster only on phones and under reduced motion) */}
      <BackgroundVideo />

      {/* Hero: tagline, then the positioning ("Student-led Strategy & Analytics Lab" + its explanation) */}
      <section className="mx-auto max-w-7xl px-4 pb-24 pt-24 sm:px-6 lg:px-8 lg:pt-32">
        {/* Drifts down and to the right as it leaves the screen (see .drift in globals.css) */}
        <div className="drift flex flex-col items-start [--drift-x:9vw] [--drift-y:14vh]">
          <p className="rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-start)]">
            Student-led Strategy &amp; Analytics Lab
          </p>
          <h1
            style={{ '--delay': '0.1s' } as React.CSSProperties}
            className="motion-in mt-6 max-w-4xl text-4xl font-bold tracking-tight text-[var(--foreground)] sm:text-5xl lg:text-6xl"
          >
            One Question. Three Teams. One Project. <span className="text-gradient">One Final Answer.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base text-[var(--muted)] sm:text-lg">
            We help startups answer real business questions through strategy, data and market
            intelligence, delivered by student teams, with structured analysis and evidence-backed
            recommendations.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={START_PROJECT_HREF}
              className="rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
            >
              Start a project
            </Link>
            <Link
              href="/work"
              className="rounded-full border border-[var(--border)] bg-[var(--background)]/40 px-6 py-3 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40"
            >
              See our work
            </Link>
          </div>
        </div>
      </section>

      {/* Everything below the hero is stacked above it, so the drifting hero text never covers it */}
      <div className="relative z-[1]">
        {/* TODO(content): numbers row — students, colleges, reports published, projects. Only verified
            figures with proof (content document, item 6). Hidden until supplied. */}

        {/* The three teams */}
        <section aria-labelledby="what-we-do" className={`${sectionCls} pt-0`}>
          <div className="drift flex flex-wrap items-end justify-between gap-3">
            <h2 id="what-we-do" className={h2Cls}>
              What we do
            </h2>
            <Link href="/services" className={moreLinkCls}>
              See all services →
            </Link>
          </div>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {SERVICES.map((service) => (
              <li key={service.name} className="drift">
                <Link
                  href="/services"
                  className="flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-sm transition-colors hover:border-[var(--accent-start)]/40"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] text-[var(--accent-start)]">
                    {service.icon}
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-[var(--foreground)]">{service.name}</h3>
                  <p className="mt-2 text-sm text-[var(--muted)]">{service.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* TODO(content): "Who it is for" (content document, Home): the kind of startups we help on one
            side, and a note for students who want to join on the other. Hidden as a whole until the
            startup half is written; no item in the needs list covers it yet. The student half can reuse
            the Join Us wording: "Real cases, practical skills, working with other students and work for
            a portfolio." with a link to /join. */}

        {/* How it works */}
        <section aria-labelledby="how-it-works" className={sectionCls}>
          <div className="drift flex flex-wrap items-end justify-between gap-3">
            <h2 id="how-it-works" className={h2Cls}>
              How it works
            </h2>
            <Link href="/how-we-work" className={moreLinkCls}>
              See how we work →
            </Link>
          </div>
          <p className="drift mt-4 max-w-2xl text-lg font-semibold text-[var(--foreground)] sm:text-xl">
            One Question. Three Teams. One Project. <span className="text-gradient">One Final Answer.</span>
          </p>
          {/* TODO(content): a short explanation of how a project runs with the three teams
              (content document, Home → "One Question. Three Teams."; items 1 and 7). Hidden until supplied. */}
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, i) => (
              <li
                key={step}
                className="drift rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-sm"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] text-sm font-semibold text-[var(--accent-start)]">
                  <span className="sr-only">Step </span>
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-semibold text-[var(--foreground)]">{step}</h3>
              </li>
            ))}
          </ol>
        </section>

        {/* Featured work: hidden when there are no featured projects (or the API is unreachable).
            TODO(content): the content document asks for Capital Forum reports and the first startup
            case study here (items 5 and 11); until then this shows projects marked "featured" in /host. */}
        {featured.length > 0 && (
          <section aria-labelledby="featured-work" className={sectionCls}>
            <div className="drift flex flex-wrap items-end justify-between gap-3">
              <h2 id="featured-work" className={h2Cls}>
                Featured work
              </h2>
              <Link href="/work" className={moreLinkCls}>
                See all our work →
              </Link>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {featured.map((project) => (
                <ProjectCard key={project.id} project={project} className="drift" />
              ))}
            </div>
          </section>
        )}

        {/* Capital Forum */}
        <section aria-labelledby="capital-forum" className={sectionCls}>
          <div className="drift rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-8 backdrop-blur-sm sm:p-10">
            <h2 id="capital-forum" className={h2Cls}>
              Capital Forum
            </h2>
            <p className="mt-4 max-w-2xl text-base text-[var(--muted)] sm:text-lg">
              TFQX&apos;s initiative for finance, investment and corporate strategy research, including The
              Unseen Capital, our venture capital research series.
            </p>
            {/* Latest report: hidden when there is none */}
            {latestReport && (
              <div className="mt-6 max-w-2xl rounded-2xl border border-[var(--accent-start)]/40 bg-[var(--background)]/40 p-5">
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--accent-start)]">
                  Latest report
                  {latestReport.completed_on && (
                    <>
                      {' · '}
                      <time dateTime={latestReport.completed_on}>{formatDate(latestReport.completed_on)}</time>
                    </>
                  )}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-[var(--foreground)]">{latestReport.title}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">{latestReport.summary}</p>
                <Link href={reportHref(latestReport.id)} className={`mt-4 inline-flex ${moreLinkCls}`}>
                  Read the report<span className="sr-only">: {latestReport.title}</span> →
                </Link>
              </div>
            )}
            <p className="mt-4 text-xs text-[var(--muted)]">Reports are educational research and not investment advice.</p>
            <Link
              href="/capital-forum"
              className="mt-6 inline-flex rounded-full border border-[var(--border)] px-6 py-3 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40"
            >
              Explore Capital Forum
            </Link>
          </div>
        </section>

        {/* Team */}
        <section aria-labelledby="team" className={sectionCls}>
          <div className="drift flex flex-wrap items-end justify-between gap-3">
            <h2 id="team" className={h2Cls}>
              Team
            </h2>
            <Link href="/about" className={moreLinkCls}>
              More about TFQX →
            </Link>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((member) => (
              <li
                key={member.name}
                className="drift flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-4 backdrop-blur-sm"
              >
                <TeamAvatar
                  size="sm"
                  name={member.name}
                  image={member.image}
                  position={member.position}
                  zoom={member.zoom}
                  origin={member.origin}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[var(--foreground)]">{member.name}</p>
                  <p className="text-sm text-[var(--muted)]">{member.role}</p>
                </div>
                <a
                  href={member.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${member.name} on LinkedIn (opens in a new tab)`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] text-[var(--accent-start)] transition-colors hover:border-[var(--accent-start)]/40"
                >
                  <LinkedInIcon />
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* TODO(content): common questions — cost, who works on the project, confidentiality, timeline,
            what you receive (content document, Home; item 30). Hidden until supplied. */}

        {/* Closing call to action */}
        <div className={`${sectionCls} [&>section]:mt-0`}>
          <StartProjectCta />
        </div>
      </div>
    </>
  );
}
