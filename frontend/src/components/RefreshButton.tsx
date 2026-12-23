'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

/** Re-renders the current page on the server (router.refresh), e.g. once a sleeping backend is awake. */
export default function RefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={pending}
      className="shrink-0 rounded-full border border-[var(--border)] glass-field px-4 py-2 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40 disabled:opacity-60"
    >
      {pending ? 'Refreshing…' : 'Refresh'}
    </button>
  );
}
