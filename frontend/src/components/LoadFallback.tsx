import RefreshButton from '@/components/RefreshButton';

/**
 * Shown in place of a section's content when its data couldn't be loaded (the backend is slow or
 * waking up). A genuinely empty section stays hidden instead; this only appears for failures, so
 * the section never silently disappears.
 */
export default function LoadFallback({
  message = 'This section is taking a moment to load. Please refresh in a few seconds.',
  className = '',
}: {
  message?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={`glass flex flex-col items-start gap-4 rounded-2xl border border-[var(--border)] p-6 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <p className="text-sm text-[var(--muted)] sm:text-base">{message}</p>
      <RefreshButton />
    </div>
  );
}
