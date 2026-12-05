'use client';

import { useEffect, useRef } from 'react';

type BackgroundVideoProps = {
  src?: string;
  poster?: string;
  className?: string;
};

/** The video only loads and plays on screens at least this wide, and never under reduced motion. */
const PLAY_QUERY = '(min-width: 640px) and (prefers-reduced-motion: no-preference)';

/**
 * Decorative looping background video (muted, no sound track needed).
 *
 * The server renders the <video> with only a poster and no source, so phones, visitors who
 * prefer reduced motion and visitors without JavaScript just see the poster image and never
 * download the video. On wider screens with motion allowed, the source is attached after the
 * page loads and the video plays; if the setting changes (e.g. the window is resized or
 * reduced motion is switched on), it pauses again.
 */
export default function BackgroundVideo({
  src = '/videos/city-bg.mp4',
  poster = '/videos/city-bg-poster.webp',
  className = '',
}: BackgroundVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const query = window.matchMedia(PLAY_QUERY);

    const sync = () => {
      if (query.matches) {
        if (!video.getAttribute('src')) video.src = src;
        video.play().catch(() => {
          // Autoplay blocked (e.g. power saving): the poster stays, which is fine.
        });
      } else {
        video.pause();
      }
    };

    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, [src]);

  return (
    <div
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[var(--background)] ${className}`}
      aria-hidden="true"
    >
      <video
        ref={videoRef}
        className="h-full w-full object-cover opacity-100"
        poster={poster}
        loop
        muted
        playsInline
        preload="none"
        disablePictureInPicture
        tabIndex={-1}
      />
      <div className="hero-scrim absolute inset-0" />
      <div className="absolute inset-0 bg-[var(--video-tint)] mix-blend-overlay" />
    </div>
  );
}
