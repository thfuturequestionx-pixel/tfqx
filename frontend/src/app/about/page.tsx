import type { Metadata } from 'next';

import ClosingCta from '@/components/ClosingCta';
import TeamAvatar from '@/components/TeamAvatar';
import Link from 'next/link';
import { ASSOCIATES, DIRECTORATES, TEAM } from '@/lib/team';
import { SITE_DESCRIPTION, TEAMS } from '@/lib/site';
import NumberedCards, { type NumberedCard } from '@/components/NumberedCards';
import SectionHeading from '@/components/SectionHeading';
import { LinkedInIcon } from '@/components/SocialIcons';

export const metadata: Metadata = {
  alternates: { canonical: '/about' },
  title: 'About',
  description: SITE_DESCRIPTION,
};

// Approved text of 12 December 2026 (docs/website-content.md, About).
const WHO_WE_ARE = [
  'TFQX is an independent Strategy & Analytics Lab delivering research-driven insights and business solutions across Strategy, Finance, Data & Analytics, and Market & Business Intelligence.',
  'We collaborate with startups, corporations, financial institutions, financial services platforms and technology-led organisations to address strategic and operational challenges, evaluate emerging opportunities and support informed decision-making through rigorous analysis and actionable insights.',
];

const ORGANISED_INTRO =
  'TFQX operates through four interconnected functional verticals, bringing together expertise across strategy, finance, data and analytics, and market intelligence. Each vertical contributes specialised capabilities to engagements, while collaborative execution ensures that business challenges are examined from multiple perspectives.';

// One card per team, in the TEAMS order (Strategy, Finance, Data & Analytics, Market & Business Intelligence)
const TEAM_TEXT: Record<(typeof TEAMS)[number], string> = {
  Strategy:
    'Our Strategy team focuses on identifying business challenges, evaluating growth opportunities and developing actionable recommendations. The team works across business model assessment, market entry and expansion strategies, competitive positioning, customer acquisition and strategic planning.',
  Finance:
    'Our Finance team delivers financial research, analysis and evaluation to support business and investment decisions. Its work includes financial statement analysis, equity research, company valuation, financial modelling, investment thesis development, feasibility assessment and financial performance evaluation.',
  'Data & Analytics':
    'Our Data & Analytics team transforms complex datasets into meaningful insights. Through quantitative analysis, data visualisation, interactive dashboards, KPI tracking, forecasting and performance measurement, the team provides analytical support for strategic and financial decision-making.',
  'Market & Business Intelligence':
    'Our Market & Business Intelligence team conducts structured research to understand industries, markets, competitors and evolving business landscapes. Its work includes industry analysis, market sizing, competitor benchmarking, consumer behaviour, sector research and opportunity assessment.',
};

const APPROACH: NumberedCard[] = [
  {
    title: 'Identify real-world challenges',
    text: 'We identify business, financial and market problems that require structured research and practical solutions.',
  },
  {
    title: 'Research & analyse',
    // TODO(content): the team to confirm this wording is accurate (members including candidates for
    // CFA, CA and FRM, and experienced professionals) before launch (content document, item 37).
    text: 'Our members, including candidates for professional qualifications such as CFA, CA and FRM, and experienced professionals, conduct rigorous financial, strategic and market analysis.',
  },
  {
    title: 'Develop tangible deliverables',
    text: 'We convert research into actionable recommendations, financial models, valuation reports, dashboards and comprehensive business intelligence.',
  },
];



