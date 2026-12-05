'use client';

import { useEffect, useRef } from 'react';

type VideoSource = { src: string; type: string };

type BackgroundVideoProps = {
  /** In order of preference; the browser plays the first type it supports. */
  sources?: VideoSource[];
  poster?: string;
  className?: string;
};

// Same footage, re-encoded without audio: WebM/VP9 (~0.8 MB) first, H.264 MP4 with faststart
// (~1.1 MB) as the fallback. The original was 7.3 MB.
const DEFAULT_SOURCES: VideoSource[] = [
  { src: '/videos/city-bg.webm', type: 'video/webm' },
  { src: '/videos/city-bg.mp4', type: 'video/mp4' },
];

/** The video only loads and plays on screens at least this wide, and never under reduced motion. */
const PLAY_QUERY = '(min-width: 640px) and (prefers-reduced-motion: no-preference)';

/**
 * Decorative looping background video (muted, no sound track needed).
 *
 * The server renders the <video> with only a poster and no <source> elements, so phones,
 * visitors who prefer reduced motion and visitors without JavaScript just see the poster image
 * and never download the video. On wider screens with motion allowed, <source> elements are
 * added after the page loads (the browser picks a format it supports) and the video plays. If
 * the setting changes (the window is resized, or reduced motion is switched on), it pauses.
 */
export default function BackgroundVideo({
  sources = DEFAULT_SOURCES,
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
        if (!video.querySelector('source')) {
          for (const { src, type } of sources) {
            const el = document.createElement('source');
            el.src = src;
            el.type = type;
            video.appendChild(el);
          }
          video.load();
        }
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
  }, [sources]);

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
