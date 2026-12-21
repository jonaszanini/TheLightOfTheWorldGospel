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
import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';

export default function EpisodesIndex({ episodes = [], shorts = [] }) {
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
        'What part of this Bible story reminded you most of God’s love?',
      readAlong,
      episodeUrl: route('episodes.show', ep.slug),
      storyUrl: ep.storyUrl || null,
    });
    setModalTab(tab);
  };

  return (
    <SiteLayout fullBleed>
      <Head title="Episodes" />

      <section className="border-b-2 border-bark bg-parchment py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Calm Episode Theater • Watch"
              title="Bible story episodes"
              description="Long-form calm NIrV animations and meditations for families and Sunday School classrooms. Quick #Shorts appear below."
            />
            <div className="rounded-xl border-2 border-bark bg-limestone px-3.5 py-2 text-xs font-extrabold text-bark">
              🛡️ Zero Ads • Privacy-Enhanced Playback
            </div>
          </div>

          {enrichedEpisodes.length > 0 ? (
            <div className="mb-9 flex flex-wrap items-center gap-2.5" role="tablist" aria-label="Filter Bible Stories">
              {EPISODE_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.key;
                return (
                  <button
                    key={filter.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(filter.key)}
                    className={`storybook-btn rounded-full px-4 py-2 text-sm font-extrabold text-bark ${
                      isActive ? 'bg-amberlamp' : 'bg-parchment hover:bg-limestone'
                    }`}
                  >
                    {filter.key === 'all' ? `${filter.label} (${enrichedEpisodes.length})` : filter.label}
                  </button>
                );
              })}
              {shorts.length > 0 ? (
                <a
                  href="#quick-moments"
                  className="storybook-btn rounded-full bg-limestone px-4 py-2 text-sm font-extrabold text-bark hover:bg-amberglow"
                >
                  ⚡ Quick Moments (#Shorts)
                </a>
              ) : null}
            </div>
          ) : null}

          {enrichedEpisodes.length === 0 ? (
            <StorybookCard className="bg-limestone p-8 text-center">
              <p className="font-story text-xl font-bold text-bark">New calm episodes are arriving soon</p>
              <p className="mt-2 text-sm font-semibold text-barksoft">
                Published episodes will appear here automatically. Check back shortly or explore our interactive Luke 1 quiz below!
              </p>
            </StorybookCard>
          ) : filteredEpisodes.length === 0 ? (
            <StorybookCard className="bg-limestone p-8 text-center">
              <p className="font-story text-lg font-bold text-bark">No stories match this filter yet.</p>
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className="storybook-btn mt-4 rounded-xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark"
              >
                Show All Stories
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
            <section id="quick-moments" className="mt-16 border-t-2 border-sanddark pt-12">
              <div className="mb-6">
                <h2 className="flex flex-wrap items-center gap-2 font-story text-2xl font-bold text-bark sm:text-3xl">
                  <span>✨ Quick Moments</span>
                  <span className="rounded-full border-2 border-bark bg-amberglow px-2.5 py-0.5 font-sans text-xs font-extrabold">
                    {shorts.length} Calm #Shorts
                  </span>
                </h2>
                <p className="mt-1 text-sm font-semibold text-barksoft">
                  Short, gentle Bible moments from our channel. Full calm episodes stay at the top of the page.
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
            destinationTitle: `Download Coloring Sheet — ${ep.title}`,
            description: 'Verify you are a grown-up to download the printable PDF coloring page for this episode.',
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
