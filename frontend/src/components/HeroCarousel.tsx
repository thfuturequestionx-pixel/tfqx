'use client';

import Image from 'next/image';
import { useEffect, useState, useSyncExternalStore } from 'react';
import type { HeroImage } from '@/lib/hero-images';

/** Time each photo stays up while playing. Slow on purpose. */
const INTERVAL_MS = 7000;

const REDUCED = '(prefers-reduced-motion: reduce)';
function subscribeReduced(onChange: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}
const getReduced = () => window.matchMedia(REDUCED).matches;
// On the server, assume reduced motion so nothing starts moving before the browser has said so
const getReducedOnServer = () => true;

const ctrlCls =
  'flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] glass-field text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40';

/**
 * Photo carousel beside the home hero, in a glass frame, with a caption and dots.
 * Plays slowly; pauses while hovered or while anything inside has focus; never plays under
 * prefers-reduced-motion; and has its own pause button (WCAG 2.2.2). Without JavaScript the
 * first photo shows on its own.
 */
export default function HeroCarousel({ images }: { images: HeroImage[] }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [stopped, setStopped] = useState(false);
  const reduced = useSyncExternalStore(subscribeReduced, getReduced, getReducedOnServer);

  const count = images.length;
  const canPlay = count > 1 && !reduced && !stopped;
  const playing = canPlay && !hovered && !focused;

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL_MS);
    return () => window.clearTimeout(t);
  }, [playing, index, count]);

  if (count === 0) return null;
  const go = (i: number) => setIndex((i + count) % count);
  const current = images[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Photos from TFQX"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      className="glass rounded-3xl border border-[var(--border)] p-3 sm:p-4"
    >
      {/* Read out the new photo only when the visitor changed it, not on every autoplay step */}
      <div aria-live={playing ? 'off' : 'polite'} className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
        {images.map((img, i) => (
          <div
            key={img.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            aria-hidden={i !== index}
            className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${
              i === index ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Image
              src={img.src}
              alt={img.alt}
              width={img.width}
              height={img.height}
              priority={i === 0}
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 px-1">
        <p className="min-w-0 text-sm text-[var(--muted)]">{current.caption}</p>
        {count > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous photo" className={ctrlCls}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>
            {!reduced && (
              <button
                type="button"
                onClick={() => setStopped((s) => !s)}
                aria-label={stopped ? 'Play the slideshow' : 'Pause the slideshow'}
                className={ctrlCls}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                  {stopped ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" />}
                </svg>
              </button>
            )}
            <button type="button" onClick={() => go(index + 1)} aria-label="Next photo" className={ctrlCls}>
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {count > 1 && (
        <div className="mt-3 flex justify-center gap-1">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show photo ${i + 1} of ${count}`}
              aria-current={i === index ? 'true' : undefined}
              // 24px hit area around a small dot
              className="group flex h-6 w-6 items-center justify-center"
            >
              <span
                className={`block h-2 rounded-full transition-all ${
                  i === index ? 'w-5 bg-[var(--accent-start)]' : 'w-2 bg-[var(--muted)]/50 group-hover:bg-[var(--muted)]'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
