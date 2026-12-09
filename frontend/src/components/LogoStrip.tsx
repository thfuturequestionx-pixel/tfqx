import Image from 'next/image';
import type { Logo } from '@/lib/logos';

/** A row of logos in a glass block. Hidden by the caller when the list is empty. */
export default function LogoStrip({
  id,
  title,
  logos,
  className = '',
}: {
  id: string;
  title: string;
  logos: Logo[];
  className?: string;
}) {
  return (
    <div className={`reveal glass rounded-3xl border border-[var(--border)] p-6 sm:p-8 ${className}`}>
      <h2 id={id} className="eyebrow">
        {title}
      </h2>
      <ul className="mt-6 flex flex-wrap items-center gap-x-10 gap-y-6">
        {logos.map((logo) => {
          const img = (
            <Image
              src={logo.src}
              alt={logo.name}
              width={logo.width}
              height={logo.height}
              className="h-8 w-auto opacity-80 grayscale transition hover:opacity-100 hover:grayscale-0 sm:h-10"
            />
          );
          return (
            <li key={logo.name}>
              {logo.href ? (
                <a href={logo.href} target="_blank" rel="noopener noreferrer" aria-label={`${logo.name} (opens in a new tab)`}>
                  {img}
                </a>
              ) : (
                img
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
