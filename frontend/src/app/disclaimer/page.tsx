// TODO(content): the TFQX team must review this page before launch, including the research
// disclaimer wording (content document, items 4, 9 and 13).
// Plain-language draft built only from docs/website-content.md and the footer wording.

import type { Metadata } from 'next';
import LegalPage, { LegalSection } from '@/components/LegalPage';

export const metadata: Metadata = {
  alternates: { canonical: '/disclaimer' },
  title: 'Disclaimer',
  description:
    'TFQX reports are educational research, not investment advice.',
};

export default function Disclaimer() {
  return (
    <LegalPage title="Disclaimer" lastUpdated="5 December 2026">
      <LegalSection title="About TFQX">
        <p>
          {/* TODO(content): the team must confirm this legal wording (content document, item 4). */}
          TFQX is an organisation, not a registered company or consultancy. Projects are delivered by our
          teams.
        </p>
      </LegalSection>

      <LegalSection title="Research and reports">
        <p>
          Reports published by TFQX, including Capital Forum reports, are educational research and not
          investment advice.
        </p>
        {/* TODO(content): research method, sourcing and corrections wording (content document, item 13).
            Hidden until supplied. */}
      </LegalSection>

      <LegalSection title="What we do not do">
        <p>We do not give investment, legal or tax advice, and we do not guarantee outcomes.</p>
        {/* TODO(content): confirm the full list of things we do not do (content document, item 9). */}
      </LegalSection>
    </LegalPage>
  );
}
