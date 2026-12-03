import LampLogo from '@/Components/LampLogo';
import { Link } from '@inertiajs/react';

export default function ShortCard({ short }) {
  const href = route('episodes.show', short.slug);

  return (
    <Link
      href={href}
      className="storybook-card group flex h-full flex-col overflow-hidden rounded-2xl border-2 border-ink bg-cream shadow-[0_3px_0_#2B1D14] transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky"
      aria-label={`Watch short: ${short.title}`}
    >
      <div className="relative aspect-[9/16] max-h-44 w-full overflow-hidden bg-gradient-to-br from-linen via-cream to-goldLight sm:max-h-48">
        {short.thumbnailUrl ? (
          <img
            src={short.thumbnailUrl}
            alt=""
            width={270}
            height={480}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full min-h-[7rem] items-center justify-center" aria-hidden="true">
            <span className="rounded-xl border-2 border-ink bg-starry p-2 shadow-[0_2px_0_#2B1D14]">
              <LampLogo className="h-8 w-8" decorative />
            </span>
          </div>
        )}
        <span className="absolute bottom-2 right-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-2 border-ink bg-sky px-3 text-xs font-bold text-ink shadow-[0_2px_0_#2B1D14]">
          Watch
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-0.5 p-2.5 pb-3">
        <h3 className="font-display text-sm font-bold leading-snug text-ink line-clamp-2">{short.title}</h3>
        {short.bibleReference ? (
          <p className="text-[0.7rem] font-semibold leading-snug text-ink/75 line-clamp-2">{short.bibleReference}</p>
        ) : null}
      </div>
    </Link>
  );
}