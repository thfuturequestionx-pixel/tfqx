import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import { APPLY_URL } from '@/lib/apply';

export const metadata: Metadata = {
  alternates: { canonical: '/join' },
  title: 'Join Us',
  description:
    'For students: why to join TFQX and how it works. Apply, get selected, join a team and work on a real project.',
};

// From docs/website-content.md, Join Us → Why join.
const WHY_JOIN = ['Real cases', 'Practical skills', 'Working with other students', 'Work for your portfolio'];

// From docs/website-content.md, Join Us → How it works.
const HOW_IT_WORKS = ['Apply', 'Selection', 'Placed in a team', 'Work on a project'];

const cardCls = 'rounded-2xl border border-[var(--border)] bg-[var(--panel)] p-6 backdrop-blur-sm';
const h2Cls = 'reveal text-2xl font-bold text-[var(--foreground)] sm:text-3xl';

export default function Join() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <PageHeader
        badge="Join Us · For students"
        title={
          <>
            Join <span className="text-gradient">TFQX</span>
          </>
        }
      />

      <div
        style={{ '--delay': '0.3s' } as React.CSSProperties}
        className="motion-in mt-8 flex flex-wrap items-center gap-4"
      >
        <a
          href={APPLY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-gradient-to-r from-[var(--accent-start)] to-[var(--accent-end)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
        >
          Apply to join<span className="sr-only"> (opens the application form in a new tab)</span> →
        </a>
        <Link
          href="/openings"
          className="rounded-full border border-[var(--border)] px-6 py-3 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent-start)]/40"
        >
          See current openings
        </Link>
      </div>

      <section aria-labelledby="why-join" className="mt-20">
        <h2 id="why-join" className={h2Cls}>
          Why join
        </h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_JOIN.map((item, i) => (
            <li
              key={item}
              style={{ '--d': `${(i % 4) * 8}%` } as React.CSSProperties}
              className={`reveal ${cardCls} text-lg font-semibold text-[var(--foreground)]`}
            >
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-it-works" className="mt-20">
        <h2 id="how-it-works" className={h2Cls}>
          How it works
        </h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((step, i) => (
            <li
              key={step}
              style={{ '--d': `${(i % 4) * 8}%` } as React.CSSProperties}
              className={`reveal ${cardCls}`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--accent-start)]/40 bg-[var(--accent-soft)] text-sm font-semibold text-[var(--accent-start)]">
                <span className="sr-only">Step </span>
                {i + 1}
              </span>
              <h3 className="mt-5 text-lg font-semibold text-[var(--foreground)]">{step}</h3>
            </li>
          ))}
        </ol>
        {/* TODO(content): how selection works, in a couple of lines (content document, item 29). Hidden until supplied. */}
      </section>

      {/* TODO(content): who can apply — years, colleges (content document, item 28). Hidden until supplied. */}
      {/* TODO(content): common questions from students (content document, item 30). Hidden until supplied. */}

      <div className="reveal mt-20 rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[var(--accent-soft)] to-transparent p-8 backdrop-blur-sm sm:p-10">
        <h2 className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">See what is open right now</h2>
        <Link
          href="/openings"
          className="mt-6 inline-flex rounded-full bg-[var(--foreground)] px-6 py-3 text-sm font-semibold text-[var(--background)] transition-opacity hover:opacity-90"
        >
          View openings
        </Link>
      </div>
    </section>
  );
}
