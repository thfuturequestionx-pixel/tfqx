// TODO(content): the TFQX team must review this page before launch (content document, items 4 and 31).
// It is a plain-language draft that describes only what the website's code actually collects
// and stores, as of the "Last updated" date. Update it whenever a form, a stored field or a
// third-party service changes.

import type { Metadata } from 'next';
import LegalPage, { LegalSection } from '@/components/LegalPage';

export const metadata: Metadata = {
  alternates: { canonical: '/privacy' },
  title: 'Privacy',
  description: 'What the TFQX website collects, why, where it is kept and how long.',
};

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy"
      lastUpdated="9 December 2026"
      intro="This page explains what information the TFQX website collects, why, and where it is kept."
    >
      <LegalSection title="Messages you send us">
        <p>When you send a message through the contact form, we store:</p>
        <ul>
          <li>whether you are writing as a company, a student or something else</li>
          <li>your name and email address</li>
          <li>your company, college or organisation, if you give one</li>
          <li>
            when you start a project: your company&apos;s website or LinkedIn page, its stage, the area, the
            timeline and the budget, if you give them
          </li>
          <li>your message or business question</li>
          <li>the date and time it was sent</li>
        </ul>
        <p>
          This is stored in the TFQX database. Only TFQX admins, who sign in to the website&apos;s admin
          dashboard, can read it. We use it to reply to you. A message is kept until an admin deletes it.
        </p>
        {/* TODO(content): where the database is hosted (provider and region) and how long messages are
            kept in practice (content document, item 31). Hidden until supplied. */}
      </LegalSection>

      <LegalSection title="Applications from students">
        <p>
          Applications are made through a Google Form, which opens on Google&apos;s website. What you enter
          there is collected by Google and shared with TFQX, under{' '}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            Google&apos;s privacy policy
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          . The TFQX website itself does not receive or store application details.
        </p>
      </LegalSection>

      <LegalSection title="Keeping the forms free of spam">
        <p>
          To slow down spam and repeated messages, the website briefly keeps some details in the
          server&apos;s memory: your IP address and the type of browser you use, for up to one hour after you
          send a message, and your IP address, for up to 15 minutes after a failed admin sign-in. These are
          not saved in the database.
        </p>
      </LegalSection>

      <LegalSection title="Counting project views">
        <p>
          When you open a project page, the website counts a view. So that the same visit is not counted
          twice, your IP address and browser type are kept in the server&apos;s memory for up to 30 minutes,
          and your browser remembers for the rest of the session that the view was counted. Only the total
          number of views is saved.
        </p>
      </LegalSection>

      <LegalSection title="What is saved in your browser">
        <ul>
          <li>Your choice of light or dark theme, if you change it. It stays until you clear this site&apos;s data.</li>
          <li>Which project pages you have opened in the current session, for the view count above. It is cleared when you close the tab.</li>
          <li>For TFQX admins only: a sign-in token, which is cleared when you sign out or close the tab, and expires after eight hours.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Server logs">
        <p>
          Like most websites, the server keeps standard technical logs of requests. These include your IP
          address, the address that was requested and the time.
        </p>
        {/* TODO(content): who hosts the website and API, and how long their logs are kept. Hidden until supplied. */}
      </LegalSection>

      <LegalSection title="Names shown on project pages">
        <p>
          Project pages can show the names of the group or people who worked on a project, as entered by
          TFQX admins.
        </p>
      </LegalSection>

      <LegalSection title="Links to other websites">
        <p>
          The website links to LinkedIn, Instagram and Google Forms. Events can link to a registration page
          or an online meeting on another website; the TFQX website itself does not collect registrations.
          Those sites have their own privacy policies, which apply when you visit them.
        </p>
      </LegalSection>

      {/* TODO(content): contact details for privacy requests (to see or delete what we hold about you),
          using the official TFQX email address (content document, item 16). This whole section is hidden
          until the address is supplied. */}
    </LegalPage>
  );
}
