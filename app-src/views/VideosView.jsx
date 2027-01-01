import { useMemo, useState } from 'react';
import { BookOpen, PlayCircle, Sparkles, X } from 'lucide-react';
import {
  categorizeEpisode,
  getLocalizedEpisode,
  getLocalizedEpisodeFilters,
} from '../data/offlineCatalog.js';
import { useAppI18n } from '../lib/i18n.jsx';
import YouTubeEmbed from '../components/YouTubeEmbed.jsx';

export default function VideosView({ episodes }) {
  const { locale, messages, t } = useAppI18n();
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(() => episodes[0]?.id || null);
  const [readAlongId, setReadAlongId] = useState(null);

  const filters = useMemo(() => getLocalizedEpisodeFilters(t), [t]);

  const localizedEpisodes = useMemo(
    () => episodes.map((ep) => getLocalizedEpisode(ep, t, messages, locale)),
    [episodes, t, messages, locale],
  );

  const filteredEpisodes = useMemo(() => {
    if (activeFilter === 'all') {
      return localizedEpisodes;
    }
    return localizedEpisodes.filter((ep) => categorizeEpisode(ep).includes(activeFilter));
  }, [localizedEpisodes, activeFilter]);

  const activeEpisode = useMemo(() => {
    return (
      localizedEpisodes.find((ep) => ep.id === selectedId) ||
      filteredEpisodes[0] ||
      localizedEpisodes[0] ||
      null
    );
  }, [localizedEpisodes, filteredEpisodes, selectedId]);

  const readAlongEpisode = useMemo(
    () => localizedEpisodes.find((ep) => ep.id === readAlongId) || null,
    [localizedEpisodes, readAlongId],
  );

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="storybook-card rounded-3xl bg-limestone/85 p-6 sm:p-8">
        <div className="space-y-2">
          <span className="storybook-badge bg-dusklight px-3 py-1 text-xs text-bark">
            {t('app.videos.badge')}
          </span>
          <h1 className="font-story text-3xl font-bold text-bark sm:text-4xl">
            {t('app.videos.title')}
          </h1>
          <p className="max-w-2xl text-sm font-semibold leading-relaxed text-barksoft sm:text-base">
            {t('app.videos.subtitle')}
          </p>
        </div>
      </section>

      {/* Featured Theater Player */}
      {activeEpisode ? (
        <YouTubeEmbed
          episode={activeEpisode}
          onOpenReadAlong={(ep) => setReadAlongId(ep.id)}
        />
      ) : null}

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('app.videos.filters_aria')}>
        {filters.map((filter) => {
          const isSelected = activeFilter === filter.key;
          return (
            <button
              key={filter.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveFilter(filter.key)}
              className={`storybook-btn rounded-full px-4 py-2 text-xs font-extrabold sm:text-sm ${
                isSelected ? 'bg-amberlamp text-bark' : 'bg-parchment text-bark hover:bg-limestone'
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {/* Episode Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredEpisodes.map((ep) => {
          const isCurrent = activeEpisode?.id === ep.id;
          return (
            <article
              key={ep.id}
              className={`storybook-card flex flex-col justify-between gap-4 rounded-3xl p-5 ${
                isCurrent ? 'bg-amberglow/60' : 'bg-white'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="storybook-badge bg-limestone px-2.5 py-0.5 text-[11px] text-bark">
                    {ep.tagLabel || ep.scripture}
                  </span>
                  {ep.duration ? (
                    <span className="text-xs font-extrabold text-barksoft">{ep.duration}</span>
                  ) : null}
                </div>
                <h3 className="font-story text-lg font-bold leading-snug text-bark">
                  {ep.title}
                </h3>
                <p className="text-xs font-bold text-olive">{ep.scripture}</p>
                {ep.summary ? (
                  <p className="line-clamp-3 text-xs font-semibold leading-relaxed text-barksoft">
                    {ep.summary}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(ep.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`storybook-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                    isCurrent ? 'bg-dusk text-parchment' : 'bg-amberlamp text-bark hover:bg-amberdeep'
                  }`}
                >
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  {isCurrent ? t('app.videos.now_playing') : t('app.videos.watch_episode')}
                </button>
                <button
                  type="button"
                  onClick={() => setReadAlongId(ep.id)}
                  className="storybook-btn inline-flex items-center justify-center gap-1 rounded-xl bg-parchment px-3 py-2 text-xs font-extrabold text-bark hover:bg-olivelight"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('app.videos.read_btn')}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Offline Read-Along Modal */}
      {readAlongEpisode ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-bark/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="readAlongHeading"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setReadAlongId(null);
            }
          }}
        >
          <div className="storybook-card my-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-parchment">
            <div className="flex items-center justify-between border-b border-[#E3D7C3] bg-dusk px-5 py-4 text-parchment">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-amberglow">
                  {t('app.videos.read_along_eyebrow', { scripture: readAlongEpisode.scripture })}
                </p>
                <h3 id="readAlongHeading" className="font-story text-lg font-bold text-parchment">
                  {readAlongEpisode.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReadAlongId(null)}
                aria-label={t('app.videos.read_along_close_aria')}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-parchment/30 text-parchment hover:text-amberglow"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[70dvh] space-y-4 overflow-y-auto p-6 calm-scroll">
              {(readAlongEpisode.readAlong?.length
                ? readAlongEpisode.readAlong
                : [readAlongEpisode.summary]
              ).map((paragraph, idx) => (
                <p key={idx} className="text-base font-semibold leading-relaxed text-bark">
                  {paragraph}
                </p>
              ))}

              {readAlongEpisode.wonderQuestion ? (
                <div className="rounded-2xl border border-[#E3D7C3] bg-amberglow/80 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amberdeep">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    {t('app.videos.wonder_heading')}
                  </div>
                  <p className="mt-1 text-sm font-bold text-bark">
                    {readAlongEpisode.wonderQuestion}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
