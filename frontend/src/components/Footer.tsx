import Image from 'next/image';
import Link from 'next/link';
import {
  CONTACT_EMAIL,
  EVENTS_HREF,
  FOOTER_COLUMNS,
  LEGAL_LINKS,
  SITE_DESCRIPTION,
  SOCIAL_LINKS,
  WHATSAPP_URL,
} from '@/lib/site';
import { LinkedInIcon, InstagramIcon, WhatsAppIcon } from '@/components/SocialIcons';

const headingCls = 'text-xs font-semibold uppercase tracking-wide text-[var(--foreground)]';
const linkCls = 'text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]';
const socialCls =
  'flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted)] transition-colors hover:border-[var(--accent-start)]/40 hover:text-[var(--foreground)]';

/**
 * Logo and one-line description with the social icons, three link columns ("Our work", "Join",
 * "Partner"), then the copyright, legal links and disclaimer.
 */
export default function Footer({ showEvents = false }: { showEvents?: boolean }) {
  const columns = FOOTER_COLUMNS.map((col) => ({
    ...col,
    links: col.links.filter((l) => showEvents || l.href !== EVENTS_HREF),
  }));

  return (
    <footer className="glass-strong">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:grid-cols-5">
          <div className="col-span-2 sm:col-span-3 lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-3" aria-label="TFQX home">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--logo-badge)]">
                <Image src="/logo.jpeg" alt="" width={144} height={141} className="h-8 w-8 object-contain" />
              </span>
              <span className="text-lg font-bold tracking-tight text-[var(--foreground)]">TFQX</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-[var(--muted)]">{SITE_DESCRIPTION}</p>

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
              {/* TODO(content): WhatsApp community link. Hidden until WHATSAPP_URL is set in lib/site.ts. */}
              {WHATSAPP_URL && (
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TFQX WhatsApp community (opens in a new tab)"
                  className={socialCls}
                >
                  <WhatsAppIcon />
                </a>
              )}
            </div>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className={headingCls}>{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={linkCls}>
                      {link.label}
                    </Link>
                  </li>
                ))}
                {/* TODO(content): one official TFQX email address (content document, item 16). Hidden until set in lib/site.ts. */}
                {col.title === 'Partner' && CONTACT_EMAIL && (
                  <li>
                    <a href={`mailto:${CONTACT_EMAIL}`} className={linkCls}>
                      {/* On narrow columns the address may wrap, but only after the @ */}
                      {CONTACT_EMAIL.split('@')[0]}@<wbr />
                      {CONTACT_EMAIL.split('@')[1]}
                    </a>
                  </li>
                )}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)] md:flex-row md:items-center md:justify-between">
          <p className="shrink-0">© {new Date().getFullYear()} TFQX. All rights reserved.</p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-[var(--foreground)]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {/* TODO(content): the team must confirm this legal wording (content document, item 4). */}
          <p>TFQX is an organisation, not a registered company or consultancy.</p>
        </div>
      </div>
    </footer>
  );
}
