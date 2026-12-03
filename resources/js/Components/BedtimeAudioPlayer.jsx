import StorybookCard from '@/Components/StorybookCard';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const SLEEP_OPTIONS = [
  { value: 0, label: 'Off' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 45, label: '45 min' },
];

export default function BedtimeAudioPlayer({
  tracks = [],
  signedMediaTtlMinutes = 10,
  showSleepTimer = true,
  emptyMessage = 'New bedtime stories are on the way.',
}) {
  const audioRef = useRef(null);
  const refreshTimerRef = useRef(null);
  const sleepTimeoutRef = useRef(null);
  const fadeIntervalRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sleepMinutes, setSleepMinutes] = useState(0);
  const [timerOpen, setTimerOpen] = useState(false);
  const [sourceUrl, setSourceUrl] = useState('');
  const [loadError, setLoadError] = useState('');

  const current = tracks[index] ?? null;
  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  const fetchPlaybackUrl = useCallback(async (slug) => {
    const response = await fetch(route('members.bedtime.playback', slug), {
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      credentials: 'same-origin',
    });
    if (!response.ok) {
      throw new Error('Playback unavailable');
    }
    const body = await response.json();
    return body.url;
  }, []);

  const loadTrack = useCallback(
    async (slug, autoplay = false) => {
      setLoadError('');
      try {
        const url = await fetchPlaybackUrl(slug);
        setSourceUrl(url);
        if (audioRef.current) {
          audioRef.current.src = url;
          if (autoplay) {
            await audioRef.current.play();
            setPlaying(true);
          }
        }
        const refreshMs = Math.max(60_000, (signedMediaTtlMinutes - 2) * 60_000);
        if (refreshTimerRef.current) {
          clearTimeout(refreshTimerRef.current);
        }
        refreshTimerRef.current = window.setTimeout(() => {
          loadTrack(slug, playing);
        }, refreshMs);
      } catch {
        setLoadError('We could not load this track. Please try again.');
        setPlaying(false);
      }
    },
    [fetchPlaybackUrl, playing, signedMediaTtlMinutes],
  );

  const clearSleepTimer = () => {
    if (sleepTimeoutRef.current) {
      clearTimeout(sleepTimeoutRef.current);
      sleepTimeoutRef.current = null;
    }
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.volume = 1;
    }
  };

  useEffect(() => {
    if (!current?.slug) {
      return undefined;
    }
    loadTrack(current.slug, false);

    return () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
      }
    };
  }, [current?.slug, loadTrack]);

  useEffect(() => {
    if (!showSleepTimer) {
      clearSleepTimer();
      setSleepMinutes(0);
      setTimerOpen(false);
    }
  }, [showSleepTimer]);

  useEffect(() => {
    return () => {
      if (sleepTimeoutRef.current) {
        clearTimeout(sleepTimeoutRef.current);
      }
      if (fadeIntervalRef.current) {
        clearInterval(fadeIntervalRef.current);
      }
    };
  }, []);

  const scheduleSleepTimer = (minutes) => {
    clearSleepTimer();
    setSleepMinutes(minutes);
    if (minutes <= 0 || !audioRef.current) {
      return;
    }
    const totalMs = minutes * 60 * 1000;
    const fadeMs = 20_000;
    const pauseAt = Math.max(totalMs - fadeMs, 0);
    sleepTimeoutRef.current = window.setTimeout(() => {
      const audio = audioRef.current;
      if (!audio) {
        return;
      }
      if (reducedMotion) {
        audio.pause();
        setPlaying(false);
        return;
      }
      const startVolume = audio.volume;
      const steps = 20;
      let step = 0;
      fadeIntervalRef.current = window.setInterval(() => {
        step += 1;
        audio.volume = Math.max(0, startVolume * (1 - step / steps));
        if (step >= steps) {
          if (fadeIntervalRef.current) {
            clearInterval(fadeIntervalRef.current);
            fadeIntervalRef.current = null;
          }
          audio.pause();
          setPlaying(false);
          audio.volume = startVolume;
        }
      }, fadeMs / steps);
    }, pauseAt);
  };

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || !current) {
      return;
    }
    if (audio.paused) {
      if (!sourceUrl) {
        await loadTrack(current.slug, true);
        return;
      }
      await audio.play();
      setPlaying(true);
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  const goNext = () => {
    if (tracks.length < 2) {
      return;
    }
    setIndex((value) => (value + 1) % tracks.length);
    setPlaying(false);
  };

  const goPrevious = () => {
    if (tracks.length < 2) {
      return;
    }
    setIndex((value) => (value - 1 + tracks.length) % tracks.length);
    setPlaying(false);
  };

  if (tracks.length === 0) {
    return (
      <StorybookCard className="mt-8 bg-linen p-8 text-center">
        <p className="font-display text-xl font-bold text-ink">{emptyMessage}</p>
      </StorybookCard>
    );
  }

  const hasBackground = Boolean(current?.backgroundDesktopUrl || current?.backgroundMobileUrl);

  return (
    <StorybookCard className="relative mt-8 min-h-[70vh] overflow-hidden border-[3px] border-ink p-0 sm:min-h-[60vh]">
      <audio ref={audioRef} preload="metadata" className="sr-only" onEnded={goNext}>
        <track kind="captions" />
      </audio>

      <div className="relative flex min-h-[70vh] flex-col justify-end sm:min-h-[60vh]">
        <TrackBackground track={current} hasBackground={hasBackground} />

        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 p-6 text-cream sm:p-8" aria-label="Audio player controls">
          <ExportPlayerBody
            current={current}
            loadError={loadError}
            playing={playing}
            togglePlay={togglePlay}
            goPrevious={goPrevious}
            goNext={goNext}
            tracks={tracks}
            index={index}
            setIndex={setIndex}
            setPlaying={setPlaying}
            showSleepTimer={showSleepTimer}
            timerOpen={timerOpen}
            setTimerOpen={setTimerOpen}
            sleepMinutes={sleepMinutes}
            scheduleSleepTimer={scheduleSleepTimer}
            onDark={hasBackground}
          />
        </div>
      </div>
    </StorybookCard>
  );
}

