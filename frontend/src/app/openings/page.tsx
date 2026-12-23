import type { Metadata } from 'next';
import Link from 'next/link';
import OpeningsBrowser from '@/components/OpeningsBrowser';
import PageHeader from '@/components/PageHeader';
import { getOpenings, type Opening } from '@/lib/api';
import { toTypeFilter } from '@/lib/openings';
import { GLASS_PANEL } from '@/components/SectionHeading';
import { OPENINGS_EMPTY_LINKS } from '@/lib/site';
import LoadFallback from '@/components/LoadFallback';

// Data loads can retry for up to 50 s while a sleeping backend wakes (lib/api.ts publicGet)
export const maxDuration = 60;

export const metadata: Metadata = {
  alternates: { canonical: '/openings' },
  title: 'Openings',
  description: 'Current TFQX project openings and roles for students, with a link to apply.',
};

type SearchParams = Promise<{ type?: string | string[]; q?: string | string[] }>;

const panelCls = 'rounded-2xl border border-[var(--border)] glass p-8';
const linkCls = 'font-medium text-[var(--accent-start)] hover:underline';
const containerCls = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';

export default async function OpeningsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  // ?type=project / ?type=role are rendered on the server, so filtered links can be shared.
  // ?q= only arrives from the search form without JavaScript; with JavaScript, search is instant.
  const initialType = toTypeFilter(sp.type);
  const initialQuery = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.slice(0, 100) ?? '';

  // null = the API could not be reached. The API only returns openings that are open now.
  const openings: Opening[] | null = await getOpenings().catch(() => null);
  const anyOpen = !!openings && openings.length > 0;
  const { linkedin, contact } = OPENINGS_EMPTY_LINKS;

  return (
    <section className="py-20 lg:py-28">
      <div className={containerCls}>
        <PageHeader
          badge={anyOpen ? 'Applications open' : 'Applications open soon'}
          title={
            <>
              Current <span className="text-gradient">openings</span>
            </>
          }
          intro="Current project openings and roles, each with a link to apply."
        />
        {/* TODO(content): who can apply — years, colleges (content document, item 28). Hidden until supplied.
            TODO(content): common questions — who can apply, how selection works, how much time it takes
            (items 29 and 30). Hidden until supplied. */}

        {openings === null && (
          <LoadFallback className="mt-12" message="Openings are taking a moment to load. Please refresh in a few seconds." />
        )}
        {openings !== null && openings.length === 0 && (
          <div className={`mt-12 ${panelCls}`}>
            <p className="font-medium text-[var(--foreground)]">Nothing is open right now.</p>
            {(linkedin || contact) && (
              <p className="mt-2 text-[var(--muted)]">
                {linkedin && (
                  <a href={linkedin} target="_blank" rel="noopener noreferrer" className={linkCls}>
                    Follow TFQX on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
                {linkedin && contact && ' or '}
                {contact && (
                  <a href={contact} className={linkCls}>
                    get in touch
                  </a>
                )}
                {' to hear when something opens.'}
              </p>
            )}
          </div>
        )}
      </div>

      {anyOpen && <OpeningsBrowser openings={openings} initialType={initialType} initialQuery={initialQuery} />}

      <div className={containerCls}>
        <section aria-labelledby="opening-questions" className={`${GLASS_PANEL} mt-20`}>
          <h2 id="opening-questions" className="text-2xl font-bold text-[var(--foreground)] sm:text-3xl">
            Questions about an opening?
          </h2>
          <p className="mt-3 max-w-2xl text-[var(--muted)]">
            Send us a message and mention the opening you are asking about.{' '}
            <Link href="/contact?for=student" className={linkCls}>
              Contact TFQX
            </Link>
          </p>
        </section>
      </div>
    </section>
  );
}
