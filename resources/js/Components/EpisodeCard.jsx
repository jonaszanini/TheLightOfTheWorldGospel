import ArtSlot from '@/Components/ArtSlot';
import ExpandablePill from '@/Components/ExpandablePill';
import { useI18n } from '@/hooks/useI18n';
import { Link } from '@inertiajs/react';
import { BookOpen, Play } from 'lucide-react';

export default function EpisodeCard({ episode, onWatch, onRead }) {
  const { t } = useI18n();
  const href = route('episodes.show', episode.slug);
  const rawAge = typeof episode.ageRange === 'string' ? episode.ageRange.trim() : '';
  const ageLabel =
    !rawAge || /^ages?\s*3\s*(to|[-–—])\s*8$/i.test(rawAge)
      ? t('common.episode_card.ages_default')
      : rawAge;

  const handleThumbClick = (event) => {
    if (onWatch) {
      event.preventDefault();
      onWatch(episode);
    }
  };

  return (
    <article className="storybook-card group flex h-full flex-col justify-between rounded-3xl bg-white">
      <div>
        <Link
          href={href}
          onClick={handleThumbClick}
          className="relative block aspect-[16/9] w-full overflow-hidden rounded-t-[23px] border-b border-[#E3D7C3] bg-limestone focus:outline-none focus-visible:ring-2 focus-visible:ring-amberlamp"
          aria-label={t('common.episode_card.play_aria', { title: episode.title })}
        >
          {episode.thumbnailUrl ? (
            <img
              src={episode.thumbnailUrl}
              alt=""
              width={480}
              height={270}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <ArtSlot name={`episode-${episode.slug}`} className="h-full w-full rounded-none border-0" />
          )}
          <span className="absolute left-3 top-3 rounded-full border border-bark/10/10 bg-parchment/95 px-2.5 py-1 text-[11px] font-extrabold text-bark">
            {ageLabel}
          </span>
          {episode.duration ? (
            <span className="absolute right-3 top-3 rounded-full bg-bark/85 px-2.5 py-1 text-[11px] font-extrabold text-amberglow">
              {episode.duration}
            </span>
          ) : null}
          <span className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#C98A2E] bg-amberlamp shadow-[0_3px_0_#B87B22] transition group-hover:bg-amberdeep">
            <Play className="ml-0.5 h-5 w-5 fill-bark text-bark" aria-hidden="true" />
          </span>
        </Link>

        <div className="space-y-2.5 p-5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {episode.bibleReference ? (
              <ExpandablePill className="border border-bark/10 bg-amberglow px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-bark">
                {episode.bibleReference}
              </ExpandablePill>
            ) : null}
            {episode.seriesTitle ? (
              <span className="shrink-0 text-[11px] font-extrabold text-olivedeep">• {episode.seriesTitle}</span>
            ) : null}
          </div>
          <h3 className="font-story text-xl font-bold leading-snug text-bark">
            <Link href={href} className="hover:text-dusk">
              {episode.title}
            </Link>
          </h3>
          {episode.summary ? (
            <p className="line-clamp-3 text-sm font-semibold leading-relaxed text-barksoft">
              {episode.summary}
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center gap-2.5 px-5 pb-5 pt-2">
        {onWatch ? (
          <button
            type="button"
            onClick={() => onWatch(episode)}
            className="storybook-btn inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-amberlamp px-3 py-2.5 text-center text-xs font-extrabold text-bark hover:bg-amberdeep sm:text-sm"
          >
            <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
            <span>{t('common.episode_card.watch_calm_story')}</span>
          </button>
        ) : (
          <Link
            href={href}
            className="storybook-btn inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-amberlamp px-3 py-2.5 text-center text-xs font-extrabold text-bark hover:bg-amberdeep sm:text-sm"
          >
            <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
            <span>{t('common.episode_card.watch_calm_story')}</span>
          </Link>
        )}
        {onRead ? (
          <button
            type="button"
            onClick={() => onRead(episode)}
            className="storybook-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-limestone px-3 py-2.5 text-xs font-extrabold text-bark hover:bg-amberglow sm:text-sm"
            title={t('common.episode_card.read_title')}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{t('common.episode_card.read')}</span>
          </button>
        ) : (
          <Link
            href={href}
            className="storybook-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-limestone px-3 py-2.5 text-xs font-extrabold text-bark hover:bg-amberglow sm:text-sm"
            title={t('common.episode_card.details_title')}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{t('common.episode_card.details')}</span>
          </Link>
        )}
      </div>
    </article>
  );
}
