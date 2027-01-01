import DraftPreviewBanner from '@/Components/DraftPreviewBanner';
import NirvCopyrightNotice from '@/Components/NirvCopyrightNotice';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Play } from 'lucide-react';

export default function StoriesShow({ series, story, draftPreview = false }) {
  const { t } = useI18n();

  return (
    <SiteLayout>
      <Head title={story.title}>
        {draftPreview ? <meta name="robots" content="noindex, nofollow" /> : null}
      </Head>

      <div className="mx-auto max-w-3xl space-y-6">
        {draftPreview ? <DraftPreviewBanner /> : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/stories/${series.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-dusk hover:text-amberdeep"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('web.stories.back_to_series', { series: series.title })}</span>
          </Link>

          {story.episodeSlug ? (
            <StorybookButton href={`/episodes/${story.episodeSlug}`} variant="amber" className="gap-1.5 px-4 py-2 text-xs sm:text-sm">
              <Play className="h-4 w-4 fill-bark" aria-hidden="true" />
              {t('web.stories.watch_episode')}
            </StorybookButton>
          ) : null}
        </div>

        <StorybookCard as="article" className="bg-white p-6 sm:p-10">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <StorybookBadge tone="olive">{t('web.stories.read_along_story_badge')}</StorybookBadge>
            {story.bibleReference ? (
              <StorybookBadge tone="amber">
                {t('web.stories.scripture_ref_with_version', { ref: story.bibleReference })}
              </StorybookBadge>
            ) : null}
          </div>

          <h1 className="font-story text-3xl font-bold leading-tight text-bark sm:text-4xl">
            {story.title}
          </h1>

          {story.verseText ? (
            <blockquote className="mt-6 rounded-2xl border border-[#E3D7C3] bg-amberglow/60 p-5 font-story text-lg font-bold italic leading-relaxed text-bark">
              {story.verseText}
            </blockquote>
          ) : null}

          <div className="mt-8 whitespace-pre-line font-story text-lg leading-loose text-bark sm:text-xl">
            {story.body}
          </div>

          {story.verseText || story.bibleReference ? (
            <div className="mt-10 rounded-2xl border border-sanddark bg-limestone/60 p-4">
              <NirvCopyrightNotice />
            </div>
          ) : null}
        </StorybookCard>
      </div>
    </SiteLayout>
  );
}
