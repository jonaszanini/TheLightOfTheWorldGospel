import DraftPreviewBanner from '@/Components/DraftPreviewBanner';
import NirvCopyrightNotice from '@/Components/NirvCopyrightNotice';
import SectionHeading from '@/Components/SectionHeading';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import YouTubeFacade from '@/Components/YouTubeFacade';
import SiteLayout from '@/Layouts/SiteLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { useState } from 'react';

export default function EpisodesShow({ episode, draftPreview = false }) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState('watch');
  const quotesScripture = Boolean(episode.bibleReference || episode.verseText);
  const questions = Array.isArray(episode.parentQuestions) ? episode.parentQuestions : [];

  return (
    <SiteLayout>
      <Head title={episode.title}>
        {draftPreview ? <meta name="robots" content="noindex, nofollow" /> : null}
      </Head>

      <div className="mx-auto max-w-4xl space-y-7">
        {draftPreview ? <DraftPreviewBanner /> : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={route('episodes.index')}
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-dusk hover:text-amberdeep"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('web.episodes.show_back')}</span>
          </Link>
          <div className="flex flex-wrap gap-2">
            {episode.bibleReference ? (
              <StorybookBadge tone="amber">{episode.bibleReference}</StorybookBadge>
            ) : null}
            {episode.ageRange ? (
              <StorybookBadge tone="olive">{episode.ageRange}</StorybookBadge>
            ) : null}
          </div>
        </div>

        <SectionHeading eyebrow={t('web.episodes.show_eyebrow')} title={episode.title} />

        {/* Mode toggle tabs matching index.html theater modal */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3D7C3] bg-limestone p-3">
          <div className="inline-flex rounded-xl border border-[#E3D7C3] bg-parchment p-1">
            <button
              type="button"
              onClick={() => setActiveTab('watch')}
              className={`rounded-lg px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                activeTab === 'watch'
                  ? 'border border-bark bg-amberlamp text-bark'
                  : 'text-barksoft hover:text-bark'
              }`}
            >
              {t('web.episodes.tab_watch')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('read')}
              className={`rounded-lg px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                activeTab === 'read'
                  ? 'border border-bark bg-amberlamp text-bark'
                  : 'text-barksoft hover:text-bark'
              }`}
            >
              {t('web.episodes.tab_read')}
            </button>
          </div>
          <span className="px-2 text-xs font-extrabold text-olivedeep">
            {t('web.episodes.zero_ads_calm_stop')}
          </span>
        </div>

        {activeTab === 'watch' ? (
          <YouTubeFacade
            youtubeId={episode.youtubeId}
            title={episode.title}
            thumbnailUrl={episode.thumbnailUrl}
            summary={episode.summary}
          />
        ) : (
          <StorybookCard className="bg-limestone/60 p-6 sm:p-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-sanddark pb-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-olivedeep">
                {t('web.episodes.read_along_label')}
              </span>
              {episode.bibleReference ? (
                <span className="text-xs font-extrabold text-bark">
                  {t('web.episodes.scripture_ref_with_version', { ref: episode.bibleReference })}
                </span>
              ) : null}
            </div>
            {episode.summary ? (
              <p className="font-story text-lg leading-relaxed text-bark">{episode.summary}</p>
            ) : (
              <p className="font-story text-lg leading-relaxed text-barksoft">
                {t('web.episodes.read_along_fallback')}
              </p>
            )}
            {episode.story?.seriesSlug && episode.story?.slug ? (
              <div className="mt-6">
                <StorybookButton
                  href={route('stories.show', { book: episode.story.seriesSlug, slug: episode.story.slug })}
                  variant="amber"
                  className="gap-2"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  {t('web.episodes.open_full_story')}
                </StorybookButton>
              </div>
            ) : null}
          </StorybookCard>
        )}

        {episode.summary && activeTab === 'watch' ? (
          <p className="text-base font-semibold leading-relaxed text-barksoft sm:text-lg">
            {episode.summary}
          </p>
        ) : null}

        {episode.verseText ? (
          <blockquote className="storybook-card rounded-3xl bg-amberglow/60 p-6 font-story text-lg font-bold italic text-bark">
            {episode.verseText}
          </blockquote>
        ) : null}

        {questions.length > 0 ? (
          <StorybookCard className="bg-white p-6 sm:p-7">
            <span className="inline-block rounded-full border border-bark/10 bg-amberglow px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-bark">
              {t('web.episodes.questions_badge')}
            </span>
            <h2 className="mt-2 font-story text-2xl font-bold text-bark">{t('web.episodes.questions_title')}</h2>
            <p className="mt-1 text-sm font-semibold text-barksoft">
              {t('web.episodes.questions_desc')}
            </p>
            <ol className="mt-5 space-y-3">
              {questions.map((question, idx) => (
                <li
                  key={question}
                  className="flex items-start gap-3 rounded-2xl border border-[#E3D7C3]/20 bg-parchment p-4 text-base font-bold text-bark"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#E3D7C3] bg-amberlamp text-xs font-extrabold text-bark">
                    {idx + 1}
                  </span>
                  <span>{question}</span>
                </li>
              ))}
            </ol>
          </StorybookCard>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          {episode.story?.seriesSlug && episode.story?.slug ? (
            <StorybookButton
              href={route('stories.show', { book: episode.story.seriesSlug, slug: episode.story.slug })}
              variant="amber"
              className="gap-2"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {t('web.episodes.read_written_story')}
            </StorybookButton>
          ) : episode.series?.slug ? (
            <StorybookButton
              href={route('stories.index', { book: episode.series.slug })}
              variant="limestone"
            >
              {t('web.episodes.more_stories_from', { series: episode.series.title })}
            </StorybookButton>
          ) : null}

          <StorybookButton href={route('printables.index')} variant="olive">
            {t('web.episodes.matching_printables')}
          </StorybookButton>
        </div>

        {quotesScripture ? (
          <div className="rounded-2xl border border-sanddark bg-limestone/60 p-4">
            <NirvCopyrightNotice />
          </div>
        ) : null}
      </div>
    </SiteLayout>
  );
}
