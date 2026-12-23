import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ReportsArchive from '@/components/ReportsArchive';
import { toReportSort } from '@/lib/reports';
import ResearchDisclaimer from '@/components/ResearchDisclaimer';
import { InstagramIcon, LinkedInIcon } from '@/components/SocialIcons';
import { getProjects, type ProjectList } from '@/lib/api';
import { CAPITAL_FORUM as CF, type CfCard } from '@/lib/capital-forum';
import { SOCIAL_LINKS } from '@/lib/site';
import LoadFallback from '@/components/LoadFallback';

// Data loads can retry for up to 50 s while a sleeping backend wakes (lib/api.ts publicGet)
export const maxDuration = 60;

export const metadata: Metadata = {
  alternates: { canonical: '/capital-forum' },
  title: { absolute: 'Capital Forum | TFQX' },
  description: `${CF.hero.tagline} ${CF.about.paragraphs[0]}`,
};

type SearchParams = Promise<{ q?: string | string[]; category?: string | string[]; sort?: string | string[] }>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

const containerCls = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const sectionCls = `${containerCls} pb-24`;
const panelCls = 'reveal glass rounded-3xl border border-[var(--border)] p-6 sm:p-10';
const cardCls = 'reveal glass flex h-full flex-col rounded-2xl border border-[var(--border)] p-6';
const bodyCls = 'text-base leading-relaxed text-[var(--foreground)]/90 sm:text-lg';
const labelCls = 'mt-3 max-w-3xl text-base font-medium text-[var(--accent-start)] sm:text-lg';
const linkCls = 'font-medium text-[var(--accent-start)] underline-offset-4 hover:underline';

/** Eyebrow (the anchor's name), the section heading and the deck's sub-label */
function SectionHead({ id, eyebrow, title, label }: { id: string; eyebrow: string; title: string; label?: string }) {
  return (
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="mt-3 text-3xl text-[var(--foreground)] sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {label && <p className={labelCls}>{label}</p>}
    </div>
  );
}

function PullLine({ children, className = '' }: { children: string; className?: string }) {
  return <p className={`cf-pull text-lg sm:text-xl ${className}`}>{children}</p>;
}

