import ArtSlot from '@/Components/ArtSlot';
import StorybookButton from '@/Components/StorybookButton';
import { PlayCircle } from 'lucide-react';
import { useState } from 'react';

export default function YouTubeFacade({ youtubeId, title, thumbnailUrl }) {
  const [playing, setPlaying] = useState(false);

  if (!youtubeId) {
    return <ArtSlot name="episode-video" className="aspect-video w-full" />;
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`;

  if (playing) {
    return (
      <div className="aspect-video overflow-hidden rounded-2xl border-[3px] border-ink shadow-storybook">
        <iframe
          title={title}
          src={embedUrl}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div
      className="relative aspect-video overflow-hidden rounded-2xl border-[3px] border-ink bg-starry shadow-storybook"
      role="group"
      aria-label={`Video: ${title}`}
    >
      {thumbnailUrl ? (
        <img
          src={thumbnailUrl}
          alt=""
          width={480}
          height={360}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        <ArtSlot name="episode-video" className="absolute inset-0 h-full w-full" />
      )}
      <div className="absolute inset-0 flex items-center justify-center bg-ink/35">
        <StorybookButton
          type="button"
          variant="coral"
          className="gap-2 px-6 py-3 text-lg"
          onClick={() => setPlaying(true)}
        >
          <PlayCircle className="h-6 w-6" aria-hidden="true" />
          Play story
        </StorybookButton>
      </div>
    </div>
  );
}