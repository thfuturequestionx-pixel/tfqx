import type { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from '@/components/ContactForm';
import PageHeader from '@/components/PageHeader';
import { InstagramIcon, LinkedInIcon } from '@/components/SocialIcons';
import type { EnquiryType } from '@/lib/api';
import { GLASS_PANEL } from '@/components/SectionHeading';
import LogoStrip from '@/components/LogoStrip';
import { WORKED_WITH } from '@/lib/logos';
import { CAPABILITY_DECK_URL, CONTACT_EMAIL, REPLY_TIME, SOCIAL_LINKS } from '@/lib/site';

export const metadata: Metadata = {
  // Filtered views (?category=, ?for=) share this canonical address
  alternates: { canonical: '/contact' },
  title: 'Start a project',
  description: 'A short form for startups: tell TFQX about your business question.',
};

type SearchParams = Promise<{ for?: string }>;

const linkCls = 'font-medium text-[var(--accent-start)] hover:underline';
const socialCls =
  'inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40';

export default async function Contact({ searchParams }: { searchParams: SearchParams }) {
  // /contact?for=student and ?for=other get the simpler form; anything else (or nothing) is a company
  const { for: audience } = await searchParams;
  const type: EnquiryType = audience === 'student' ? 'student' : audience === 'other' ? 'other' : 'company';

  return (
    <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      {type === 'company' ? (
        <PageHeader
          badge="Start a project"
          title={
            <>
              Start a <span className="text-gradient">project</span>
            </>
          }
          intro="A short form for startups. Tell us about the business question you want answered."
        />
      ) : (
        <PageHeader
          badge="Contact"
          title={
            <>
              Get in <span className="text-gradient">touch</span>
            </>
          }
          intro={type === 'student' ? undefined : 'Send TFQX a message.'}
        />
      )}

      <div style={{ '--delay': '0.25s' } as React.CSSProperties} className="motion-in mt-6 space-y-2 text-sm text-[var(--muted)]">
        {type === 'company' && (
          <>
            {/* The pointer for students (docs/website-content.md, Start a Project) */}
            <p>
              Are you a student? See{' '}
              <Link href="/join" className={linkCls}>
                how to join TFQX
              </Link>
              .
            </p>
            <p>
              Something else?{' '}
              <Link href="/contact?for=other" className={linkCls}>
                Send a general message
              </Link>
              .
            </p>
          </>
        )}
        {type === 'student' && (
          <div className="rounded-2xl border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] p-4 text-[var(--foreground)]">
            <p>
              Want to join TFQX? Read{' '}
              <Link href="/join" className={linkCls}>
                how to join
              </Link>{' '}
              and see the{' '}
              <Link href="/openings" className={linkCls}>
                current openings
              </Link>
              . For anything else, send us a message below.
            </p>
          </div>
        )}
        {type !== 'company' && (
          <p>
            Have a business question?{' '}
            <Link href="/contact" className={linkCls}>
              Start a project
            </Link>{' '}
            instead.
          </p>
        )}
      </div>

      {/* For startups: get to know TFQX first (capability deck), then who we have worked with */}
      {type === 'company' && (
        <>
          <section aria-labelledby="capability-deck" className={`${GLASS_PANEL} mt-10`}>
            <p className="eyebrow">Capability deck</p>
            <h2 id="capability-deck" className="mt-2 text-xl font-bold text-[var(--foreground)] sm:text-2xl">
              Get to know TFQX first
            </h2>
            <p className="mt-3 text-[var(--muted)]">
              See what each team covers on{' '}
              <Link href="/services" className={linkCls}>
                Services
              </Link>{' '}
              and how a project runs on{' '}
              <Link href="/how-we-work" className={linkCls}>
                How We Work
              </Link>
              .
            </p>
            {/* TODO(content): CAPABILITY_DECK_URL in lib/site.ts. The button is hidden until it is set. */}
            {CAPABILITY_DECK_URL && (
              <a
                href={CAPABILITY_DECK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
              >
                View capability deck<span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </section>
          {/* TODO(content): lib/logos.ts (WORKED_WITH). Hidden while empty. */}
          {WORKED_WITH.length > 0 && <LogoStrip id="contact-worked-with" title="Worked with" logos={WORKED_WITH} className="mt-6" />}
        </>
      )}

      <div style={{ '--delay': '0.3s' } as React.CSSProperties} className="motion-in mt-10">
        {/* key: switching between views starts a fresh form */}
        <ContactForm key={type} type={type} />
      </div>

      {/* TODO(content): reply time (REPLY_TIME in lib/site.ts). Hidden until the team commits to one. */}
      {REPLY_TIME && <p className="mt-4 text-sm text-[var(--muted)]">{REPLY_TIME}</p>}

      {/* TODO(content): "What happens next" — when we reply, the next step, and a line on confidentiality
          (content document, Start a Project; items 8 and 17). Hidden until supplied. Do not state a
          response time until the team confirms one. */}

      <section aria-labelledby="direct-contact" className={`${GLASS_PANEL} mt-16`}>
        <h2 id="direct-contact" className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">
          Direct contact
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {/* TODO(content): one official email address (content document, item 16). Hidden until set in lib/site.ts. */}
          {CONTACT_EMAIL && (
            <a href={`mailto:${CONTACT_EMAIL}`} className={socialCls}>
              {CONTACT_EMAIL}
            </a>
          )}
          <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" className={socialCls}>
            <LinkedInIcon />
            LinkedIn<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className={socialCls}>
            <InstagramIcon />
            Instagram<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </section>
    </section>
  );
}
