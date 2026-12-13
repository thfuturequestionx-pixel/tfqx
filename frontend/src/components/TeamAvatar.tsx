'use client';

import { useState } from 'react';
import Image from 'next/image';

/** Display size in CSS pixels; next/image serves 1x and 2x versions of the photo. */
const SIZES = { xl: 128, md: 96, xs: 72, sm: 56 } as const;
const TEXT = { xl: 'text-4xl', md: 'text-2xl', xs: 'text-xl', sm: 'text-base' } as const;

type TeamAvatarProps = {
  name: string;
  /** Square photo under /public (e.g. /team/kartikey.jpg); null = no photo yet */
  image: string | null;
  /** xl: main row on /about; md: directorates; xs: associates (72px); sm: compact lists */
  size?: keyof typeof SIZES;
};

/** "Kartikey" -> "K", "Saniya Singh" -> "SS" */
function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0][0]).toUpperCase();
}

/** Round photo, or initials on the accent gradient when there is no photo (or it fails to load). */
export default function TeamAvatar({ name, image, size = 'md' }: TeamAvatarProps) {
  const px = SIZES[size];
  const [failed, setFailed] = useState(false);
  const box = { width: px, height: px };

  if (!image || failed) {
    return (
      <div
        role="img"
        aria-label={`Initials of ${name} (no photo yet)`}
        style={box}
        className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent-start)] to-[var(--accent-end)] ${TEXT[size]} font-bold text-[var(--background)]`}
      >
        <span aria-hidden="true">{initials(name)}</span>
      </div>
    );
  }

  return (
    <div style={box} className="shrink-0 overflow-hidden rounded-full border border-[var(--border)]">
      {/* The photos are square and already cropped around the face, so object-cover never distorts them */}
      <Image
        src={image}
        alt={`Photo of ${name}`}
        width={px}
        height={px}
        sizes={`${px}px`}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