/** Glass cards; research and section titles are uppercase as in the deck */
function Cards({ cards, cols }: { cards: CfCard[]; cols: string }) {
  return (
    <ul className={`grid gap-6 ${cols}`}>
      {cards.map((c, i) => (
        <li key={c.title} className={cardCls}>
          <span aria-hidden="true" className="text-xs font-semibold tracking-[0.18em] text-[var(--accent-start)]">
            {String(i + 1).padStart(2, '0')}
          </span>
          <h3 className="cf-upper mt-3 text-lg text-[var(--foreground)] sm:text-xl">{c.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-base">{c.text}</p>
        </li>
      ))}
    </ul>
  );
}

export default async function CapitalForumPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const initialQuery = first(sp.q).slice(0, 100);
  const initialCategory = first(sp.category).slice(0, 60);
  const initialSort = toReportSort(first(sp.sort));

  // Reports are projects with kind "capital_forum", newest publish date (completed_on) first
  const data = await getProjects({ kind: 'capital_forum', sort: 'published', limit: 50 }).catch(
    (): ProjectList | null => null,
  );
  const reports = data?.items ?? [];
  // Without JavaScript the form submits here; with it, the archive re-filters in the browser
  const known = new Set(reports.map((r) => r.category));
  const category = known.has(initialCategory as never) ? initialCategory : '';

  const { hero, about, atAGlance, unseenCapital: uc, monthly, collaborate: co, contact } = CF;

  return (
    <>
      {/* Hero */}
      <section className={`${containerCls} pb-14 pt-16 lg:pb-20 lg:pt-24`}>
        <div className="flex flex-col items-start">
          <div className="flex items-center gap-4">
            {/* The existing TFQX logo */}
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[var(--logo-badge)]">
              <Image src="/logo.jpeg" alt="TFQX" width={144} height={141} className="h-11 w-11 object-contain" priority />
            </span>
            <span className="glass-field inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3.5 py-1.5 text-xs font-semibold text-[var(--foreground)]">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--cf-violet)]" />
              {hero.status}
            </span>
          </div>
          <p className="eyebrow mt-8">{hero.eyebrow}</p>
          <h1 className="cf-upper motion-in mt-4 text-5xl text-[var(--foreground)] sm:text-6xl lg:text-7xl">{hero.title}</h1>
          <p className="mt-6 max-w-2xl text-lg text-[var(--muted)] sm:text-xl">{hero.tagline}</p>
        </div>

        {/* Anchor row */}
        <nav aria-label="On this page" className="mt-12">
          <ul className="flex flex-wrap gap-2">
            {CF.anchors.map((a) => (
              <li key={a.id}>
                <a
                  href={`#${a.id}`}
                  className="glass-field inline-flex rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]"
                >
                  {a.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {/* About, with the key facts beside it */}
      <section id="about" aria-labelledby="about-h" className={sectionCls}>
        <SectionHead id="about-h" eyebrow="About" title={about.heading} />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.7fr_1fr] lg:items-start">
          <div className={`${panelCls} space-y-5`}>
            {about.paragraphs.map((p) => (
              <p key={p.slice(0, 40)} className={bodyCls}>
                {p}
              </p>
            ))}
            <PullLine className="pt-2">{about.pullLine}</PullLine>
          </div>
          <aside aria-labelledby="glance-h" className={panelCls}>
            <h3 id="glance-h" className="text-2xl text-[var(--foreground)]">
              {atAGlance.heading}
            </h3>
            <dl className="mt-6 divide-y divide-[var(--border)]">
              {atAGlance.facts.map((f) => (
                <div key={f.label} className="py-4 first:pt-0 last:pb-0">
                  <dt className="eyebrow">{f.label}</dt>
                  <dd className="mt-1.5 text-base font-medium text-[var(--foreground)]">{f.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      {/* The Unseen Capital */}
      <section id="unseen-capital" aria-labelledby="unseen-h" className={sectionCls}>
        <SectionHead id="unseen-h" eyebrow="The Unseen Capital" title={uc.heading} label={uc.label} />
        <div className={`${panelCls} mt-10`}>
          <p className={bodyCls}>{uc.paragraph}</p>
          <PullLine className="mt-6">{uc.pullLine}</PullLine>
        </div>

        <div className="mt-16">
          <p className="eyebrow">{uc.questions.label}</p>
          <h3 className="mt-3 text-2xl text-[var(--foreground)] sm:text-3xl">{uc.questions.heading}</h3>
          <div className="mt-8">
            <Cards cards={uc.questions.cards} cols="sm:grid-cols-2 lg:grid-cols-3" />
          </div>
        </div>
        <div className="mt-10 max-w-3xl">
          <p className={bodyCls}>{uc.closing}</p>
          <PullLine className="mt-6">{uc.closingPullLine}</PullLine>
        </div>
      </section>

      {/* The Capital Forum Monthly */}
      <section id="monthly" aria-labelledby="monthly-h" className={sectionCls}>
        <SectionHead id="monthly-h" eyebrow="The Monthly" title={monthly.heading} label={monthly.label} />
        <div className={`${panelCls} mt-10`}>
          <p className={bodyCls}>{monthly.intro}</p>
        </div>
        <h3 className="mt-14 text-2xl text-[var(--foreground)] sm:text-3xl">{monthly.sectionsIntro}</h3>
        <div className="mt-8">
          <Cards cards={monthly.sections} cols="sm:grid-cols-2 lg:grid-cols-3" />
        </div>
        <div className={`${panelCls} mt-10 space-y-5`}>
          {monthly.annual.map((p) => (
            <p key={p.slice(0, 40)} className={bodyCls}>
              {p}
            </p>
          ))}
          <PullLine className="pt-2">{monthly.pullLine}</PullLine>
        </div>
      </section>

      {/* Collaborate */}
      <section id="collaborate" aria-labelledby="collaborate-h" className={sectionCls}>
        <SectionHead id="collaborate-h" eyebrow="Collaborate" title={co.heading} label={co.label} />
        <div className={`${panelCls} mt-10 space-y-5`}>
          {co.paragraphs.map((p) => (
            <p key={p.slice(0, 40)} className={bodyCls}>
              {p}
            </p>
          ))}
        </div>

        <h3 className="mt-16 text-2xl text-[var(--foreground)] sm:text-3xl">{co.network.heading}</h3>
        <p className={`mt-4 max-w-3xl ${bodyCls}`}>{co.network.text}</p>
        <p className="eyebrow mt-10">{co.network.framework}</p>
        <div className="mt-6">
          <Cards cards={co.network.cards} cols="sm:grid-cols-2 lg:grid-cols-3" />
        </div>

        <div className={`${panelCls} mt-10 space-y-5`}>
          <p className={bodyCls}>{co.vision}</p>
          <p className="cf-display text-xl text-[var(--foreground)] sm:text-2xl">{co.boldLine}</p>
          <p className={bodyCls}>{co.closing}</p>
          <PullLine>{co.pullLine}</PullLine>
          <div className="pt-3">
            <Link href={co.cta.href} className="cf-btn inline-flex rounded-full px-6 py-3 text-sm font-semibold transition-opacity hover:opacity-90">
              {co.cta.label}
            </Link>
          </div>
        </div>
      </section>

      {/* Reports: the archive, or one line while there are none */}
      <section id="reports" aria-labelledby="reports-h" className={sectionCls}>
        <SectionHead id="reports-h" eyebrow="Archive" title={CF.reports.heading} />
        {/* TODO(content): how we research — sources labelled, third-party estimates and TFQX analysis
            marked, corrections published, and how reports are reviewed (content document, items 12
            and 13). Hidden until the wording is approved. */}
        <div className="mt-10">
          {data === null ? (
            <LoadFallback message="Reports are taking a moment to load. Please refresh in a few seconds." />
          ) : reports.length === 0 ? (
            <p className="glass rounded-2xl border border-[var(--border)] p-8 text-[var(--foreground)]">{CF.reports.empty}</p>
          ) : (
            <ReportsArchive
              // ?q= and ?category= come from the form when JavaScript is off; the archive filters on render
              key={`${initialQuery}|${category}|${initialSort}`}
              reports={reports}
              initialQuery={initialQuery}
              initialCategory={category}
              initialSort={initialSort}
            />
          )}
        </div>
      </section>

      {/* TODO(content): "Our work so far" — past events, competitions, editions, if any
          (CAPITAL_FORUM.workSoFar). Hidden while empty. */}
      {CF.workSoFar.length > 0 && (
        <section id="work-so-far" aria-labelledby="work-so-far-h" className={sectionCls}>
          <SectionHead id="work-so-far-h" eyebrow="Capital Forum" title="Our work so far" />
          <div className="mt-10">
            <Cards cards={CF.workSoFar} cols="sm:grid-cols-2 lg:grid-cols-3" />
          </div>
        </section>
      )}

      {/* Important information: the research disclaimer */}
      <section id="important-information" aria-labelledby="info-h" className={sectionCls}>
        <div className={panelCls}>
          <h2 id="info-h" className="text-2xl text-[var(--foreground)] sm:text-3xl">
            {CF.importantInformation.heading}
          </h2>
          <ResearchDisclaimer className="mt-4" />
        </div>
      </section>

      {/* Contact */}
      <section id="contact" aria-labelledby="contact-h" className={sectionCls}>
        <div className="reveal glass-strong rounded-3xl border border-[var(--border)] p-6 sm:p-10 lg:p-14">
          <SectionHead id="contact-h" eyebrow="Contact" title={contact.heading} label={contact.label} />
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div className="space-y-5">
              {contact.text.map((p) => (
                <p key={p.slice(0, 40)} className={bodyCls}>
                  {p}
                </p>
              ))}
            </div>
            <div>
              <h3 className="text-xl text-[var(--foreground)] sm:text-2xl">{contact.enquiriesHeading}</h3>
              <ul className="mt-5 space-y-3 text-base">
                <li>
                  <a href={`mailto:${contact.email}`} className={linkCls}>
                    {contact.email.split('@')[0]}@<wbr />
                    {contact.email.split('@')[1]}
                  </a>
                </li>
                <li>
                  <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className={`${linkCls} inline-flex items-center gap-2`}>
                    <InstagramIcon />
                    {contact.instagramHandle}
                    <span className="sr-only"> on Instagram (opens in a new tab)</span>
                  </a>
                </li>
                <li>
                  <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" className={`${linkCls} inline-flex items-center gap-2`}>
                    <LinkedInIcon />
                    {contact.linkedinName}
                    <span className="sr-only"> on LinkedIn (opens in a new tab)</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <PullLine className="mt-10">{contact.finalLine}</PullLine>
        </div>
      </section>
    </>
  );
}
