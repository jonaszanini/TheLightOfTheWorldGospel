import { resolveAssetUrl } from '@shared/platform-bridge.js';
import {
  evaluatePlayLearnStickerUnlocks,
  HIDDEN_OBJECT_SCENES,
  PLAY_LEARN_PROGRESS_KEYS,
  readHiddenObjectsProgress,
  writeJsonStorage,
} from '@shared/play-learn-catalog.js';
import { ArrowLeft, Award, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';

function playSoftFindChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return;
    }
    const ctx = window.__LOTW_SHARED_AUDIO_CTX__ || new AudioCtx();
    window.__LOTW_SHARED_AUDIO_CTX__ = ctx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = ctx.currentTime + idx * 0.08;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  } catch {
    // Graceful no-op when audio is unavailable.
  }
}

export default function HiddenObjectsModule({
  unlockSticker,
  onProgressChanged,
  onOpenStickerBook,
}) {
  const [progress, setProgress] = useState(() => readHiddenObjectsProgress());
  const [activeSceneId, setActiveSceneId] = useState(null);
  const [hintObjectId, setHintObjectId] = useState(null);
  const [justFoundLabel, setJustFoundLabel] = useState('');
  const [showCelebration, setShowCelebration] = useState(false);

  const stageRef = useRef(null);

  const debugHitboxes = useMemo(() => {
    if (typeof window === 'undefined' || !import.meta.env?.DEV) {
      return false;
    }
    return new URLSearchParams(window.location.search).get('debugHitboxes') === '1';
  }, []);

  const activeScene = HIDDEN_OBJECT_SCENES.find((s) => s.id === activeSceneId) || null;
  const foundIds = activeScene ? progress.scenes[activeScene.id]?.found || [] : [];
  const allFound = activeScene ? foundIds.length >= activeScene.objects.length : false;

  const persistFound = (sceneId, nextFound) => {
    const nextProgress = {
      scenes: {
        ...progress.scenes,
        [sceneId]: { found: nextFound },
      },
    };
    setProgress(nextProgress);
    writeJsonStorage(PLAY_LEARN_PROGRESS_KEYS.HIDDEN_OBJECTS, nextProgress);
    evaluatePlayLearnStickerUnlocks(unlockSticker);
    if (typeof onProgressChanged === 'function') {
      onProgressChanged();
    }
  };

  const handleSceneTap = (event) => {
    if (!activeScene || !stageRef.current || allFound) {
      return;
    }
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;

    // Check unfound objects using aspect-corrected elliptical tolerance (generous for ages 3–8)
    let matched = null;
    let bestDist = Infinity;

    for (const obj of activeScene.objects) {
      if (foundIds.includes(obj.id)) {
        continue;
      }
      const rx = (obj.rx ?? obj.r) + 0.015;
      const ry = (obj.ry ?? obj.r * (16 / 9)) + 0.02;
      const dx = (nx - obj.x) / rx;
      const dy = (ny - obj.y) / ry;
      const normDist = dx * dx + dy * dy;
      if (normDist <= 1.0 && normDist < bestDist) {
        bestDist = normDist;
        matched = obj;
      }
    }

    if (!matched) {
      // Zero penalty, zero buzzer, zero red X on gentle mis-taps.
      return;
    }

    const nextFound = [...foundIds, matched.id];
    playSoftFindChime();
    setHintObjectId(null);
    setJustFoundLabel(matched.label);
    persistFound(activeScene.id, nextFound);

    if (nextFound.length >= activeScene.objects.length) {
      setShowCelebration(true);
    }
  };

  const handleHint = () => {
    if (!activeScene) {
      return;
    }
    const remaining = activeScene.objects.find((obj) => !foundIds.includes(obj.id));
    if (remaining) {
      setHintObjectId(remaining.id);
    }
  };

  const handleReplayScene = () => {
    if (!activeScene) {
      return;
    }
    setHintObjectId(null);
    setJustFoundLabel('');
    setShowCelebration(false);
    persistFound(activeScene.id, []);
  };

  const goNextScene = () => {
    if (!activeScene) {
      return;
    }
    const idx = HIDDEN_OBJECT_SCENES.findIndex((s) => s.id === activeScene.id);
    const next = HIDDEN_OBJECT_SCENES[(idx + 1) % HIDDEN_OBJECT_SCENES.length];
    setActiveSceneId(next.id);
    setHintObjectId(null);
    setJustFoundLabel('');
    setShowCelebration(false);
  };

  if (!activeScene) {
    return (
      <div className="space-y-5">
        <div>
          <span className="storybook-badge bg-olivelight px-3 py-1 text-xs text-bark">
            Hidden Objects • 6 Calm Bible Scenes
          </span>
          <h2 className="mt-2 font-story text-2xl font-bold text-bark sm:text-3xl">
            Choose a Scene to Explore
          </h2>
          <p className="mt-1 text-sm font-semibold text-barksoft">
            Take your time with zero timers! Tap each hidden treasure when you spot it.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HIDDEN_OBJECT_SCENES.map((scene) => {
            const count = progress.scenes[scene.id]?.found?.length || 0;
            const done = count >= scene.objects.length;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => {
                  setActiveSceneId(scene.id);
                  setHintObjectId(null);
                  setJustFoundLabel('');
                  setShowCelebration(false);
                }}
                className={`storybook-card group flex flex-col gap-3 rounded-3xl p-4 text-left transition hover:-translate-y-0.5 ${
                  done ? 'bg-olivelight/60' : 'bg-parchment'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={resolveAssetUrl(scene.iconPath)}
                    alt={scene.title}
                    className="h-16 w-16 shrink-0 rounded-2xl border-2 border-bark bg-white object-cover"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex items-center gap-1 rounded-full border border-bark/25 bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-bark">
                      {done ? <CheckCircle2 className="h-3.5 w-3.5 text-olive" aria-hidden="true" /> : null}
                      {count} / {scene.objects.length} Found
                    </span>
                    <h3 className="mt-1 font-story text-lg font-bold leading-snug text-bark">
                      {scene.title}
                    </h3>
                    <p className="text-xs font-bold text-olive">{scene.scripture}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveSceneId(null);
              setShowCelebration(false);
            }}
            className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-limestone px-3.5 py-2 text-xs font-extrabold text-bark hover:bg-sanddark"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Scenes
          </button>
          <div>
            <h2 className="font-story text-xl font-bold leading-tight text-bark sm:text-2xl">
              {activeScene.title}
            </h2>
            <p className="text-xs font-bold text-olive">
              {activeScene.scripture} • {foundIds.length} / {activeScene.objects.length} Found
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!allFound ? (
            <button
              type="button"
              onClick={handleHint}
              className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-amberglow px-4 py-2 text-xs font-extrabold text-bark hover:bg-amberlamp"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Gentle Hint
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleReplayScene}
            className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-parchment px-3.5 py-2 text-xs font-extrabold text-bark hover:bg-limestone"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Play Again
          </button>
        </div>
      </div>

      {justFoundLabel && !showCelebration ? (
        <div className="rounded-2xl border-2 border-bark bg-olivelight px-4 py-2 text-center text-sm font-extrabold text-bark">
          You found the {justFoundLabel}! Wonderful eye.
        </div>
      ) : null}

      {/* Responsive 16:9 Scene Stage */}
      <div
        ref={stageRef}
        onPointerDown={handleSceneTap}
        className="relative aspect-video w-full cursor-pointer select-none overflow-hidden rounded-3xl border-[3px] border-bark bg-duskdeep shadow-storybook"
        style={{ touchAction: 'manipulation' }}
      >
        <img
          src={resolveAssetUrl(activeScene.scenePath)}
          alt={activeScene.title}
          draggable={false}
          className="h-full w-full select-none object-cover"
        />

        {/* Found markers */}
        {activeScene.objects.map((obj) => {
          const isFound = foundIds.includes(obj.id);
          const isHint = hintObjectId === obj.id && !isFound;
          if (!isFound && !isHint && !debugHitboxes) {
            return null;
          }
          const rx = (obj.rx ?? obj.r) * 200;
          const ry = (obj.ry ?? obj.r * (16 / 9)) * 200;

          return (
            <div
              key={obj.id}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${obj.x * 100}%`, top: `${obj.y * 100}%` }}
            >
              {isFound ? (
                <div className="flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-parchment bg-olive/90 text-parchment shadow-md">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
              ) : null}

              {isHint ? (
                <div
                  className="animate-pulse rounded-full border-4 border-amberlamp bg-amberglow/30 shadow-[0_0_24px_rgba(224,159,62,0.85)]"
                  style={{ width: 92, height: 92 }}
                />
              ) : null}

              {debugHitboxes ? (
                <div
                  className="flex items-center justify-center rounded-full border-2 border-dashed border-lime-400 bg-lime-400/20 text-[10px] font-black text-white"
                  style={{ width: `${rx}%`, height: `${ry}%`, minWidth: 48, minHeight: 48 }}
                >
                  {obj.label}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Object Tray */}
      <div className="rounded-3xl border-2 border-bark bg-parchment p-4">
        <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-barksoft">
          Find these 5 treasures:
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {activeScene.objects.map((obj) => {
            const isFound = foundIds.includes(obj.id);
            const isHint = hintObjectId === obj.id && !isFound;
            return (
              <div
                key={obj.id}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2.5 text-center transition ${
                  isFound
                    ? 'border-olive bg-olivelight shadow-sm'
                    : isHint
                      ? 'border-amberdeep bg-amberglow/70'
                      : 'border-bark/25 bg-white'
                }`}
              >
                <div className="relative">
                  <img
                    src={resolveAssetUrl(obj.iconPath)}
                    alt={obj.label}
                    className={`h-14 w-14 rounded-xl object-cover ${isFound ? 'opacity-65' : ''}`}
                  />
                  {isFound ? (
                    <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-olive text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  ) : null}
                </div>
                <span className="text-xs font-extrabold text-bark">{obj.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Calm 5/5 Celebration Modal */}
      {showCelebration ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-bark/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hoCelebrationTitle"
        >
          <div className="storybook-card w-full max-w-md space-y-4 rounded-3xl bg-parchment p-6 text-center sm:p-8">
            <span className="storybook-badge bg-olivelight px-3 py-1 text-xs text-bark">
              All 5 Treasures Found!
            </span>
            <h3 id="hoCelebrationTitle" className="font-story text-3xl font-bold text-bark">
              Wonderful Exploring!
            </h3>
            <p className="rounded-2xl border-2 border-bark/15 bg-white p-4 text-sm font-semibold leading-relaxed text-barksoft">
              {activeScene.takeaway}
            </p>
            <p className="text-xs font-extrabold text-olive">{activeScene.scripture}</p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={goNextScene}
                className="storybook-btn rounded-2xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
              >
                Next Scene →
              </button>
              {typeof onOpenStickerBook === 'function' ? (
                <button
                  type="button"
                  onClick={() => {
                    setShowCelebration(false);
                    onOpenStickerBook();
                  }}
                  className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-dusk px-4 py-2.5 text-sm font-extrabold text-parchment"
                >
                  <Award className="h-4 w-4" aria-hidden="true" />
                  Sticker Book
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setShowCelebration(false)}
                className="storybook-btn rounded-2xl bg-limestone px-4 py-2.5 text-sm font-extrabold text-bark"
              >
                Look Again
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
