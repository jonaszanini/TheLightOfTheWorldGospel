import ArtSlot from '@/Components/ArtSlot';
import { useI18n } from '@/hooks/useI18n';
import { Play, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

export default function YouTubeFacade({ youtubeId, title, thumbnailUrl, summary = '', autoStart = false }) {
  const { locale, t } = useI18n();
  const [playing, setPlaying] = useState(autoStart);

  if (!youtubeId) {
    return <ArtSlot name="episode-video" className="aspect-video w-full" />;
  }

  const embedUrl = `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0${autoStart || playing ? '&autoplay=1' : ''}`;
  const showEnglishAudioBadge = locale !== 'en';

  if (playing) {
    return (
      <div className="space-y-2">
        <div className="aspect-video overflow-hidden rounded-2xl border border-[#E3D7C3] bg-duskdeep shadow-[0_8px_24px_rgba(43,29,20,0.12)]">
          <iframe
            title={title}
            src={embedUrl}
            className="h-full w-full"
            sandbox="allow-scripts allow-same-origin allow-presentation"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-extrabold text-olivedeep">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t('common.youtube.embed_badge')}
            </span>
            {showEnglishAudioBadge ? (
              <span className="inline-flex items-center rounded-full border border-[#D8CBB4] bg-[#F2E6D0] px-2.5 py-0.5 text-[11px] font-bold text-[#6E5641]">
                {t('common.glossary.audio_in_english')}
              </span>
            ) : null}
          </div>
          <span className="text-barksoft">{t('common.youtube.autoplay_off')}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative flex aspect-video flex-col justify-between overflow-hidden rounded-2xl border border-[#E3D7C3] bg-dusk p-4 text-parchment shadow-[0_8px_24px_rgba(43,29,20,0.12)] sm:p-6"
      role="group"
      aria-label={t('common.youtube.group_aria', { title })}
    >
      {thumbnailUrl ? (
        <img
          src={thumbnailUrl}
          alt=""
          width={480}
          height={360}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
      ) : (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-duskdeep via-dusk to-olive/70 opacity-90" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-bark/40" aria-hidden="true" />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-parchment/30 bg-bark/75 px-3 py-1 text-xs font-extrabold text-amberglow">
            🔒 {t('common.youtube.embed_badge')}
          </span>
          {showEnglishAudioBadge ? (
            <span className="inline-flex items-center rounded-full border border-[#D8CBB4] bg-[#F2E6D0] px-2.5 py-0.5 text-xs font-bold text-[#6E5641]">
              {t('common.glossary.audio_in_english')}
            </span>
          ) : null}
        </div>
        <span className="hidden text-xs font-bold text-dusklight sm:inline">
          {t('common.youtube.low_stim')}
        </span>
      </div>

      <div className="relative z-10 mx-auto my-auto max-w-lg space-y-3 text-center">
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={t('common.youtube.play_aria', { title })}
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#C98A2E] bg-amberlamp text-bark shadow-[0_4px_0_#B87B22] transition hover:scale-105 hover:bg-amberdeep focus:outline-none focus-visible:ring-2 focus-visible:ring-amberglow"
        >
          <Play className="ml-1 h-9 w-9 fill-bark" aria-hidden="true" />
        </button>
        <p className="font-story text-lg font-bold text-amberglow sm:text-xl">
          {t('common.youtube.tap_to_play')}
        </p>
        {summary ? <p className="line-clamp-2 text-xs font-semibold text-dusklight sm:text-sm">{summary}</p> : null}
      </div>

      <div className="relative z-10 flex items-center justify-between text-[11px] font-bold text-dusklight">
        <span>{t('common.youtube.calm_theater')}</span>
        <span>{t('common.youtube.autoplay_off')}</span>
      </div>
    </div>
  );
}
