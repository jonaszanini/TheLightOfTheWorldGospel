import DraftPreviewBanner from '@/Components/DraftPreviewBanner';
import NirvCopyrightNotice from '@/Components/NirvCopyrightNotice';
import SectionHeading from '@/Components/SectionHeading';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import YouTubeFacade from '@/Components/YouTubeFacade';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, Link } from '@inertiajs/react';

export default function EpisodesShow({ episode, draftPreview = false }) {
  const quotesScripture = Boolean(episode.bibleReference || episode.verseText);
  const questions = Array.isArray(episode.parentQuestions) ? episode.parentQuestions : [];

  return (
    <SiteLayout>
      <Head title={episode.title}>
        {draftPreview ? <meta name="robots" content="noindex, nofollow" /> : null}
      </Head>

      <div className="mx-auto max-w-4xl space-y-8">
        {draftPreview ? <DraftPreviewBanner /> : null}
        <SectionHeading eyebrow="Watch calmly" title={episode.title} />

        <div className="flex flex-wrap gap-2">
          {episode.bibleReference ? (
            <StorybookBadge tone="sky">{episode.bibleReference}</StorybookBadge>
          ) : null}
          {episode.ageRange ? <StorybookBadge tone="meadow">{episode.ageRange}</StorybookBadge> : null}
        </div>

        <YouTubeFacade
          youtubeId={episode.youtubeId}
          title={episode.title}
          thumbnailUrl={episode.thumbnailUrl}
        />

        {episode.summary ? <p className="text-lg font-semibold leading-relaxed text-ink/90">{episode.summary}</p> : null}

        {episode.verseText ? (
          <blockquote className="storybook-card bg-linen p-5 text-lg font-semibold italic text-ink">
            {episode.verseText}
          </blockquote>
        ) : null}

        {quotesScripture ? <NirvCopyrightNotice /> : null}

        {questions.length > 0 ? (
          <StorybookCard className="bg-white p-6">
            <h2 className="font-display text-xl font-bold text-ink">Talk it over together</h2>
            <p className="mt-2 text-sm font-semibold text-ink/80">
              Pause the video and try these parent-led questions.
            </p>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-base font-semibold text-ink/90">
              {questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ol>
          </StorybookCard>
        ) : null}

        {episode.story?.seriesSlug && episode.story?.slug ? (
          <StorybookButton
            href={route('stories.show', { book: episode.story.seriesSlug, slug: episode.story.slug })}
            variant="gold"
          >
            Read the written story
          </StorybookButton>
        ) : (
          episode.series?.slug ? (
            <Link
              href={route('stories.index', { book: episode.series.slug })}
              className="font-display font-semibold text-sky underline-offset-2 hover:underline"
            >
              More stories from {episode.series.title}
            </Link>
          ) : null
        )}
      </div>
    </SiteLayout>
  );
}