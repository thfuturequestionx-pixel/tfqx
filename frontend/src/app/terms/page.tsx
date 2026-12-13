// TODO(content): the TFQX team must review this page before launch (content document, items 4, 8, 9 and 13).
// Plain-language draft built only from docs/website-content.md and the footer wording.

import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { LegalSection } from '@/components/LegalPage';

export const metadata: Metadata = {
  alternates: { canonical: '/terms' },
  title: 'Terms',
  description: 'The terms for using the TFQX website and its reports.',
};

export default function Terms() {
  return (
    <LegalPage
      title="Terms"
      lastUpdated="5 December 2026"
      intro="These terms cover your use of the TFQX website and the reports published on it."
    >
      <LegalSection title="Who we are">
        {/* TODO(content): the team must confirm this legal wording (content document, item 4). */}
        <p>TFQX is an organisation, not a registered company or consultancy.</p>
      </LegalSection>

      <LegalSection title="Reports and research">
        <p>
          Reports and research published on this website are educational research and not investment
          advice. See the <Link href="/disclaimer">disclaimer</Link> for more.
        </p>
        {/* TODO(content): who owns the reports and other website content, and how they may be reused or
            quoted (content document, items 8 and 13). Hidden until supplied. */}
      </LegalSection>

      <LegalSection title="No advice and no guarantees">
        <p>We do not give investment, legal or tax advice, and we do not guarantee outcomes.</p>
      </LegalSection>

      {/* TODO(content): terms for project work with startups — cost, confidentiality, NDA and ownership
          of the output (content document, items 7 and 8). Hidden until supplied. */}

      <LegalSection title="Links to other websites">
        <p>
          The website links to other websites, such as LinkedIn, Instagram and Google Forms. We are not
          responsible for their content.
        </p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>We may update these terms. The date at the top of this page shows when they last changed.</p>
      </LegalSection>
    </LegalPage>
  );
}
