import Link from 'next/link';
import { CONTACT_EMAIL, LEGAL_LINKS, NAV_LINKS, SOCIAL_LINKS, START_PROJECT_HREF } from '@/lib/site';

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.12 2.06 2.06 0 010 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

const headingCls = 'text-xs font-semibold uppercase tracking-wide text-[var(--foreground)]';
const linkCls = 'text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]';
const socialCls =
  'flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted)] transition-colors hover:border-[var(--accent-start)]/40 hover:text-[var(--foreground)]';

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <p className="text-lg font-bold tracking-tight text-[var(--foreground)]">TFQX</p>
            <p className="mt-1 text-xs font-medium tracking-wide text-[var(--muted)]">The Future Question Xplained</p>

            <div className="mt-5 flex items-center gap-2">
              <a
                href={SOCIAL_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TFQX on LinkedIn (opens in a new tab)"
                className={socialCls}
              >
                <LinkedInIcon />
              </a>
              <a
                href={SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TFQX on Instagram (opens in a new tab)"
                className={socialCls}
              >
                <InstagramIcon />
              </a>
            </div>

            {/* TODO(content): one official TFQX email address (content document, item 16). Hidden until set in lib/site.ts. */}
            {CONTACT_EMAIL && (
              <p className="mt-5 text-sm text-[var(--muted)]">
                <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-[var(--foreground)]">
                  {CONTACT_EMAIL}
                </a>
              </p>
            )}
          </div>

          <nav aria-label="Footer">
            <p className={headingCls}>Explore</p>
            <ul className="mt-4 space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkCls}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href={START_PROJECT_HREF} className={linkCls}>
                  Start a project
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Legal">
            <p className={headingCls}>Legal</p>
            <ul className="mt-4 space-y-2.5">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkCls}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>TFQX is an informal, student-led group, not a registered company or consultancy.</p>
          <p className="shrink-0">© {new Date().getFullYear()} TFQX. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
