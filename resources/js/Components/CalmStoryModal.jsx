import EpisodeSceneSvg from '@/Components/EpisodeSceneSvg';
import ExpandablePill from '@/Components/ExpandablePill';
import YouTubeFacade from '@/Components/YouTubeFacade';
import { Link } from '@inertiajs/react';
import { Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function CalmStoryModal({
  episode,
  initialTab = 'watch',
  onClose,
  onRequestPrintable,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    setActiveTab(initialTab);
    setIsPlaying(false);
    setProgress(0);
  }, [episode?.id, episode?.slug, initialTab]);

  useEffect(() => {
    if (!episode) {
      return undefined;
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [episode, onClose]);

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      return undefined;
    }

    setProgress((prev) => (prev < 8 || prev >= 100 ? 8 : prev));
    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return Math.min(100, prev + 12);
      });
    }, 1500);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPlaying]);

  if (!episode) {
    return null;
  }

  const readAlong = Array.isArray(episode.readAlong) && episode.readAlong.length > 0
    ? episode.readAlong
    : [episode.summary || 'Gather together and read this Bible story gently aloud with your child.'];

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    if (tab === 'read') {
      setIsPlaying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-bark/80 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalEpisodeTitle"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="storybook-card my-auto w-full max-w-4xl overflow-hidden rounded-3xl bg-parchment">
        {/* Modal Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-bark bg-limestone px-5 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {episode.scripture || episode.bibleReference ? (
                <ExpandablePill
                  tooltipPosition="bottom"
                  className="max-w-[260px] border border-bark bg-amberglow px-2.5 py-0.5 text-xs font-extrabold text-bark sm:max-w-md"
                >
                  {episode.scripture || episode.bibleReference}
                </ExpandablePill>
              ) : null}
              <span className="rounded-full border border-bark bg-olivelight px-2.5 py-0.5 text-xs font-extrabold text-bark">
                Ages 3 to 8{episode.duration ? ` • ${episode.duration}` : ''}
              </span>
            </div>
            <h3 id="modalEpisodeTitle" className="mt-1 font-story text-xl font-bold text-bark sm:text-2xl">
              {episode.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Story Player"
            className="storybook-btn rounded-xl bg-parchment px-3.5 py-2 text-sm font-extrabold text-bark hover:bg-amberglow"
          >
            ✕ Close Theater
          </button>
        </div>

        {/* Mode Toggle Tabs: Watch Animation vs Read Written Story */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sanddark bg-parchment px-5 pb-3 pt-4">
          <div className="inline-flex rounded-xl border-2 border-bark bg-limestone p-1">
            <button
              type="button"
              onClick={() => handleTabSwitch('watch')}
              className={`rounded-lg px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                activeTab === 'watch'
                  ? 'border border-bark bg-amberlamp text-bark'
                  : 'text-barksoft hover:text-bark'
              }`}
            >
              🎬 Watch Animation
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('read')}
              className={`rounded-lg px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
                activeTab === 'read'
                  ? 'border border-bark bg-amberlamp text-bark'
                  : 'text-barksoft hover:text-bark'
              }`}
            >
              📖 Read Written Story (Read-Along Text)
            </button>
          </div>
          <span className="flex items-center gap-1.5 text-xs font-extrabold text-olive">
            <span>🛡️</span>
            <span>youtube-nocookie.com Privacy Mode • No Suggested Videos</span>
          </span>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6">
          {activeTab === 'watch' ? (
            <div className="space-y-4">
              {episode.youtubeId ? (
                <YouTubeFacade
                  youtubeId={episode.youtubeId}
                  title={episode.title}
                  thumbnailUrl={episode.thumbnailUrl}
                  summary={episode.summary}
                />
              ) : (
                <div className="relative flex aspect-video flex-col justify-between overflow-hidden rounded-2xl border-2 border-bark bg-dusk p-5 text-parchment sm:p-8">
                  {episode.sceneKey ? (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-35">
                      <EpisodeSceneSvg sceneKey={episode.sceneKey} className="h-full w-full object-cover" />
                    </div>
                  ) : null}

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="rounded-full border border-parchment/30 bg-bark/75 px-3 py-1 text-xs font-extrabold text-amberglow">
                      🔒 Privacy-Enhanced Embed (youtube-nocookie.com)
                    </span>
                    <span className="hidden text-xs font-bold text-dusklight sm:inline">
                      Low-Stimulation Audio • -16 LUFS
                    </span>
                  </div>

                  <div className="relative z-10 mx-auto my-auto max-w-lg space-y-3 text-center">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((value) => !value)}
                      aria-label={isPlaying ? 'Pause Calm Story' : 'Play Calm Story'}
                      className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-[3px] border-bark bg-amberlamp text-bark shadow-[0_4px_0_#2B1D14] transition hover:scale-105 hover:bg-amberdeep"
                    >
                      {isPlaying ? (
                        <Pause className="h-9 w-9 fill-bark" aria-hidden="true" />
                      ) : (
                        <Play className="ml-1 h-9 w-9 fill-bark" aria-hidden="true" />
                      )}
                    </button>
                    <p className="font-story text-lg font-bold text-amberglow sm:text-xl">
                      {progress >= 100
                        ? 'Story Complete • Resting quietly (No auto-play)'
                        : isPlaying
                          ? 'Now Playing in Calm 2D Theater Mode...'
                          : 'Tap Play to begin peaceful 2D playback'}
                    </p>
                    <p className="text-xs font-semibold text-dusklight sm:text-sm">{episode.summary}</p>
                  </div>

                  <div className="relative z-10 space-y-1.5">
                    <div className="h-2.5 w-full overflow-hidden rounded-full border border-parchment/25 bg-bark/60">
                      <div
                        className="h-full bg-amberlamp transition-all duration-700"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] font-bold text-dusklight">
                      <span>
                        {progress >= 100
                          ? 'Finished • Tap Read Written Story above to review together'
                          : isPlaying
                            ? 'Warm Narration & Gentle Harp'
                            : '0:00 • Gentle Acoustic Intro'}
                      </span>
                      <span>Auto-Play Next: OFF (Calm Stop)</span>
                    </div>
                  </div>
                </div>
              )}

              {episode.episodeUrl ? (
                <div className="flex justify-end">
                  <Link
                    href={episode.episodeUrl}
                    className="text-xs font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep"
                  >
                    Open Full Episode Page →
                  </Link>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="calm-scroll max-h-[360px] space-y-4 overflow-y-auto rounded-2xl border-2 border-bark bg-limestone/60 p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sanddark pb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-olive">
                  Parent &amp; Child Read-Along Storybook Text
                </span>
                <span className="text-xs font-extrabold text-bark">
                  {episode.scripture || episode.bibleReference}
                </span>
              </div>
              <div className="space-y-4 font-story text-base leading-relaxed text-bark sm:text-lg">
                {readAlong.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
              {episode.storyUrl ? (
                <div className="pt-2">
                  <Link
                    href={episode.storyUrl}
                    className="text-xs font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep"
                  >
                    Open Full Read-Along Story Page →
                  </Link>
                </div>
              ) : null}
            </div>
          )}

          {/* Bottom Family Discussion Prompt */}
          <div className="mt-5 flex flex-col justify-between gap-4 rounded-2xl border-2 border-bark bg-amberglow/60 p-4 sm:flex-row sm:items-center">
            <div>
              <span className="block text-xs font-extrabold uppercase text-amberdeep">
                💬 Gentle Family Wonder Question
              </span>
              <p className="mt-0.5 text-sm font-bold text-bark">
                {episode.wonderQuestion || 'What part of this Bible story reminded you most of God’s love?'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onRequestPrintable) {
                  onRequestPrintable(episode);
                }
              }}
              className="storybook-btn shrink-0 rounded-xl bg-parchment px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-limestone"
            >
              🖍️ Print Episode Coloring Page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
