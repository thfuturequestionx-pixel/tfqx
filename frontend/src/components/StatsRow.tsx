import { STATS, STATS_NOTE } from '@/lib/stats';

/**
 * Figures under the home hero buttons (large number, small uppercase label), then a muted line
 * saying exactly what they cover. Hidden entirely — divider included — until lib/stats.ts has at
 * least two figures and a note. TODO(content): item 6 in the content document's needs list.
 */
export default function StatsRow() {
  if (STATS.length < 2 || !STATS_NOTE.trim()) return null;
  return (
    <div className="mt-10 w-full max-w-3xl border-t border-[var(--border)] pt-8">
      {/* Up to three figures share one row at every width (labels may wrap); four wrap evenly 2 + 2 on phones */}
      <dl className={`grid gap-x-4 gap-y-6 sm:gap-x-10 ${STATS.length <= 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'}`}>
        {STATS.map((s) => (
          <div key={s.label} className="flex min-w-0 flex-col-reverse">
            <dt className="mt-1 text-[11px] font-medium uppercase tracking-wide text-[var(--muted)] sm:text-xs">{s.label}</dt>
            <dd className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">{s.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-xs text-[var(--muted)]">{STATS_NOTE}</p>
    </div>
  );
}