export default function About() {
  return (
    <>
    <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <span className="motion-in eyebrow">
        About
      </span>
      <h1 style={{ '--delay': '0.1s' } as React.CSSProperties} className="motion-in mt-6 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl lg:text-5xl">
        About TFQX — <span className="text-gradient">The Future Question Xplained</span>
      </h1>

      <div style={{ '--delay': '0.25s' } as React.CSSProperties} className="motion-in mt-10 rounded-3xl border border-[var(--border)] glass p-8 sm:p-10">
        <h2 className="eyebrow">Who we are</h2>
        <div className="mt-4 space-y-4">
          {WHO_WE_ARE.map((p) => (
            <p key={p.slice(0, 30)} className="text-base leading-relaxed text-[var(--foreground)] sm:text-lg">
              {p}
            </p>
          ))}
        </div>
        {/* TODO(content): the story of why TFQX started (content document, item 25). Hidden until supplied. */}
      </div>
      {/* TODO(content): vision and mission (content document, About section). Hidden until supplied. */}
    </section>

    {/* How we're organised */}
    <section aria-labelledby="organised" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <SectionHeading id="organised" eyebrow="Teams" title={<>How we&apos;re organised</>} />
      <p className="mt-3 max-w-3xl text-[var(--muted)]">{ORGANISED_INTRO}</p>
      <NumberedCards items={TEAMS.map((t) => ({ title: t, text: TEAM_TEXT[t] }))} cols="md:grid-cols-2" className="mt-8" />
    </section>

    {/* How we approach work */}
    <section aria-labelledby="approach" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <SectionHeading id="approach" eyebrow="Approach" title="How we approach work" />
      <NumberedCards items={APPROACH} cols="md:grid-cols-3" pad={false} className="mt-8" />
    </section>

    {/* Team: the main row, then Directorates (filled seats and "We're hiring" cards), then Associates */}
    <section aria-labelledby="meet-team" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <SectionHeading id="meet-team" eyebrow="People" title="Meet the team" />
      <ul className="mt-10 grid max-w-4xl gap-6 sm:grid-cols-2">
        {TEAM.map((member) => (
          <li key={member.name} className="reveal flex flex-col items-start rounded-2xl border border-[var(--border)] glass p-6 sm:p-8">
            <TeamAvatar name={member.name} image={member.image} size="xl" />
            <h3 className="mt-5 text-xl font-semibold text-[var(--foreground)]">{member.name}</h3>
            <p className="mt-1 text-sm text-[var(--muted)] sm:text-base">{member.role}</p>
            {member.linkedin && (
              <a
                href={member.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} on LinkedIn (opens in a new tab)`}
                className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--accent-start)] transition-colors hover:border-[var(--accent-start)]/40"
              >
                <LinkedInIcon />
                LinkedIn
              </a>
            )}
          </li>
        ))}
      </ul>

      <h3 id="directorates" className="mt-16 text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
        Directorates
      </h3>
      <ul aria-labelledby="directorates" className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {DIRECTORATES.map((d) => (
          <li key={d.role} className="reveal">
            {d.member ? (
              <div className="flex h-full flex-col items-start rounded-2xl border border-[var(--border)] glass p-6">
                <TeamAvatar name={d.member.name} image={d.member.image} size="md" />
                <h4 className="mt-5 text-lg font-semibold text-[var(--foreground)]">{d.member.name}</h4>
                <p className="mt-1 text-sm text-[var(--muted)]">{d.role}</p>
              </div>
            ) : (
              // An open seat: no name or photo, links to the openings
              <Link
                href="/openings"
                className="flex h-full flex-col items-start rounded-2xl border border-dashed border-[var(--accent-start)]/50 glass p-6 transition-colors hover:border-[var(--accent-start)]"
              >
                <span className="rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--foreground)]">
                  We&apos;re hiring
                </span>
                <h4 className="mt-5 text-lg font-semibold text-[var(--foreground)]">{d.role}</h4>
                <span className="mt-auto pt-6 text-sm font-medium text-[var(--accent-start)]">
                  See open positions<span className="sr-only"> for {d.role}</span> →
                </span>
              </Link>
            )}
          </li>
        ))}
      </ul>

      {/* No associates hired yet. TODO(content): once they are, their names and photos (ASSOCIATES in lib/team.ts). Hidden while empty. */}
      {ASSOCIATES.length > 0 && (
        <>
          <h3 id="associates" className="mt-16 text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
            Associates
          </h3>
          <ul
            aria-labelledby="associates"
            className="reveal mt-8 grid grid-cols-2 gap-x-4 gap-y-8 rounded-2xl border border-[var(--border)] glass p-6 min-[480px]:grid-cols-3 sm:grid-cols-4 sm:p-8 md:grid-cols-5 lg:grid-cols-6"
          >
            {ASSOCIATES.map((a) => (
              <li key={a.name} className="flex min-w-0 flex-col items-center text-center">
                <TeamAvatar name={a.name} image={a.image} size="xs" />
                <p className="mt-3 w-full break-words text-sm font-semibold text-[var(--foreground)]">{a.name}</p>
                <p className="text-xs text-[var(--muted)]">Associate</p>
              </li>
            ))}
          </ul>
        </>
      )}
      {/* TODO(content): mentors, if confirmed, with permission to publish (content document, item 24). Hidden. */}
      {/* TODO(content): the student network — which colleges students come from; logos only with
          permission, otherwise a plain list (content document, item 23). Hidden. */}
    </section>

    {/* Closing call to action: full-width band, two buttons */}
    <ClosingCta className="mt-0" />
    </>
  );
}