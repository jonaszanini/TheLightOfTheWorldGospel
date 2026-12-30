import { Award, CheckCircle2, Lock, Play, Sparkles, Star } from 'lucide-react';
import { entitlements } from '@shared/entitlements.js';
import { resolveAssetUrl } from '@shared/platform-bridge.js';
import { GAMES_CATALOG } from '../data/offlineCatalog.js';
import { readGameProgressSummary } from '../lib/stickerBook.js';

function getAccessBadge(accessInfo) {
  if (accessInfo.reason === 'launch_free') {
    return {
      label: 'Free During Launch',
      className: 'bg-amberglow text-bark',
    };
  }
  if (accessInfo.reason === 'free_tier') {
    return {
      label: 'Always Free',
      className: 'bg-olivelight text-bark',
    };
  }
  if (accessInfo.reason === 'entitled') {
    return {
      label: 'Unlocked',
      className: 'bg-olivelight text-bark',
    };
  }
  return {
    label: 'Family Plan',
    className: 'bg-dusklight text-bark',
  };
}

export default function GamesView({
  stickerBook,
  onLaunchGame,
  onOpenParents,
  onOpenStickerAlbum,
}) {
  return (
    <div className="space-y-7">
      <section className="storybook-card rounded-3xl bg-limestone/85 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <span className="storybook-badge bg-olivelight px-3 py-1 text-xs text-bark">
              Offline-Ready Bible Games • Ages 3–8
            </span>
            <h1 className="font-story text-3xl font-bold text-bark sm:text-4xl">
              Bible Adventures
            </h1>
            <p className="text-sm font-semibold leading-relaxed text-barksoft sm:text-base">
              Tap any storybook adventure below to launch full-screen with gentle narration, touch &amp; keyboard controls, and zero timers.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenStickerAlbum}
            className="storybook-btn inline-flex shrink-0 items-center gap-2 rounded-2xl bg-amberglow px-4 py-3 text-sm font-extrabold text-bark hover:bg-amberlamp"
          >
            <Award className="h-5 w-5" aria-hidden="true" />
            Sticker Album ({stickerBook.unlocked.length}/12)
          </button>
        </div>
      </section>

      <div className="space-y-6">
        {GAMES_CATALOG.map((game) => {
          const progress = readGameProgressSummary(game);
          const accessInfo = entitlements.getAccessInfo(game.featureKey);
          const badge = getAccessBadge(accessInfo);
          const earnedStickers = game.stickerIds.filter((id) =>
            stickerBook.unlocked.includes(id),
          ).length;

          return (
            <article
              key={game.slug}
              data-testid={`game-card-${game.slug}`}
              className="storybook-card overflow-hidden rounded-3xl bg-white"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Real Game Cover Artwork */}
                <div className="relative aspect-[16/10] w-full overflow-hidden border-b-2 border-bark bg-limestone lg:col-span-5 lg:aspect-auto lg:border-b-0 lg:border-r-2">
                  <img
                    src={resolveAssetUrl(game.coverPath)}
                    alt={`${game.title} cover art`}
                    className="h-full w-full object-cover"
                  />
                  <span className={`storybook-badge absolute left-3 top-3 px-3 py-1 text-xs ${badge.className}`}>
                    {badge.label}
                  </span>
                </div>

                {/* Game Details & Launch */}
                <div className="flex flex-col justify-between gap-5 p-5 sm:p-7 lg:col-span-7">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`storybook-badge px-2.5 py-0.5 text-xs text-bark ${game.accentBg}`}>
                        {game.scripture}
                      </span>
                      <span className="storybook-badge bg-parchment px-2.5 py-0.5 text-xs text-bark">
                        {game.badgeLabel}
                      </span>
                      <span className="text-xs font-extrabold text-barksoft">{game.ageRange}</span>
                    </div>

                    <h2 className="font-story text-2xl font-bold text-bark sm:text-3xl">
                      {game.title}
                    </h2>
                    <p className="text-sm font-semibold leading-relaxed text-barksoft sm:text-base">
                      {game.description}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {game.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1 rounded-xl border border-bark/20 bg-parchment px-2.5 py-1 text-xs font-bold text-bark"
                        >
                          <Sparkles className="h-3 w-3 text-amberdeep" aria-hidden="true" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Progress & Play CTA */}
                  <div className="flex flex-col gap-3 border-t-2 border-limestone pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold text-bark">
                      <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-bark bg-olivelight px-3 py-1.5">
                        <CheckCircle2 className="h-4 w-4 text-olive" aria-hidden="true" />
                        {progress.completed} / {progress.total} stages
                      </span>
                      {progress.stars > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-xl border-2 border-bark bg-amberglow px-3 py-1.5">
                          <Star className="h-3.5 w-3.5 fill-amberlamp text-bark" aria-hidden="true" />
                          {progress.stars} stars
                        </span>
                      ) : null}
                      <span className="inline-flex items-center gap-1 rounded-xl border-2 border-bark bg-parchment px-3 py-1.5">
                        <Award className="h-3.5 w-3.5 text-amberdeep" aria-hidden="true" />
                        {earnedStickers}/{game.stickerIds.length} stickers
                      </span>
                    </div>

                    {accessInfo.allowed ? (
                      <button
                        type="button"
                        data-testid={`launch-game-${game.slug}`}
                        onClick={() => onLaunchGame(game)}
                        className="storybook-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-amberlamp px-6 py-3 text-sm font-extrabold text-bark hover:bg-amberdeep"
                      >
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                        Play {game.shortTitle}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onOpenParents}
                        className="storybook-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-dusk px-5 py-3 text-sm font-extrabold text-parchment hover:bg-duskdeep"
                      >
                        <Lock className="h-4 w-4" aria-hidden="true" />
                        Ask a Grown-Up to Unlock
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
