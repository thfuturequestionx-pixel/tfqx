'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { JOIN_LINK, START_PROJECT_HREF, navLinks } from '@/lib/site';

/** Keep in step with the inline theme script in app/layout.tsx. */
const THEME_STORAGE_KEY = 'tfqx-theme';

function LogoMark() {
  return (
    // The source image has its own black background, so it's given a fixed
    // rounded badge rather than relying on the page's theme colors — this
    // keeps the white ring visible whether the page is in light or dark mode.
    <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--logo-badge)]">
      <Image src="/logo.jpeg" alt="" width={144} height={141} className="h-8 w-8 object-contain" priority />
    </span>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path
        strokeLinecap="round"
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M20.354 15.354A9 9 0 118.646 3.646a9.003 9.003 0 0011.708 11.708z" />
    </svg>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
    </svg>
  );
}

const isActive = (pathname: string | null, href: string) =>
  pathname === href || !!pathname?.startsWith(`${href}/`);

/** Dark is the default; light only when the <html> element has the .light class. */
function toggleTheme() {
  const root = document.documentElement;
  const next = root.classList.contains('light') ? 'dark' : 'light';
  root.classList.remove('dark', 'light');
  root.classList.add(next);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Some sandboxed/preview environments block storage access — theme
    // switching still works for the current page either way.
  }
}

/**
 * Logo on the left, the main links in the centre, then "Join", "Start a project", the theme toggle
 * and (below lg) the menu button. Sticky at every width.
 */
export default function Header({ showEvents = false }: { showEvents?: boolean }) {
  const pathname = usePathname();
  const links = navLinks(showEvents);
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn !== null && menuOpenOn === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);

  // Escape closes the mobile menu and returns focus to its button
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenuOpenOn(null);
      menuButton.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const startActive = pathname === '/contact';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border)] glass-strong">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Logo + wordmark */}
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="TFQX home">
          <LogoMark />
          <div className="flex flex-col leading-none">
            <span className="text-lg font-bold tracking-tight text-[var(--foreground)]">TFQX</span>
            <span className="mt-1 hidden text-[10px] font-medium tracking-wide text-[var(--muted)] sm:block lg:hidden xl:block">
              The Future Question Xplained
            </span>
          </div>
        </Link>

        {/* Nav links: wide screens */}
        <nav aria-label="Main" className="hidden items-center gap-4 lg:flex xl:gap-7">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(pathname, link.href) ? 'page' : undefined}
              className="whitespace-nowrap text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--foreground)] aria-[current=page]:text-[var(--foreground)] aria-[current=page]:underline decoration-[var(--accent-start)] decoration-2 underline-offset-8"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {/* Join: a text link on wide screens; it is in the menu below lg */}
          <Link
            href={JOIN_LINK.href}
            aria-current={isActive(pathname, JOIN_LINK.href) ? 'page' : undefined}
            className="mr-2 hidden whitespace-nowrap text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--foreground)] aria-[current=page]:text-[var(--foreground)] aria-[current=page]:underline decoration-[var(--accent-start)] decoration-2 underline-offset-8 lg:inline"
          >
            {JOIN_LINK.label}
          </Link>
          {/* Start a project: always visible, phones included */}
          <Link
            href={START_PROJECT_HREF}
            aria-current={startActive ? 'page' : undefined}
            className="whitespace-nowrap rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-3 py-2 text-xs font-semibold text-[var(--background)] transition-opacity hover:opacity-90 sm:px-4 sm:text-sm"
          >
            Start a project
          </Link>

          {/* Theme toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light and dark theme"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] glass-field text-[var(--muted)] transition-colors hover:bg-[var(--surface-strong)] hover:text-[var(--foreground)]"
          >
            <span className="icon-moon">
              <MoonIcon />
            </span>
            <span className="icon-sun">
              <SunIcon />
            </span>
          </button>

          {/* Menu button: phones and tablets */}
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMenuOpenOn(menuOpen ? null : pathname)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] glass-field text-[var(--foreground)] transition-colors hover:bg-[var(--surface-strong)] lg:hidden"
          >
            <MenuIcon open={menuOpen} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          // Scrolls on its own when it is taller than the screen (phones held sideways)
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[var(--border)] lg:hidden"
        >
          <ul className="mx-auto max-w-7xl px-4 py-2 sm:px-6">
            {[...links, JOIN_LINK].map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpenOn(null)}
                    aria-current={active ? 'page' : undefined}
                    className={`block rounded-xl px-3 py-3 text-base font-medium transition-colors ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--foreground)]'
                        : 'text-[var(--muted)] hover:glass-field hover:text-[var(--foreground)]'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
