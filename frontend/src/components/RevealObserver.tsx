'use client';

import { useEffect } from 'react';

const SHOW_RATIO = 0.12; // shown once 12% is in view…
const STAGGER_MS = 70;
const MAX_STAGGER = 5;

/**
 * Scroll motion for every `.reveal` block on the site, with ONE IntersectionObserver.
 *
 * - Blocks slide in from alternate sides (data-reveal-dir) when they enter the view and slide back
 *   out when they leave it, in either scroll direction. Hysteresis avoids flicker at the edges: a
 *   block is shown once 12% of it is in view and hidden only when it is completely out.
 * - Siblings that enter together are staggered by 70ms each (at most 5 steps).
 * - Nothing is hidden until this has run: blocks already on screen are marked visible first, then
 *   .reveal-on is added to <html> (the CSS hides only `.reveal-on .reveal:not(.is-visible)`), so
 *   there is no flash, and without JavaScript everything stays visible.
 * - Under prefers-reduced-motion nothing moves and everything is visible.
 * - A block that contains keyboard focus is never hidden.
 * - New blocks (client navigation, filtered lists) are picked up by a MutationObserver.
 */
export default function RevealObserver() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;

    const seen = new WeakSet<Element>();
    let order = 0;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target;
          if (entry.isIntersecting && entry.intersectionRatio >= SHOW_RATIO) el.classList.add('is-visible');
          else if (!entry.isIntersecting && !el.contains(document.activeElement)) el.classList.remove('is-visible');
        }
      },
      { threshold: [0, SHOW_RATIO], rootMargin: '0px 0px -4% 0px' },
    );

    const inView = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
    };

    const scan = () => {
      for (const el of document.querySelectorAll<HTMLElement>('.reveal')) {
        if (seen.has(el)) continue;
        seen.add(el);
        el.dataset.revealDir = order++ % 2 === 0 ? 'left' : 'right';
        const siblings = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains('reveal')) : [el];
        el.style.setProperty('--reveal-delay', `${Math.min(siblings.indexOf(el), MAX_STAGGER) * STAGGER_MS}ms`);
        if (inView(el)) el.classList.add('is-visible');
        io.observe(el);
      }
    };

    scan();
    root.classList.add('reveal-on');

    let pending = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Keyboard focus entering a hidden block shows it straight away
    const onFocus = (e: FocusEvent) => (e.target as Element | null)?.closest?.('.reveal')?.classList.add('is-visible');
    document.addEventListener('focusin', onFocus);

    // Reduced motion switched on later: stop hiding anything
    const onMotionChange = () => {
      if (reduced.matches) root.classList.remove('reveal-on');
    };
    reduced.addEventListener('change', onMotionChange);

    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(pending);
      document.removeEventListener('focusin', onFocus);
      reduced.removeEventListener('change', onMotionChange);
      root.classList.remove('reveal-on');
    };
  }, []);

  return null;
}
