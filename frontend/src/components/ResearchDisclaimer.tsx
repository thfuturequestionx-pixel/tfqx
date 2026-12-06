import Link from 'next/link';

/** The short "not investment advice" line for Capital Forum pages (docs/website-content.md, Capital Forum). */
export default function ResearchDisclaimer({ className = '' }: { className?: string }) {
  return (
    <p className={`text-sm text-[var(--muted)] ${className}`}>
      Reports are educational research and not investment advice.{' '}
      <Link href="/disclaimer" className="font-medium text-[var(--accent-start)] hover:underline">
        Read the disclaimer
      </Link>
    </p>
  );
}
