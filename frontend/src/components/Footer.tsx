import Link from 'next/link';
import { CONTACT_EMAIL, LEGAL_LINKS, NAV_LINKS, SOCIAL_LINKS, START_PROJECT_HREF } from '@/lib/site';
import { LinkedInIcon, InstagramIcon } from '@/components/SocialIcons';



const headingCls = 'text-xs font-semibold uppercase tracking-wide text-[var(--foreground)]';
const linkCls = 'text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]';
const socialCls =
  'flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted)] transition-colors hover:border-[var(--accent-start)]/40 hover:text-[var(--foreground)]';

export default function Footer() {
  return (
    <footer className="glass-strong">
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
          {/* TODO(content): the team must confirm this legal wording (content document, item 4). */}
          <p>TFQX is an organisation, not a registered company or consultancy.</p>
          <p className="shrink-0">© {new Date().getFullYear()} TFQX. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
