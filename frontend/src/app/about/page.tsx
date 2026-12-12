import type { Metadata } from 'next';

import ClosingCta from '@/components/ClosingCta';
import TeamAvatar from '@/components/TeamAvatar';
import { TEAM } from '@/lib/team';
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

    {/* Team */}
    <section aria-labelledby="meet-team" className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
      <SectionHeading id="meet-team" eyebrow="People" title="Meet the team" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {TEAM.map((member) => (
          <div
            key={member.name}
            className="reveal flex flex-col items-start rounded-2xl border border-[var(--border)] glass p-6 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent-start)]/40 hover:shadow-lg"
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
              aria-label={`${member.name} on LinkedIn (opens in a new tab)`}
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