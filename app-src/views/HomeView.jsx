import {
  Award,
  BookOpen,
  Compass,
  Gamepad2,
  Gift,
  Headphones,
  Palette,
  Play,
  Sparkles,
  Tv,
} from 'lucide-react';
import { entitlements, ENTITLEMENT_CONFIG } from '@shared/entitlements.js';
import { resolveAssetUrl } from '@shared/platform-bridge.js';
import {
  GAMES_CATALOG,
  getLocalizedGame,
  STICKER_CATALOG,
} from '../data/offlineCatalog.js';
import { readGameProgressSummary } from '../lib/stickerBook.js';
import { useAppI18n } from '../lib/i18n.jsx';

export default function HomeView({
  stickerBook,
  onNavigate,
  onOpenActivitiesTab,
  onLaunchGame,
}) {
  const { t } = useAppI18n();
  const launchFreeActive = entitlements.isLaunchFreeActive();
  const launchMonths = ENTITLEMENT_CONFIG.LAUNCH_FREE_MONTHS || 4;
  const unlockedCount = STICKER_CATALOG.filter((item) =>
    stickerBook.unlocked.includes(item.id),
  ).length;

  return (
    <div className="space-y-8">
      {/* Warm Storybook Hero */}
      <section className="storybook-card relative overflow-hidden rounded-3xl bg-limestone/90 p-6 sm:p-9">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              {launchFreeActive ? (
                <span
                  data-testid="launch-free-badge"
                  className="storybook-badge gap-1.5 bg-amberlamp px-3.5 py-1 text-xs text-bark"
                >
                  <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('app.home.launch_free_badge', { months: launchMonths })}
                </span>
              ) : null}
              <span className="storybook-badge gap-1.5 bg-olivelight px-3 py-1 text-xs text-bark">
                <span className="h-2 w-2 rounded-full bg-olive" aria-hidden="true" />
                {t('app.home.safe_mode_badge')}
              </span>
            </div>

            <h1 className="font-story text-3xl font-bold leading-tight text-bark sm:text-4xl lg:text-5xl">
              {t('app.home.hero_title')}
            </h1>
            <p className="text-sm font-semibold leading-relaxed text-barksoft sm:text-base lg:text-lg">
              {t('app.home.hero_body_before')}
              <strong>{t('app.home.hero_body_brand')}</strong>
              {t('app.home.hero_body_after')}
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('games')}
                className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-amberlamp px-5 py-3 text-sm font-extrabold text-bark hover:bg-amberdeep sm:text-base"
              >
                <Gamepad2 className="h-5 w-5" aria-hidden="true" />
                {t('app.home.cta_play_games')}
              </button>
              <button
                type="button"
                onClick={() => onOpenActivitiesTab('sticker-album')}
                className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-parchment px-5 py-3 text-sm font-extrabold text-bark hover:bg-amberglow sm:text-base"
              >
                <Award className="h-5 w-5 text-amberdeep" aria-hidden="true" />
                <span>{t('app.home.cta_sticker_album')}</span>
                <span className="rounded-full border border-[#E3D7C3] bg-amberglow px-2 py-0.5 text-xs">
                  {unlockedCount}/{STICKER_CATALOG.length}
                </span>
              </button>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-center">
            <div className="flex h-28 w-28 items-center justify-center rounded-3xl border border-[#E3D7C3] bg-parchment p-3 shadow-storybook sm:h-36 sm:w-36">
              <img
                src={resolveAssetUrl('./assets/brand/logo-badge.svg')}
                alt={t('app.home.logo_alt')}
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured 3 Bible Games */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-olive">
              {t('app.home.games_eyebrow')}
            </span>
            <h2 className="font-story text-2xl font-bold text-bark sm:text-3xl">
              {t('app.home.games_title')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="text-sm font-extrabold text-dusk underline underline-offset-4 hover:text-bark"
          >
            {t('app.home.games_view_all')}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {GAMES_CATALOG.map((rawGame) => {
            const game = getLocalizedGame(rawGame, t);
            const progress = readGameProgressSummary(game);
            return (
              <article
                key={game.slug}
                className="storybook-card flex flex-col overflow-hidden rounded-3xl bg-white"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#E3D7C3] bg-limestone">
                  <img
                    src={resolveAssetUrl(game.coverPath)}
                    alt={t('app.home.cover_alt', { title: game.title })}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <span className="storybook-badge absolute left-3 top-3 bg-parchment/95 px-2.5 py-0.5 text-[11px] text-bark">
                    {game.scripture}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div className="space-y-1.5">
                    <h3 className="font-story text-xl font-bold text-bark">{game.title}</h3>
                    <p className="line-clamp-2 text-xs font-semibold leading-relaxed text-barksoft sm:text-sm">
                      {game.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-xs font-extrabold text-olive">
                      {t('app.home.stages_count', {
                        completed: progress.completed,
                        total: progress.total,
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={() => onLaunchGame(game)}
                      className="storybook-btn inline-flex items-center gap-1.5 rounded-xl bg-amberlamp px-4 py-2 text-xs font-extrabold text-bark hover:bg-amberdeep"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      {t('app.home.play_now')}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Explore the Platform Quick-Launch Grid */}
      <section className="space-y-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-dusk">
            {t('app.home.explore_eyebrow')}
          </span>
          <h2 className="font-story text-2xl font-bold text-bark sm:text-3xl">
            {t('app.home.explore_title')}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onOpenActivitiesTab('hidden-objects')}
            className="storybook-card flex flex-col items-start gap-2.5 rounded-3xl bg-olivelight/85 p-5 text-left hover:-translate-y-0.5"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E3D7C3] bg-parchment text-olive">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="font-story text-lg font-bold text-bark">
              {t('app.home.explore_activities_title')}
            </h3>
            <p className="text-xs font-semibold leading-relaxed text-barksoft">
              {t('app.home.explore_activities_desc')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('videos')}
            className="storybook-card flex flex-col items-start gap-2.5 rounded-3xl bg-dusklight/90 p-5 text-left hover:-translate-y-0.5"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E3D7C3] bg-parchment text-dusk">
              <Tv className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="font-story text-lg font-bold text-bark">
              {t('app.home.explore_videos_title')}
            </h3>
            <p className="text-xs font-semibold leading-relaxed text-barksoft">
              {t('app.home.explore_videos_desc')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenActivitiesTab('stories-audio')}
            className="storybook-card flex flex-col items-start gap-2.5 rounded-3xl bg-amberglow/90 p-5 text-left hover:-translate-y-0.5"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E3D7C3] bg-parchment text-amberdeep">
              <Headphones className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="font-story text-lg font-bold text-bark">
              {t('app.home.explore_audio_title')}
            </h3>
            <p className="text-xs font-semibold leading-relaxed text-barksoft">
              {t('app.home.explore_audio_desc')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenActivitiesTab('books-printables')}
            className="storybook-card flex flex-col items-start gap-2.5 rounded-3xl bg-limestone p-5 text-left hover:-translate-y-0.5"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E3D7C3] bg-parchment text-bark">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="font-story text-lg font-bold text-bark">
              {t('app.home.explore_books_title')}
            </h3>
            <p className="text-xs font-semibold leading-relaxed text-barksoft">
              {t('app.home.explore_books_desc')}
            </p>
          </button>
        </div>
      </section>

      {/* Gentle Family Promise Banner */}
      <section className="hero-sky-bg rounded-3xl border border-[#E3D7C3] p-6 text-parchment shadow-storybook sm:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amberglow">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {t('app.home.promise_eyebrow')}
            </div>
            <h2 className="font-story text-2xl font-bold text-parchment">
              {t('app.home.promise_title')}
            </h2>
            <p className="max-w-2xl text-xs font-semibold leading-relaxed text-dusklight sm:text-sm">
              {t('app.home.promise_body')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenActivitiesTab('coloring-studio')}
            className="storybook-btn inline-flex shrink-0 items-center gap-2 rounded-2xl bg-amberlamp px-5 py-3 text-sm font-extrabold text-bark hover:bg-amberdeep"
          >
            <Palette className="h-4 w-4" aria-hidden="true" />
            {t('app.home.promise_cta')}
          </button>
        </div>
      </section>
    </div>
  );
}
