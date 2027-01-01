import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  ExternalLink,
  Headphones,
  Lock,
  Moon,
  Palette,
  Pause,
  Play,
  Printer,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { entitlements } from '@shared/entitlements.js';
import StickerBookModule from '@playlearn/StickerBookModule.jsx';
import {
  isStickerIdUnlocked,
  STICKER_ITEMS,
} from '@shared/play-learn-catalog.js';
import {
  getLocalizedAudioTrack,
  getLocalizedPrintable,
  getLocalizedStory,
} from '../data/offlineCatalog.js';
import HiddenObjectsActivity from '../components/HiddenObjectsActivity.jsx';
import ColoringStudioActivity from '../components/ColoringStudioActivity.jsx';
import FamilyQuizActivity from '../components/FamilyQuizActivity.jsx';
import ParentalGate from '../components/ParentalGate.jsx';
import { useAppI18n } from '../lib/i18n.jsx';

const ACTIVITY_TABS = [
  { id: 'hidden-objects', Icon: Search },
  { id: 'coloring-studio', Icon: Palette },
  { id: 'family-quiz', Icon: Sparkles },
  { id: 'sticker-album', Icon: Award },
  { id: 'stories-audio', Icon: Headphones },
  { id: 'books-printables', Icon: Printer },
];

const SLEEP_TIMERS = [0, 15, 30, 45];

