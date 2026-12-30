import { useEffect, useRef, useState } from 'react';
import { BookOpen, ExternalLink, Lock, WifiOff } from 'lucide-react';
import {
  isOnline,
  mountYouTubePlayer,
  onConnectivityChange,
  openExternalYouTube,
} from '@shared/platform-bridge.js';
import ParentalGate from './ParentalGate.jsx';

export default function YouTubeEmbed({
  episode,
  autoplay = false,
  onOpenReadAlong,
}) {
  const playerContainerRef = useRef(null);
  const [online, setOnline] = useState(() => isOnline());
  const [gateOpen, setGateOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onConnectivityChange((state) => setOnline(state));
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!online || !episode?.youtubeId || !playerContainerRef.current) {
      return undefined;
    }

    const handle = mountYouTubePlayer(playerContainerRef.current, episode.youtubeId, {
      title: episode.title || 'Bible Story Episode',
      autoplay,
    });

    return () => {
      handle.destroy();
    };
  }, [online, episode?.youtubeId, episode?.title, autoplay]);

  if (!episode) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* 16:9 Embedded Player or Offline Calm Fallback */}
      <div className="overflow-hidden rounded-3xl border-[2.5px] border-bark bg-duskdeep shadow-storybook">
        {online && episode.youtubeId ? (
          <div
            ref={playerContainerRef}
            data-testid="youtube-embed-container"
            className="aspect-video w-full bg-duskdeep"
          />
        ) : (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-dusk p-6 text-center text-parchment">
            <WifiOff className="h-9 w-9 text-amberglow" aria-hidden="true" />
            <h3 className="font-story text-xl font-bold text-parchment">
              You&rsquo;re Offline — Read-Along Still Works!
            </h3>
            <p className="max-w-md text-xs font-semibold text-dusklight sm:text-sm">
              Connect to the internet to stream this YouTube episode, or enjoy the calm written Read-Along story below right now.
            </p>
            {typeof onOpenReadAlong === 'function' ? (
              <button
                type="button"
                onClick={() => onOpenReadAlong(episode)}
                className="storybook-btn mt-1 inline-flex items-center gap-2 rounded-2xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Open Offline Read-Along
              </button>
            ) : null}
          </div>
        )}
      </div>

      {/* Episode metadata + Read-Along + Parental-Gated YouTube link */}
      <div className="flex flex-col gap-4 rounded-3xl border-2 border-bark bg-parchment p-5 sm:flex-row sm:items-start sm:justify-between">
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
            <div className="mt-2 rounded-2xl border-2 border-bark/20 bg-olivelight/75 px-3.5 py-2.5 text-xs font-bold text-bark">
              <span className="uppercase tracking-wider text-olive">Family Wonder Question: </span>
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
              Read-Along Text
            </button>
          ) : null}

          <button
            type="button"
            data-testid="open-youtube-gated-btn"
            onClick={() => setGateOpen(true)}
            className="storybook-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-limestone px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-sanddark"
          >
            <Lock className="h-3.5 w-3.5 text-dusk" aria-hidden="true" />
            <span>Open in YouTube</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Strict Math Parental Gate before leaving to YouTube */}
      <ParentalGate
        isOpen={gateOpen}
        destinationTitle="Open Video on YouTube (External App / Browser)"
        description="YouTube is an external website/app outside our Kids Safe Mode. Please confirm a grown-up is opening this link."
        actionLabel="Open YouTube ↗"
        onClose={() => setGateOpen(false)}
        onSuccess={() => {
          setGateOpen(false);
          openExternalYouTube(episode.youtubeId, { parentalGatePassed: true });
        }}
      />
    </div>
  );
}
