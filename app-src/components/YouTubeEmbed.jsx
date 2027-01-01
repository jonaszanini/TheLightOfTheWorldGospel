import { useEffect, useRef, useState } from 'react';
import { BookOpen, ExternalLink, Headphones, Lock, Play, ShieldCheck, WifiOff } from 'lucide-react';
import {
  isOnline,
  mountYouTubePlayer,
  onConnectivityChange,
  openExternalYouTube,
} from '@shared/platform-bridge.js';
import { useAppI18n } from '../lib/i18n.jsx';
import ParentalGate from './ParentalGate.jsx';

export default function YouTubeEmbed({
  episode,
  autoplay = false,
  onOpenReadAlong,
}) {
  const { locale, t } = useAppI18n();
  const playerContainerRef = useRef(null);
  const [online, setOnline] = useState(() => isOnline());
  const [playing, setPlaying] = useState(autoplay);
  const [gateOpen, setGateOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onConnectivityChange((state) => setOnline(state));
    return unsubscribe;
  }, []);

  useEffect(() => {
    setPlaying(autoplay);
  }, [episode?.youtubeId, autoplay]);

  useEffect(() => {
    if (!playing || !online || !episode?.youtubeId || !playerContainerRef.current) {
      return undefined;
    }

    const handle = mountYouTubePlayer(playerContainerRef.current, episode.youtubeId, {
      title: episode.title || t('app.videos.embed.fallback_title'),
      autoplay: true,
    });

    return () => {
      handle.destroy();
    };
  }, [playing, online, episode?.youtubeId, episode?.title, t]);

  if (!episode) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* 16:9 Click-to-Play Facade / Embedded Player / Offline Fallback */}
      <div className="overflow-hidden rounded-3xl border border-[#E3D7C3] bg-duskdeep shadow-storybook">
        {online && episode.youtubeId ? (
          playing ? (
            <div className="space-y-0">
              <div
                ref={playerContainerRef}
                data-testid="youtube-embed-container"
                className="aspect-video w-full bg-duskdeep"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-parchment/15 bg-bark px-4 py-2 text-[11px] font-extrabold text-olivelight">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('common.youtube.embed_badge')}
                </span>
                <span className="text-dusklight">{t('common.youtube.autoplay_off')}</span>
              </div>
            </div>
          ) : (
            <div
              data-testid="youtube-facade"
              className="relative flex aspect-video min-h-[216px] w-full flex-col justify-between overflow-hidden bg-dusk p-3 text-parchment sm:min-h-0 sm:p-6"
              role="group"
              aria-label={t('common.youtube.group_aria', { title: episode.title })}
            >
              {episode.thumbnailUrl ? (
                <img
                  src={episode.thumbnailUrl}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-50"
                />
              ) : (
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-duskdeep via-dusk to-olive/70 opacity-90" />
              )}
              <div className="pointer-events-none absolute inset-0 bg-bark/40" aria-hidden="true" />

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-parchment/30 bg-bark/75 px-2.5 py-0.5 text-[10px] font-extrabold leading-tight text-amberglow sm:px-3 sm:py-1 sm:text-xs">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{t('common.youtube.embed_badge')}</span>
                </span>
                <span className="hidden text-xs font-bold text-dusklight sm:inline">
                  {t('common.youtube.low_stim')}
                </span>
              </div>

              <div className="relative z-10 mx-auto my-auto max-w-lg space-y-1.5 py-1 text-center sm:space-y-3 sm:py-0">
                <button
                  type="button"
                  data-testid="youtube-facade-play-btn"
                  onClick={() => setPlaying(true)}
                  aria-label={t('common.youtube.play_aria', { title: episode.title })}
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#C98A2E] bg-amberlamp text-bark shadow-[0_3px_0_#B87B22] transition hover:scale-105 hover:bg-amberdeep focus:outline-none focus-visible:ring-2 focus-visible:ring-amberglow sm:h-20 sm:w-20"
                >
                  <Play className="ml-0.5 h-6 w-6 fill-bark sm:ml-1 sm:h-9 sm:w-9" aria-hidden="true" />
                </button>
                <p className="font-story text-sm font-bold leading-snug text-amberglow sm:text-xl">
                  {t('common.youtube.tap_to_play')}
                </p>
              </div>

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold leading-tight text-dusklight sm:text-[11px]">
                <span>{t('common.youtube.calm_theater')}</span>
                <span>{t('common.youtube.autoplay_off')}</span>
              </div>
            </div>
          )
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-dusk p-6 text-center text-parchment">
            <WifiOff className="h-9 w-9 text-amberglow" aria-hidden="true" />
            <h3 className="font-story text-xl font-bold text-parchment">
              {t('app.videos.embed.offline_title')}
            </h3>
            <p className="max-w-md text-xs font-semibold text-dusklight sm:text-sm">
              {t('app.videos.embed.offline_body')}
            </p>
            {typeof onOpenReadAlong === 'function' ? (
              <button
                type="button"
                onClick={() => onOpenReadAlong(episode)}
                className="storybook-btn mt-1 inline-flex items-center gap-2 rounded-2xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                {t('app.videos.embed.offline_open_read')}
              </button>
            ) : null}
          </div>
        )}
      </div>

      {/* Episode metadata + Read-Along + Parental-Gated YouTube link */}
      <div className="flex flex-col gap-4 rounded-3xl border border-[#E3D7C3] bg-parchment p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="storybook-badge bg-amberglow px-2.5 py-0.5 text-[11px] text-bark">
              {episode.scripture}
            </span>
            {episode.duration ? (
              <span className="storybook-badge bg-limestone px-2.5 py-0.5 text-[11px] text-bark">
                {episode.duration}
              </span>
            ) : null}
            {locale !== 'en' ? (
              <span
                data-testid="youtube-english-audio-badge"
                className="inline-flex items-center gap-1 rounded-full border border-[#D8CBB4] bg-[#F1EAE0] px-2.5 py-0.5 text-[11px] font-bold text-barksoft"
              >
                <Headphones className="h-3 w-3 shrink-0" aria-hidden="true" />
                {t('common.glossary.audio_in_english')}
              </span>
            ) : null}
          </div>
          <h2 className="font-story text-xl font-bold text-bark sm:text-2xl">
            {episode.title}
          </h2>
          {episode.summary ? (
            <p className="text-sm font-semibold leading-relaxed text-barksoft">
              {episode.summary}
            </p>
          ) : null}
          {episode.wonderQuestion ? (
            <div className="mt-2 rounded-2xl border border-[#E3D7C3]/20 bg-olivelight/75 px-3.5 py-2.5 text-xs font-bold text-bark">
              <span className="uppercase tracking-wider text-olive">{t('app.videos.embed.wonder_prefix')} </span>
              {episode.wonderQuestion}
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
          {typeof onOpenReadAlong === 'function' ? (
            <button
              type="button"
              onClick={() => onOpenReadAlong(episode)}
              className="storybook-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-olivelight px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-amberlamp"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {t('app.videos.embed.read_along_btn')}
            </button>
          ) : null}

          <button
            type="button"
            data-testid="open-youtube-gated-btn"
            onClick={() => setGateOpen(true)}
            className="storybook-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-limestone px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-sanddark"
          >
            <Lock className="h-3.5 w-3.5 text-dusk" aria-hidden="true" />
            <span>{t('app.videos.embed.open_youtube_btn')}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Strict Math Parental Gate before leaving to YouTube */}
      <ParentalGate
        isOpen={gateOpen}
        destinationTitle={t('app.videos.embed.gate_title')}
        description={t('app.videos.embed.gate_description')}
        actionLabel={t('app.videos.embed.gate_action')}
        onClose={() => setGateOpen(false)}
        onSuccess={() => {
          setGateOpen(false);
          openExternalYouTube(episode.youtubeId, { parentalGatePassed: true });
        }}
      />
    </div>
  );
}