function ExportPlayerBody(props) {
  const {
    current,
    loadError,
    playing,
    togglePlay,
    goPrevious,
    goNext,
    tracks,
    index,
    setIndex,
    setPlaying,
    showSleepTimer,
    timerOpen,
    setTimerOpen,
    sleepMinutes,
    scheduleSleepTimer,
    onDark,
  } = props;

  return (
    <>
      <div className="flex flex-wrap items-start gap-2">
        <p className="font-display text-lg font-bold drop-shadow-sm">{current?.title}</p>
        {current?.isDraft ? (
          <span className="storybook-badge shrink-0 bg-goldLight px-2 py-0.5 text-xs font-bold text-ink">Draft</span>
        ) : null}
      </div>

      {loadError ? <p className="mt-2 text-sm font-semibold text-goldLight">{loadError}</p> : null}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <PlayerIconButton label="Previous track" onClick={goPrevious} disabled={tracks.length < 2} onDark={onDark}>
          <SkipBack className="h-6 w-6" aria-hidden="true" />
        </PlayerIconButton>
        <PlayerIconButton label={playing ? 'Pause' : 'Play'} onClick={togglePlay} primary onDark={onDark}>
          {playing ? (
            <Pause className="h-7 w-7" aria-hidden="true" />
          ) : (
            <Play className="h-7 w-7" aria-hidden="true" />
          )}
        </PlayerIconButton>
        <PlayerIconButton label="Next track" onClick={goNext} disabled={tracks.length < 2} onDark={onDark}>
          <SkipForward className="h-6 w-6" aria-hidden="true" />
        </PlayerIconButton>
      </div>

      {showSleepTimer ? (
        <div className="mt-8">
          <button
            type="button"
            className="storybook-btn min-h-11 w-full bg-white/15 px-4 py-3 text-left font-display font-semibold text-cream sm:w-auto"
            aria-expanded={timerOpen}
            onClick={() => setTimerOpen((open) => !open)}
          >
            Sleep timer: {SLEEP_OPTIONS.find((option) => option.value === sleepMinutes)?.label ?? 'Off'}
          </button>

          {timerOpen ? (
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Sleep timer options">
              {SLEEP_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`storybook-btn min-h-11 min-w-11 px-4 py-2 font-display text-sm font-semibold ${
                    sleepMinutes === option.value ? 'bg-sky text-ink' : 'bg-white/20 text-cream'
                  }`}
                  onClick={() => scheduleSleepTimer(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      <ul className="mt-8 space-y-2" aria-label="Playlist">
        {tracks.map((track, trackIndex) => (
          <li key={track.slug}>
            <button
              type="button"
              className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border-2 px-4 py-2 text-left font-semibold ${
                trackIndex === index
                  ? 'border-goldLight bg-white/25 text-cream'
                  : 'border-white/40 bg-white/10 text-cream'
              }`}
              onClick={() => {
                setIndex(trackIndex);
                setPlaying(false);
              }}
            >
              <span className="line-clamp-2">{track.title}</span>
              {track.isDraft ? (
                <span className="shrink-0 rounded-md bg-goldLight px-2 py-0.5 text-[0.65rem] font-bold uppercase text-ink">
                  Draft
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function TrackBackground({ track, hasBackground }) {
  if (!hasBackground) {
    return (
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#1e3a5f] via-[#15243d] to-[#0f1829]"
        aria-hidden="true"
      />
    );
  }

  return (
    <div className="absolute inset-0" aria-hidden="true">
      <picture className="block h-full min-h-[inherit] w-full">
        {track.backgroundMobileUrl ? (
          <source media="(max-width: 640px)" srcSet={track.backgroundMobileUrl} />
        ) : null}
        <img
          src={track.backgroundDesktopUrl ?? track.backgroundMobileUrl}
          alt=""
          className="h-full min-h-[70vh] w-full object-cover sm:min-h-[60vh]"
        />
      </picture>
    </div>
  );
}

function PlayerIconButton({ children, label, onClick, primary = false, disabled = false, onDark = false }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-[2.5px] shadow-[0_4px_0_#2B1D14] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky disabled:opacity-40 active:translate-y-0.5 active:shadow-none ${
        onDark ? 'border-cream/80' : 'border-ink'
      } ${
        primary
          ? 'bg-sky px-5 text-ink'
          : onDark
            ? 'bg-white/15 px-4 text-cream'
            : 'bg-white px-4 text-ink'
      }`}
    >
      {children}
    </button>
  );
}