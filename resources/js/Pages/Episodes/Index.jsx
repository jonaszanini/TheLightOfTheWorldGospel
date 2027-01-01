import CalmStoryModal from '@/Components/CalmStoryModal';
import EpisodeCard from '@/Components/EpisodeCard';
import ParentalGateModal from '@/Components/ParentalGateModal';
import SectionHeading from '@/Components/SectionHeading';
import ShortCard from '@/Components/ShortCard';
import StorybookCard from '@/Components/StorybookCard';
import WhoAmIQuiz from '@/Components/WhoAmIQuiz';
import SiteLayout from '@/Layouts/SiteLayout';
import {
  EPISODE_FILTERS,
  categorizeEpisode,
  findMatchingCatalogEntry,
  formatDurationLabel,
} from '@/data/storybookCatalog';
import { useI18n } from '@/hooks/useI18n';
import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';

export default function EpisodesIndex({ episodes = [], shorts = [] }) {
  const { t } = useI18n();
  const [activeFilter, setActiveFilter] = useState('all');
  const [modalEpisode, setModalEpisode] = useState(null);
  const [modalTab, setModalTab] = useState('watch');
  const [gateConfig, setGateConfig] = useState(null);

  const enrichedEpisodes = useMemo(
    () =>
      episodes.map((ep) => ({
        ...ep,
        duration: formatDurationLabel(ep.durationSeconds, ''),
      })),
    [episodes],
  );

  const filteredEpisodes = useMemo(() => {
    if (activeFilter === 'all') {
      return enrichedEpisodes;
    }

    return enrichedEpisodes.filter((ep) => categorizeEpisode(ep).includes(activeFilter));
  }, [activeFilter, enrichedEpisodes]);

  const openModalForEpisode = (ep, tab = 'watch') => {
    const match = findMatchingCatalogEntry(ep);
    const readAlong = [];
    if (ep.verseText) {
      readAlong.push(ep.verseText);
    }
    if (ep.summary) {
      readAlong.push(ep.summary);
    }
    if (Array.isArray(match?.readAlong) && readAlong.length < 2) {
      readAlong.push(...match.readAlong);
    }

    setModalEpisode({
      id: ep.slug,
      slug: ep.slug,
      title: ep.title,
      bibleReference: ep.bibleReference || match?.scripture || '',
      scripture: ep.bibleReference || match?.scripture || '',
      duration: formatDurationLabel(ep.durationSeconds, match?.duration || ''),
      summary: ep.summary || match?.summary || '',
      youtubeId: ep.youtubeId || match?.youtubeId || null,
      thumbnailUrl: ep.thumbnailUrl || null,
      sceneKey: match?.sceneKey,
      wonderQuestion:
        (Array.isArray(ep.parentQuestions) && ep.parentQuestions[0]) ||
        match?.wonderQuestion ||
        t('web.episodes.default_wonder_question'),
      readAlong,
      episodeUrl: route('episodes.show', ep.slug),
      storyUrl: ep.storyUrl || null,
    });
    setModalTab(tab);
  };

  return (
    <SiteLayout fullBleed>
      <Head title={t('web.episodes.head_title')} />

      <section className="border-b border-[#E3D7C3] bg-parchment py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <SectionHeading
              eyebrow={t('web.episodes.eyebrow')}
              title={t('web.episodes.title')}
              description={t('web.episodes.description')}
            />
            <div className="rounded-xl border border-[#E3D7C3] bg-limestone px-3.5 py-2 text-xs font-extrabold text-bark">
              {t('web.episodes.trust_pill')}
            </div>
          </div>

          {enrichedEpisodes.length > 0 ? (
            <div className="mb-9 flex flex-wrap items-center gap-2.5" role="tablist" aria-label={t('web.episodes.filter_aria')}>
              {EPISODE_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.key;
                const label = t(`web.episodes.filters.${filter.key}`);
                return (
                  <button
                    key={filter.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(filter.key)}
                    className={`storybook-btn inline-flex min-h-[40px] items-center rounded-full px-4 py-2 text-sm font-extrabold text-bark ${
                      isActive ? 'bg-amberlamp' : 'bg-parchment hover:bg-limestone'
                    }`}
                  >
                    {filter.key === 'all'
                      ? t('web.episodes.filters.all_count', { label, count: enrichedEpisodes.length })
                      : label}
                  </button>
                );
              })}
              {shorts.length > 0 ? (
                <a
                  href="#quick-moments"
                  className="storybook-btn inline-flex min-h-[40px] items-center rounded-full bg-limestone px-4 py-2 text-sm font-extrabold text-bark hover:bg-amberglow"
                >
                  {t('web.episodes.quick_moments_link')}
                </a>
              ) : null}
            </div>
          ) : null}

          {enrichedEpisodes.length === 0 ? (
            <StorybookCard className="bg-limestone p-8 text-center">
              <p className="font-story text-xl font-bold text-bark">{t('web.episodes.empty_title')}</p>
              <p className="mt-2 text-sm font-semibold text-barksoft">
                {t('web.episodes.empty_body')}
              </p>
            </StorybookCard>
          ) : filteredEpisodes.length === 0 ? (
            <StorybookCard className="bg-limestone p-8 text-center">
              <p className="font-story text-lg font-bold text-bark">{t('web.episodes.no_match')}</p>
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className="storybook-btn mt-4 rounded-xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark"
              >
                {t('web.episodes.show_all')}
              </button>
            </StorybookCard>
          ) : (
            <ul className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredEpisodes.map((episode) => (
                <li key={episode.slug}>
                  <EpisodeCard
                    episode={episode}
                    onWatch={(ep) => openModalForEpisode(ep, 'watch')}
                    onRead={(ep) => openModalForEpisode(ep, 'read')}
                  />
                </li>
              ))}
            </ul>
          )}

          {shorts.length > 0 ? (
            <section id="quick-moments" className="mt-16 scroll-mt-28 border-t border-[#E3D7C3] pt-12 sm:scroll-mt-32">
              <div className="mb-6">
                <h2 className="flex flex-wrap items-center gap-2 font-story text-2xl font-bold text-bark sm:text-3xl">
                  <span>{t('web.episodes.quick_moments_title')}</span>
                  <span className="rounded-full border border-[#E3D7C3] bg-amberglow px-2.5 py-0.5 font-sans text-xs font-extrabold">
                    {t('web.episodes.quick_moments_count', { count: shorts.length })}
                  </span>
                </h2>
                <p className="mt-1 text-sm font-semibold text-barksoft">
                  {t('web.episodes.quick_moments_desc')}
                </p>
              </div>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {shorts.map((short) => (
                  <li key={short.slug}>
                    <ShortCard short={short} onWatch={(sh) => openModalForEpisode(sh, 'watch')} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </section>

      <WhoAmIQuiz id="episodes-quiz" />

      <CalmStoryModal
        episode={modalEpisode}
        initialTab={modalTab}
        onClose={() => setModalEpisode(null)}
        onRequestPrintable={(ep) =>
          setGateConfig({
            destinationTitle: t('web.episodes.gate_coloring_title', { title: ep.title }),
            description: t('web.episodes.gate_coloring_desc'),
          })
        }
      />

      <ParentalGateModal
        isOpen={Boolean(gateConfig)}
        destinationTitle={gateConfig?.destinationTitle}
        description={gateConfig?.description}
        onClose={() => setGateConfig(null)}
      />
    </SiteLayout>
  );
}
