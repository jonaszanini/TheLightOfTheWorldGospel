import ArtSlot from '@/Components/ArtSlot';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import { Link } from '@inertiajs/react';

export default function ShortCard({ short }) {
  const href = route('episodes.show', short.slug);

  return (
    <StorybookCard className="flex h-full flex-col overflow-hidden bg-cream p-0">
      <Link
        href={href}
        className="group block border-b-2 border-ink/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky"
        aria-label={`Watch short: ${short.title}`}
      >
        <div className="relative mx-auto w-full max-h-[22rem] overflow-hidden bg-linen sm:max-h-[20rem]">
          {short.thumbnailUrl ? (
            <img
              src={short.thumbnailUrl}
              alt={short.title}
              width={360}
              height={640}
              loading="lazy"
              className="aspect-[9/16] h-full max-h-[22rem] w-full object-cover transition-transform duration-200 group-hover:scale-[1.02] sm:max-h-[20rem]"
            />
          ) : (
            <ArtSlot
              name={`short-${short.slug}`}
              className="aspect-[9/16] h-full max-h-[22rem] w-full rounded-none border-0 shadow-none sm:max-h-[20rem]"
            />
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-base font-bold leading-snug text-ink">
          <Link href={href} className="hover:underline">
            {short.title}
          </Link>
        </h3>
        {short.bibleReference ? (
          <p className="mt-1 text-xs font-semibold text-ink/75">{short.bibleReference}</p>
        ) : null}
        <div className="mt-auto pt-4">
          <StorybookButton href={href} variant="sky" className="w-full text-sm">
            Watch short
          </StorybookButton>
        </div>
      </div>
    </StorybookCard>
  );
}