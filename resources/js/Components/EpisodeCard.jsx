import ArtSlot from '@/Components/ArtSlot';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import { Link } from '@inertiajs/react';

export default function EpisodeCard({ episode }) {
  const href = route('episodes.show', episode.slug);

  return (
    <StorybookCard hover className="flex h-full flex-col bg-linen p-4">
      <Link href={href} className="block overflow-hidden rounded-2xl border-2 border-ink">
        {episode.thumbnailUrl ? (
          <img
            src={episode.thumbnailUrl}
            alt=""
            width={480}
            height={270}
            loading="lazy"
            className="aspect-video w-full object-cover"
          />
        ) : (
          <ArtSlot name={`episode-${episode.slug}`} className="aspect-video w-full" />
        )}
      </Link>

      <div className="mt-3 flex flex-wrap gap-2">
        {episode.bibleReference ? (
          <StorybookBadge tone="sky">{episode.bibleReference}</StorybookBadge>
        ) : null}
        {episode.ageRange ? <StorybookBadge tone="meadow">{episode.ageRange}</StorybookBadge> : null}
      </div>

      <h2 className="mt-3 font-display text-lg font-bold text-ink">
        <Link href={href} className="hover:underline">
          {episode.title}
        </Link>
      </h2>

      {episode.summary ? <p className="mt-2 line-clamp-3 text-sm font-semibold text-ink/85">{episode.summary}</p> : null}

      <div className="mt-4 flex-grow" />

      <StorybookButton href={href} variant="sky" className="mt-4 w-full text-sm">
        Watch
      </StorybookButton>
    </StorybookCard>
  );
}