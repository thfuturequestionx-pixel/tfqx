import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import StartProjectCta from '@/components/StartProjectCta';
import { SERVICES } from '@/lib/services';
import SectionHeading from '@/components/SectionHeading';
import { SITE_DESCRIPTION } from '@/lib/site';

export const metadata: Metadata = {
  alternates: { canonical: '/services' },
  title: 'Services',
  description:
    'The four TFQX services: Strategy & Business Consulting, Finance & Investment Research, Data & Analytics, and Market & Business Intelligence.',
};

// TODO(content): confirm the full list of things we do not do and the disclaimer wording
// (content document, item 9). These four come from the Services section of the document.
const NOT_OFFERED = ['Investment advice', 'Legal advice', 'Tax advice', 'Guaranteed outcomes'];

export default function Services() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <PageHeader
        badge="Services"
        title={
          <>
            What we do for <span className="text-gradient">startups</span>
          </>
        }
        intro={SITE_DESCRIPTION}
      />

      <h2 className="sr-only">Our four services</h2>
      <ul className="mt-12 grid gap-6 lg:grid-cols-2">
        {SERVICES.map((service) => (
          <li
            key={service.name}
            className="reveal flex flex-col rounded-3xl border border-[var(--border)] glass p-8 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent-start)]/40 hover:shadow-lg"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] text-[var(--accent-start)]">
              {service.icon}
            </div>
            <h3 className="mt-6 text-xl font-bold text-[var(--foreground)] sm:text-2xl">{service.title}</h3>
            <p className="mt-3 leading-relaxed text-[var(--muted)]">{service.description}</p>
            {service.receives && (
              <div className="mt-6 border-t border-[var(--border)] pt-5">
                <h4 className="text-sm font-semibold text-[var(--foreground)]">What you receive</h4>
                <p className="mt-1 text-sm text-[var(--muted)] sm:text-base">{service.receives}</p>
              </div>
            )}
          </li>
        ))}
      </ul>

      {/* TODO(content): the old line "Most projects use all three teams." was removed with the move to
          four verticals; add a line on how the verticals combine on a project if the team supplies one. */}

      <section aria-labelledby="not-offered" className="mt-20">
        <SectionHeading id="not-offered" eyebrow="Scope" title="What we do not do" />
        <ul className="reveal mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {NOT_OFFERED.map((item) => (
            <li
              key={item}
              className="flex items-center gap-3 rounded-2xl border border-[var(--border)] glass px-5 py-4 text-sm text-[var(--foreground)] sm:text-base"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[var(--accent-start)]" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
              <span>
                <span className="sr-only">No </span>
                {item}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <StartProjectCta />
    </section>
  );
}
