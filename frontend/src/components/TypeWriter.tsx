'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

type Segment = { text: string; className?: string };

type TypeWriterProps = {
  /** Pieces of text, each with optional classes (e.g. the gradient word). */
  segments: Segment[];
  /** Milliseconds per character. */
  speed?: number;
  /** Milliseconds to wait before typing starts. */
  startDelay?: number;
};

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}
const noopSubscribe = () => () => {};

/**
 * Typing animation with a blinking cursor.
 *
 * - Screen readers get the full text straight away (sr-only copy); the animated copy is aria-hidden.
 * - Without JavaScript the full headline shows: the not-yet-typed text is only hidden when the
 *   `js` class is on <html> (set by the inline script in app/layout.tsx).
 * - The text not typed yet stays in the layout (visibility: hidden), so the headline's height is
 *   reserved and the layout never jumps; line breaks match the finished headline.
 * - If JavaScript is slow to start, CSS reveals the full text after 2.5s (data-typing="pending").
 * - Under prefers-reduced-motion the full text shows immediately, with no typing.
 */
export default function TypeWriter({ segments, speed = 75, startDelay = 400 }: TypeWriterProps) {
  const full = segments.map((s) => s.text).join('');
  const total = full.length;

  // false on the server and during hydration, true once running in the browser
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    let i = 0;
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        i += 1;
        setTyped(i);
        if (i >= total && interval) clearInterval(interval);
      }, speed);
    }, startDelay);
    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
    };
  }, [total, speed, startDelay, reducedMotion]);

  const count = reducedMotion ? total : typed;

  // Where each segment starts in the full text
  const starts = segments.map((_, si) => segments.slice(0, si).reduce((n, s) => n + s.text.length, 0));

  return (
    <>
      <span className="sr-only">{full}</span>
      <span aria-hidden="true" data-typing={hydrated ? 'on' : 'pending'}>
        {segments.map((segment, si) => {
          const start = starts[si];
          const end = start + segment.text.length;
          const typedLength = Math.min(Math.max(count - start, 0), segment.text.length);
          const isLast = si === segments.length - 1;
          const cursorHere =
            hydrated && !reducedMotion && count >= start && (count < end || (isLast && count >= total));

          return (
            <span key={si}>
              <span className={segment.className}>{segment.text.slice(0, typedLength)}</span>
              {cursorHere && <span className="typewriter-cursor" />}
              {typedLength < segment.text.length && (
                <span className="typewriter-rest">{segment.text.slice(typedLength)}</span>
              )}
            </span>
          );
        })}
      </span>
    </>
  );
}
