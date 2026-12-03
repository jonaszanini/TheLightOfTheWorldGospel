import EpisodeCard from '@/Components/EpisodeCard';
import SectionHeading from '@/Components/SectionHeading';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head } from '@inertiajs/react';

export default function EpisodesIndex({ episodes = [], shorts = [] }) {
  return (
    <SiteLayout>
      <Head title="Episodes" />

      <SectionHeading
        eyebrow="Watch"
        title="Bible story episodes"
        description="Long-form calm animations for families. Short clips from our channel are listed at the bottom."
      />

      {episodes.length === 0 ? (
        <StorybookCard className="mt-8 bg-linen p-6">
          <p className="text-lg font-semibold text-ink/85">
            Published episodes will appear here soon. You can still watch on our YouTube channel.
          </p>
        </StorybookCard>
      ) : (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {episodes.map((episode) => (
            <li key={episode.slug}>
              <EpisodeCard episode={episode} />
            </li>
          ))}
        </ul>
      )}

      {shorts.length > 0 ? (
        <section className="mt-14">
          <SectionHeading
            eyebrow="Short clips"
            title="Quick moments from our channel"
            description="These are short YouTube clips. Long calm episodes stay at the top of the page."
          />
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shorts.map((short) => (
              <li key={short.slug}>
                <StorybookCard className="flex h-full flex-col justify-between bg-white p-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-ink">{short.title}</h3>
                    {short.bibleReference ? (
                      <p className="mt-1 text-xs font-semibold text-ink/75">{short.bibleReference}</p>
                    ) : null}
                  </div>
                  <StorybookButton href={route('episodes.show', short.slug)} variant="sky" className="mt-4 w-full text-sm">
                    Watch short
                  </StorybookButton>
                </StorybookCard>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </SiteLayout>
  );
}