export default function ActivitiesView({
  activeTab,
  onSelectTab,
  stickerBook,
  onStickersChanged,
  stories,
  audioTracks,
  printables,
}) {
  const { locale, messages, t } = useAppI18n();
  const [activeStorySlug, setActiveStorySlug] = useState(null);
  const [playingTrackSlug, setPlayingTrackSlug] = useState(null);
  const [sleepTimerMin, setSleepTimerMin] = useState(15);
  const [pendingExternalSlug, setPendingExternalSlug] = useState(null);

  const audioElRef = useRef(null);
  const chimeIntervalRef = useRef(null);

  const localizedStories = useMemo(
    () => stories.map((st) => getLocalizedStory(st, t, messages, locale)),
    [stories, t, messages, locale],
  );
  const localizedAudioTracks = useMemo(
    () => audioTracks.map((tr) => getLocalizedAudioTrack(tr, t, messages, locale)),
    [audioTracks, t, messages, locale],
  );
  const localizedPrintables = useMemo(
    () => printables.map((item) => getLocalizedPrintable(item, t, messages, locale)),
    [printables, t, messages, locale],
  );

  const activeStory = useMemo(
    () => localizedStories.find((st) => st.slug === activeStorySlug) || null,
    [localizedStories, activeStorySlug],
  );
  const pendingExternalItem = useMemo(
    () => localizedPrintables.find((item) => item.slug === pendingExternalSlug) || null,
    [localizedPrintables, pendingExternalSlug],
  );

  const stopAmbientChimes = () => {
    if (chimeIntervalRef.current) {
      clearInterval(chimeIntervalRef.current);
      chimeIntervalRef.current = null;
    }
  };

  const playGentleChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        return;
      }
      const ctx = window.__LOTW_SHARED_AUDIO_CTX__ || new AudioCtx();
      window.__LOTW_SHARED_AUDIO_CTX__ = ctx;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => { });
      }
      const notes = [261.63, 329.63, 392.0, 523.25];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const startAt = ctx.currentTime + idx * 0.45;
        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.exponentialRampToValueAtTime(0.045, startAt + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 1.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startAt);
        osc.stop(startAt + 1.7);
      });
    } catch {
      // AudioContext unavailable; guided text still works peacefully.
    }
  };

  const stopAudioPlayback = () => {
    stopAmbientChimes();
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    setPlayingTrackSlug(null);
  };

  useEffect(() => {
    return () => {
      stopAmbientChimes();
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
    };
  }, []);

  const toggleAudioTrack = (track) => {
    if (playingTrackSlug === track.slug) {
      stopAudioPlayback();
      return;
    }

    stopAudioPlayback();
    setPlayingTrackSlug(track.slug);

    if (track.streamUrl && audioElRef.current) {
      audioElRef.current.src = track.streamUrl;
      audioElRef.current.play().catch(() => {
        // Fallback to gentle chime meditation if stream is offline/unavailable.
        playGentleChime();
      });
      return;
    }

    // Offline peaceful lullaby chime companion.
    playGentleChime();
    chimeIntervalRef.current = setInterval(playGentleChime, 8500);
  };

  const unlockedCount = STICKER_ITEMS.filter((item) =>
    isStickerIdUnlocked(item, stickerBook.unlocked),
  ).length;

  const activeAudioTrack = localizedAudioTracks.find((tr) => tr.slug === playingTrackSlug) || null;
  const audioAccess = entitlements.getAccessInfo('library:bedtime-audio');
  const printablesAccess = entitlements.getAccessInfo('library:printables');

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="storybook-card rounded-3xl bg-limestone/85 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <span className="storybook-badge bg-olivelight px-3 py-1 text-xs text-bark">
              {t('app.activities.badge')}
            </span>
            <h1 className="font-story text-3xl font-bold text-bark sm:text-4xl">
              {t('app.activities.title')}
            </h1>
            <p className="max-w-2xl text-sm font-semibold text-barksoft sm:text-base">
              {t('app.activities.subtitle')}
            </p>
          </div>
          <div className="shrink-0">
            <span className="storybook-badge gap-2 bg-amberglow px-4 py-2 text-xs text-bark sm:text-sm">
              <Award className="h-4 w-4 text-amberdeep" aria-hidden="true" />
              {t('app.activities.stickers_count', {
                unlocked: unlockedCount,
                total: STICKER_ITEMS.length,
              })}
            </span>
          </div>
        </div>
      </section>

      {/* 6 Activity Tabs */}
      <div
        role="tablist"
        aria-label={t('app.activities.tabs_aria')}
        className="flex gap-2 overflow-x-auto pb-1 calm-scroll"
      >
        {ACTIVITY_TABS.map(({ id, Icon }) => {
          const isSelected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              data-testid={`activity-tab-${id}`}
              aria-selected={isSelected}
              onClick={() => onSelectTab(id)}
              className={`storybook-btn inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold sm:text-sm ${isSelected ? 'bg-amberlamp text-bark' : 'bg-parchment text-bark hover:bg-limestone'
                }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t(`app.activities.tabs.${id}`)}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content Panel */}
      <section className="storybook-card rounded-3xl bg-white p-5 sm:p-8">
        {activeTab === 'hidden-objects' ? (
          <HiddenObjectsActivity
            onStickerEarned={onStickersChanged}
            onOpenStickerBook={() => onSelectTab('sticker-album')}
          />
        ) : null}

        {activeTab === 'coloring-studio' ? (
          <ColoringStudioActivity onStickerEarned={onStickersChanged} />
        ) : null}

        {activeTab === 'family-quiz' ? (
          <FamilyQuizActivity
            onStickerEarned={onStickersChanged}
            onOpenStickerBook={() => onSelectTab('sticker-album')}
          />
        ) : null}

        {activeTab === 'sticker-album' ? (
          <StickerBookModule locale={locale} t={t} unlockedIds={stickerBook.unlocked} />
        ) : null}

        {activeTab === 'stories-audio' ? (
          <div className="space-y-8">
            <audio ref={audioElRef} onEnded={stopAudioPlayback} className="hidden" />

            {/* Stories Section */}
            <div className="space-y-4">
              <div>
                <span className="storybook-badge bg-olivelight px-3 py-1 text-xs text-bark">
                  {t('app.activities.stories.badge')}
                </span>
                <h2 className="mt-2 font-story text-2xl font-bold text-bark">
                  {t('app.activities.stories.title')}
                </h2>
                <p className="text-sm font-semibold text-barksoft">
                  {t('app.activities.stories.subtitle')}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {localizedStories.map((story) => (
                  <article
                    key={story.slug}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E3D7C3] bg-parchment p-5 shadow-storybook-soft"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="storybook-badge bg-amberglow px-2.5 py-0.5 text-[11px] text-bark">
                          {story.scripture}
                        </span>
                        <span className="text-xs font-extrabold text-barksoft">
                          {story.readTime || t('app.activities.stories.default_read_time')}
                        </span>
                      </div>
                      <h3 className="font-story text-xl font-bold text-bark">{story.title}</h3>
                      <p className="text-xs font-semibold leading-relaxed text-barksoft sm:text-sm">
                        {story.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveStorySlug(story.slug)}
                      className="storybook-btn inline-flex items-center justify-center gap-2 self-start rounded-xl bg-amberlamp px-4 py-2 text-xs font-extrabold text-bark hover:bg-amberdeep"
                    >
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      {t('app.activities.stories.read_together')}
                    </button>
                  </article>
                ))}
              </div>
            </div>

            {/* Bedtime Audio Section */}
            <div className="space-y-4 border-t-2 border-limestone pt-7">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <span className="storybook-badge bg-dusklight px-3 py-1 text-xs text-bark">
                    {audioAccess.reason === 'launch_free'
                      ? t('app.activities.audio.badge_launch_free')
                      : t('app.activities.audio.badge_default')}
                  </span>
                  <h2 className="mt-2 font-story text-2xl font-bold text-bark">
                    {t('app.activities.audio.title')}
                  </h2>
                  <p className="text-sm font-semibold text-barksoft">
                    {t('app.activities.audio.subtitle')}
                  </p>
                </div>

                {/* Sleep Timer Selector */}
                <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#E3D7C3] bg-limestone px-3 py-2">
                  <Moon className="h-4 w-4 text-dusk" aria-hidden="true" />
                  <span className="text-xs font-extrabold text-bark">
                    {t('app.activities.audio.timer_label')}
                  </span>
                  {SLEEP_TIMERS.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setSleepTimerMin(mins)}
                      className={`rounded-lg px-2 py-1 text-xs font-extrabold ${sleepTimerMin === mins ? 'bg-dusk text-parchment' : 'text-bark hover:bg-sanddark'
                        }`}
                    >
                      {mins === 0
                        ? t('app.activities.audio.timer_off')
                        : t('app.activities.audio.timer_minutes', { minutes: mins })}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Audio Guided Player Card */}
              {activeAudioTrack ? (
                <div className="hero-sky-bg space-y-3 rounded-3xl border border-[#E3D7C3] p-5 text-parchment">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E3D7C3] bg-amberlamp text-bark">
                        <Volume2 className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-amberglow">
                          {t('app.activities.audio.now_playing', {
                            scripture: activeAudioTrack.scripture,
                          })}
                          {sleepTimerMin > 0
                            ? t('app.activities.audio.sleep_timer_active', { minutes: sleepTimerMin })
                            : ''}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-story text-lg font-bold text-parchment">
                            {activeAudioTrack.title}
                          </h3>
                          {locale !== 'en' && activeAudioTrack.streamUrl ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-parchment/30 bg-duskdeep/70 px-2.5 py-0.5 text-[11px] font-bold text-parchment">
                              <Headphones className="h-3 w-3 shrink-0" aria-hidden="true" />
                              {t('common.glossary.audio_in_english')}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={stopAudioPlayback}
                      className="storybook-btn inline-flex items-center gap-1.5 rounded-xl bg-parchment px-4 py-2 text-xs font-extrabold text-bark"
                    >
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('app.activities.audio.stop_btn')}
                    </button>
                  </div>
                  <div className="space-y-2 rounded-2xl bg-duskdeep/60 p-4 text-xs font-semibold leading-relaxed text-dusklight sm:text-sm">
                    {activeAudioTrack.guidedScript?.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {localizedAudioTracks.map((track) => {
                  const isPlaying = playingTrackSlug === track.slug;
                  return (
                    <div
                      key={track.slug}
                      className="flex items-start justify-between gap-4 rounded-2xl border border-[#E3D7C3] bg-dusklight/45 p-4 shadow-storybook-soft"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="storybook-badge bg-parchment px-2 py-0.5 text-[10px] text-bark">
                            {track.category}
                          </span>
                          <span className="text-xs font-extrabold text-dusk">{track.duration}</span>
                          {locale !== 'en' && track.streamUrl ? (
                            <span
                              data-testid="audio-english-badge"
                              className="inline-flex items-center gap-1 rounded-full border border-[#D8CBB4] bg-[#F1EAE0] px-2 py-0.5 text-[10px] font-bold text-barksoft"
                            >
                              <Headphones className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                              {t('common.glossary.audio_in_english')}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="font-story text-lg font-bold text-bark">{track.title}</h3>
                        <p className="text-xs font-semibold text-barksoft">{track.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleAudioTrack(track)}
                        className={`storybook-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${isPlaying ? 'bg-dusk text-parchment' : 'bg-amberlamp text-bark hover:bg-amberdeep'
                          }`}
                        aria-label={
                          isPlaying
                            ? t('app.activities.audio.pause_aria', { title: track.title })
                            : t('app.activities.audio.play_aria', { title: track.title })
                        }
                      >
                        {isPlaying ? (
                          <Pause className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === 'books-printables' ? (
          <div className="space-y-5">
            <div>
              <span className="storybook-badge bg-amberglow px-3 py-1 text-xs text-bark">
                {printablesAccess.reason === 'launch_free'
                  ? t('app.activities.printables.badge_launch_free')
                  : t('app.activities.printables.badge_default')}
              </span>
              <h2 className="mt-2 font-story text-2xl font-bold text-bark">
                {t('app.activities.printables.title')}
              </h2>
              <p className="text-sm font-semibold text-barksoft">
                {t('app.activities.printables.subtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {localizedPrintables.map((item) => (
                <article
                  key={item.slug}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E3D7C3] bg-parchment p-5 shadow-storybook-soft"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="storybook-badge bg-olivelight px-2.5 py-0.5 text-[11px] text-bark">
                        {item.category}
                      </span>
                      {item.ageRange ? (
                        <span className="text-xs font-extrabold text-barksoft">{item.ageRange}</span>
                      ) : null}
                      {item.pages ? (
                        <span className="text-xs font-bold text-dusk">• {item.pages}</span>
                      ) : null}
                    </div>
                    <h3 className="font-story text-xl font-bold text-bark">{item.title}</h3>
                    <p className="text-xs font-semibold leading-relaxed text-barksoft sm:text-sm">
                      {item.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPendingExternalSlug(item.slug)}
                    className="storybook-btn inline-flex items-center justify-center gap-2 self-start rounded-xl bg-limestone px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-amberlamp"
                  >
                    <Lock className="h-3.5 w-3.5 text-dusk" aria-hidden="true" />
                    <span>{t('app.activities.printables.download_cta')}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* Story Reader Modal */}
      {activeStory ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-bark/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="storyReaderHeading"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveStorySlug(null);
            }
          }}
        >
          <div className="storybook-card my-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-parchment">
            <div className="flex items-center justify-between border-b border-[#E3D7C3] bg-olive px-5 py-4 text-parchment">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-amberglow">
                  {activeStory.scripture} • {activeStory.seriesTitle}
                </p>
                <h3 id="storyReaderHeading" className="font-story text-xl font-bold text-parchment">
                  {activeStory.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveStorySlug(null)}
                aria-label={t('app.activities.stories.modal_close_aria')}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-parchment/30 text-parchment hover:text-amberglow"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[70dvh] space-y-4 overflow-y-auto p-6 calm-scroll">
              {activeStory.paragraphs.map((p, idx) => (
                <p key={idx} className="text-base font-semibold leading-relaxed text-bark">
                  {p}
                </p>
              ))}
              {activeStory.wonderQuestion ? (
                <div className="rounded-2xl border border-[#E3D7C3] bg-amberglow/80 p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-amberdeep">
                    {t('app.activities.stories.wonder_heading')}
                  </p>
                  <p className="mt-1 text-sm font-bold text-bark">{activeStory.wonderQuestion}</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* Parental Gate for Printable / Book External Downloads */}
      <ParentalGate
        isOpen={Boolean(pendingExternalItem)}
        destinationTitle={
          pendingExternalItem?.title || t('app.activities.printables.gate_default_title')
        }
        description={t('app.activities.printables.gate_description')}
        actionLabel={t('app.activities.printables.gate_action')}
        onClose={() => setPendingExternalSlug(null)}
        onSuccess={() => {
          const targetUrl =
            pendingExternalItem?.externalUrl || 'https://thelightoftheworldgospel.com/printables';
          setPendingExternalSlug(null);
          window.open(targetUrl, '_blank', 'noopener,noreferrer');
        }}
      />
    </div>
  );
}
