import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import NumberedCards, { type NumberedCard } from '@/components/NumberedCards';
import PageHeader from '@/components/PageHeader';
import SectionHeading, { GLASS_PANEL } from '@/components/SectionHeading';
import StepRow from '@/components/StepRow';
import { getOpenings, loaded } from '@/lib/api';
import { studentCta } from '@/lib/apply';
import { STUDENT_STEPS } from '@/lib/services';

// The openings load can retry for up to 50 s while a sleeping backend wakes (lib/api.ts publicGet)
export const maxDuration = 60;

export const metadata: Metadata = {
  alternates: { canonical: '/join' },
  title: 'Join Us',
  description:
    'For students: why be a part of TFQX and how it works. Apply for a relevant project, go through screening and an interview, and receive a selection email.',
};

// Approved text of 12 December 2026 (docs/website-content.md, Join Us → Why be a part of TFQX?).
const WHY_JOIN: NumberedCard[] = [
  {
    title: 'Work on Real-World Business Challenges',
    text: 'Move beyond classroom concepts. Work on live projects, business cases and research assignments involving startups, venture capital firms and financial services organisations. Analyse real business problems, develop strategic recommendations and contribute to work with practical applications.',
  },
  {
    title: 'Develop Skills That Matter in the Industry',
    text: 'Build more than theoretical knowledge. Gain hands-on exposure to financial modelling, equity research, market intelligence, business strategy, data analytics, valuation, consulting and investment research. Learn to interpret data, evaluate business opportunities, communicate insights and present structured recommendations.',
  },
  {
    // TODO(content): the team to confirm "70+ colleges" is accurate before launch (content document, item 38).
    title: 'Connect Across 70+ Colleges',
    text: 'Be part of an expanding cross-college network spanning 70+ colleges and institutions. Collaborate with students from diverse academic backgrounds, exchange perspectives, build meaningful professional relationships and work alongside individuals who share an interest in finance, strategy, analytics and business.',
  },
  {
    title: 'Build a Portfolio of Actual Work',
    text: 'Turn your learning into demonstrable experience. Contribute to research reports, investment intelligence studies, business strategy projects and analytical assignments. Develop a portfolio that reflects your ability to research, analyse, solve problems and deliver outcomes — something you can confidently bring to future internship and career opportunities.',
  },
  {
    title: 'Gain Industry & Professional Exposure',
    text: 'Engage with startup founders, industry professionals, consultants and finance practitioners through collaborative projects and professional interactions. Understand how organisations operate, how decisions are made and how businesses approach complex challenges.',
  },
  {
    // TODO(content): the team to confirm "500+ members" is accurate before launch (content document, item 38).
    title: 'Grow Beyond Your Campus',
    text: "Join a growing community of 500+ members, connect with ambitious students and gain exposure to opportunities beyond your college. Through TFQX's expanding network of startups, financial services organisations and professional connections, discover avenues for collaboration, mentorship and future opportunities.",
  },
];

const primaryBtnCls =
  'rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90';

export default async function Join() {
  // Rendered per request so a failed load is never stored as the page; the openings come from the
  // tagged fetch cache ("openings", refreshed at once by changes in /host).
  await connection();
  // "Apply to join" only while an opening is open; otherwise "See current openings" (lib/apply.ts)
  const student = studentCta(await loaded(getOpenings));

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <PageHeader
        badge="Join Us · For students"
        title={
          <>
            Join <span className="text-gradient">TFQX</span>
          </>
        }
      />

      <div
        style={{ '--delay': '0.3s' } as React.CSSProperties}
        className="motion-in mt-8 flex flex-wrap items-center gap-4"
      >
        {student.state === 'open' ? (
          <>
            <a href={student.cta.href} target="_blank" rel="noopener noreferrer" className={primaryBtnCls}>
              Apply to join<span className="sr-only"> {student.cta.srLabel}</span> →
            </a>
            <Link
              href="/openings"
              className="rounded-full border border-[var(--border)] px-6 py-3 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40"
            >
              See current openings
            </Link>
          </>
        ) : (
          <Link href="/openings" className={primaryBtnCls}>
            See current openings
          </Link>
        )}
        {student.note && <p className="w-full text-sm text-[var(--muted)]">{student.note}</p>}
      </div>

      <section aria-labelledby="why-join" className="mt-20">
        <SectionHeading id="why-join" eyebrow="For students" title="Why be a part of TFQX?" />
        <NumberedCards items={WHY_JOIN} cols="md:grid-cols-2 lg:grid-cols-3" className="mt-8" />
      </section>

      <section aria-labelledby="how-it-works" className="mt-20">
        <SectionHeading id="how-it-works" eyebrow="Process" title="How it works" />
        {/* TODO(content): how selection works, in a couple of lines (content document, item 29). Hidden until supplied. */}
        <div className={`${GLASS_PANEL} mt-8`}>
          <StepRow
            id="route-students"
            audience="For students"
            steps={STUDENT_STEPS}
            cta={student.cta}
            note={student.note}
          />
        </div>
      </section>

      {/* TODO(content): who can apply — years, colleges (content document, item 28). Hidden until supplied. */}
      {/* TODO(content): common questions from students (content document, item 30). Hidden until supplied. */}

      <div className={`${GLASS_PANEL} mt-20`}>
        <h2 className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">See what is open right now</h2>
        <Link
          href="/openings"
          className="mt-6 inline-flex rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
        >
          View openings
        </Link>
      </div>
    </section>
  );
}
