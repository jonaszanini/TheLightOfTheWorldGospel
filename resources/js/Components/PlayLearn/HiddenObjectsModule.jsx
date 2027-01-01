import { pushBackHandler, resolveAssetUrl } from '@shared/platform-bridge.js';
import {
  evaluatePlayLearnStickerUnlocks,
  HIDDEN_OBJECT_SCENES,
  PLAY_LEARN_PROGRESS_KEYS,
  readHiddenObjectsProgress,
  writeJsonStorage,
} from '@shared/play-learn-catalog.js';
import { ArrowLeft, Award, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { resolvePlayLearnI18n } from './playLearnI18n.js';

function isSfxMuted() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  try {
    return (
      window.localStorage.getItem('lotw_audio_muted') === 'true' ||
      window.localStorage.getItem('lotw_sfx_muted') === 'true'
    );
  } catch {
    return false;
  }
}

function getSharedAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }
  const ctx = window.__LOTW_SHARED_AUDIO_CTX__ || new AudioCtx();
  window.__LOTW_SHARED_AUDIO_CTX__ = ctx;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function playSoftFindChime() {
  if (isSfxMuted()) {
    return;
  }
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) {
      return;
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

function playGentleCompletionChord() {
  if (isSfxMuted()) {
    return;
  }
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) {
      return;
    }
    // Warm, calm C-major arpeggio (zero harsh harmonics)
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = ctx.currentTime + idx * 0.12;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.04, t + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.1);
    });
  } catch {
    // Graceful no-op when audio is unavailable.
  }
}

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

const COMPLETION_STYLES = `
@keyframes hoCheckPop {
  0% { transform: scale(0.8); opacity: 0.7; }
  60% { transform: scale(1.1); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}
@keyframes hoRingRipple {
  0% { transform: translate(-50%, -50%) scale(0.55); opacity: 0.85; }
  100% { transform: translate(-50%, -50%) scale(2.1); opacity: 0; }
}
@keyframes hoGoldenPulse {
  0% { box-shadow: 0 0 0 0 rgba(224, 159, 62, 0.0); transform: scale(1); }
  45% { box-shadow: 0 0 0 10px rgba(224, 159, 62, 0.35), 0 0 22px rgba(224, 159, 62, 0.55); transform: scale(1.08); }
  100% { box-shadow: 0 0 0 0 rgba(224, 159, 62, 0.0); transform: scale(1); }
}
@keyframes hoTrayWarmGlow {
  0% { box-shadow: 0 0 0 0 rgba(224, 159, 62, 0); background-color: #E6EEDF; }
  45% { box-shadow: 0 0 18px rgba(224, 159, 62, 0.45); background-color: #F7E8C3; }
  100% { box-shadow: 0 1px 2px rgba(43, 29, 20, 0.08); background-color: #E6EEDF; }
}
.ho-check-pop {
  animation: hoCheckPop 350ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.ho-ring-ripple {
  animation: hoRingRipple 680ms ease-out forwards;
}
.ho-golden-pulse {
  animation: hoGoldenPulse 680ms ease-in-out both;
}
.ho-tray-warm-glow {
  animation: hoTrayWarmGlow 680ms ease-in-out both;
}
@media (prefers-reduced-motion: reduce) {
  .ho-check-pop,
  .ho-ring-ripple,
  .ho-golden-pulse,
  .ho-tray-warm-glow {
    animation: none !important;
  }
  .ho-ring-ripple {
    display: none !important;
  }
}
`;

export default function HiddenObjectsModule({
  unlockSticker,
  onProgressChanged,
  onOpenStickerBook,
  locale,
  t: tProp,
}) {
  const { t } = resolvePlayLearnI18n(locale, tProp);
  const [progress, setProgress] = useState(() => readHiddenObjectsProgress());
  const [activeSceneId, setActiveSceneId] = useState(null);
  const [hintObjectId, setHintObjectId] = useState(null);
  const [justFoundId, setJustFoundId] = useState(null);
  const [completingScene, setCompletingScene] = useState(false);
  const [finalObjectId, setFinalObjectId] = useState(null);
  const [staggerWaveActive, setStaggerWaveActive] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [stageBox, setStageBox] = useState(null);

  const stageRef = useRef(null);
  const stageWrapRef = useRef(null);
  const timersRef = useRef([]);
  const rafRef = useRef(null);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (rafRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const scheduleTimeout = useCallback((fn, delayMs) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((entry) => entry !== id);
      fn();
    }, delayMs);
    timersRef.current.push(id);
    return id;
  }, []);

  const resetCompletionState = useCallback(() => {
    clearAllTimers();
    setCompletingScene(false);
    setFinalObjectId(null);
    setStaggerWaveActive(false);
    setShowCelebration(false);
    setModalVisible(false);
  }, [clearAllTimers]);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  useEffect(() => {
    if (!showCelebration) {
      setModalVisible(false);
      return undefined;
    }
    rafRef.current = window.requestAnimationFrame(() => {
      setModalVisible(true);
      rafRef.current = null;
    });
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [showCelebration]);

  const debugHitboxes = useMemo(() => {
    if (typeof window === 'undefined' || !import.meta.env?.DEV) {
      return false;
    }
    return new URLSearchParams(window.location.search).get('debugHitboxes') === '1';
  }, []);

  const getSceneText = (scene) => ({
    title: t(`play.hidden_objects.scenes.${scene.id}.title`),
    scripture: t(`play.hidden_objects.scenes.${scene.id}.scripture`),
    prompt: t(`play.hidden_objects.scenes.${scene.id}.prompt`),
    takeaway: t(`play.hidden_objects.scenes.${scene.id}.takeaway`),
  });
  const getObjectLabel = (sceneId, objId) => t(`play.hidden_objects.scenes.${sceneId}.objects.${objId}`);

  const activeScene = HIDDEN_OBJECT_SCENES.find((s) => s.id === activeSceneId) || null;
  const activeSceneText = activeScene ? getSceneText(activeScene) : null;
  const justFoundLabel = activeScene && justFoundId ? getObjectLabel(activeScene.id, justFoundId) : '';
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
    if (!activeScene || !stageRef.current || allFound || completingScene) {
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
    const isFinalObject = nextFound.length >= activeScene.objects.length;

    setHintObjectId(null);
    setJustFoundId(matched.id);
    persistFound(activeScene.id, nextFound);

    if (!isFinalObject) {
      playSoftFindChime();
      return;
    }

    // Final (5th) object: keep scene unblurred, play gentle celebration sequence, then fade modal in
    clearAllTimers();
    setCompletingScene(true);
    setFinalObjectId(matched.id);

    if (prefersReducedMotion()) {
      playGentleCompletionChord();
      scheduleTimeout(() => {
        setShowCelebration(true);
        setCompletingScene(false);
      }, 800);
      return;
    }

    playSoftFindChime();

    scheduleTimeout(() => {
      setStaggerWaveActive(true);
      playGentleCompletionChord();
    }, 350);

    scheduleTimeout(() => {
      setShowCelebration(true);
      setCompletingScene(false);
    }, 1800);
  };

  const handleHint = () => {
    if (!activeScene || completingScene) {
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
    resetCompletionState();
    setHintObjectId(null);
    setJustFoundId(null);
    persistFound(activeScene.id, []);
  };

  const goNextScene = () => {
    if (!activeScene) {
      return;
    }
    resetCompletionState();
    const idx = HIDDEN_OBJECT_SCENES.findIndex((s) => s.id === activeScene.id);
    const next = HIDDEN_OBJECT_SCENES[(idx + 1) % HIDDEN_OBJECT_SCENES.length];
    setActiveSceneId(next.id);
    setHintObjectId(null);
    setJustFoundId(null);
  };

  const handleBackToScenes = useCallback(() => {
    resetCompletionState();
    setActiveSceneId(null);
    setHintObjectId(null);
    setJustFoundId(null);
  }, [resetCompletionState]);

  const handleLookAgain = useCallback(() => {
    clearAllTimers();
    setCompletingScene(false);
    setShowCelebration(false);
    setModalVisible(false);
  }, [clearAllTimers]);

  // Lock body scroll while the full-screen Hidden Objects play overlay is active
  useEffect(() => {
    if (!activeScene || typeof document === 'undefined') {
      return undefined;
    }
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, [activeScene]);

  // Escape key & Android hardware/gesture Back handling
  useEffect(() => {
    if (!activeScene) {
      return undefined;
    }
    const onBack = () => {
      if (showCelebration) {
        handleLookAgain();
        return true;
      }
      handleBackToScenes();
      return true;
    };

    const removeBack = pushBackHandler(onBack);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onBack();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (typeof removeBack === 'function') {
        removeBack();
      }
    };
  }, [activeScene, showCelebration, handleLookAgain, handleBackToScenes]);

  // Compute largest exact 16:9 box inside the available stage viewport so hitboxes remain 1:1
  useEffect(() => {
    if (!activeScene) {
      setStageBox(null);
      return undefined;
    }
    const wrap = stageWrapRef.current;
    if (!wrap) {
      return undefined;
    }

    const computeBox = () => {
      const style = window.getComputedStyle(wrap);
      const padX = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
      const padY = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
      const availW = Math.max(0, wrap.clientWidth - padX);
      const availH = Math.max(0, wrap.clientHeight - padY);
      if (availW <= 0 || availH <= 0) {
        return;
      }
      let w = availW;
      let h = w * (9 / 16);
      if (h > availH) {
        h = availH;
        w = h * (16 / 9);
      }
      setStageBox({ w: Math.floor(w), h: Math.floor(h) });
    };

    computeBox();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(computeBox) : null;
    if (ro) {
      ro.observe(wrap);
    }
    window.addEventListener('resize', computeBox);
    return () => {
      if (ro) {
        ro.disconnect();
      }
      window.removeEventListener('resize', computeBox);
    };
  }, [activeScene]);

  const galleryView = (
    <div className="space-y-5">
      <div>
        <span className="storybook-badge bg-olivelight px-3 py-1 text-xs text-bark">
          {t('play.hidden_objects.gallery_eyebrow')}
        </span>
        <h2 className="mt-2 font-story text-2xl font-bold text-bark sm:text-3xl">
          {t('play.hidden_objects.gallery_title')}
        </h2>
        <p className="mt-1 text-sm font-semibold text-barksoft">
          {t('play.hidden_objects.gallery_subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 md:gap-5">
        {HIDDEN_OBJECT_SCENES.map((scene) => {
          const count = progress.scenes[scene.id]?.found?.length || 0;
          const done = count >= scene.objects.length;
          const sceneText = getSceneText(scene);
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => {
                resetCompletionState();
                setActiveSceneId(scene.id);
                setHintObjectId(null);
                setJustFoundId(null);
              }}
              className={`storybook-card group flex flex-col overflow-hidden rounded-2xl text-left sm:rounded-3xl ${
                done ? 'bg-olivelight/45' : 'bg-[#FFFDF9]'
              }`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#E3D7C3] bg-limestone">
                <img
                  src={resolveAssetUrl(scene.scenePath || scene.iconPath)}
                  alt={sceneText.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  loading="lazy"
                />
                {done ? (
                  <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full border border-bark/10/10 bg-olivelight/95 px-2 py-0.5 text-[10px] font-extrabold text-bark">
                    <CheckCircle2 className="h-3 w-3 text-olive" aria-hidden="true" />
                    {t('play.hidden_objects.complete_badge')}
                  </span>
                ) : null}
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
                <h3 className="line-clamp-2 font-story text-sm font-bold leading-snug text-bark sm:text-lg">
                  {sceneText.title}
                </h3>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-1.5 pt-1">
                  <p className="truncate text-[11px] font-bold text-olive">{sceneText.scripture}</p>
                  <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border border-bark/10/10 px-2 py-0.5 text-[10px] font-extrabold text-bark ${
                    done ? 'bg-olivelight' : 'bg-limestone'
                  }`}>
                    {t('play.hidden_objects.found_progress', { found: count, total: scene.objects.length })}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  const playOverlay = activeScene ? (
    <div
      className="fixed inset-0 z-50 flex h-[100dvh] flex-col overflow-hidden overscroll-none bg-[#FAF5EA]"
      role="dialog"
      aria-modal="true"
      aria-label={t('play.hidden_objects.workspace_aria')}
      data-play-fullscreen="hidden-objects"
    >
      <style>{COMPLETION_STYLES}</style>

      {/* Compact Top Bar */}
      <header
        className="flex shrink-0 items-center justify-between gap-2 border-b border-[#E3D7C3] bg-[#F2E6D0]"
        style={{
          paddingTop: 'max(0.5rem, env(safe-area-inset-top))',
          paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
          paddingBottom: '0.5rem',
        }}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleBackToScenes}
            className="storybook-btn inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-2xl bg-limestone px-2.5 py-1.5 text-xs font-extrabold text-bark hover:bg-sanddark sm:px-3.5"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('play.hidden_objects.scenes_btn')}</span>
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-story text-base font-bold leading-tight text-bark sm:text-xl">
              {activeSceneText.title}
            </h2>
            <p className="truncate text-[11px] font-bold text-olive sm:text-xs">
              {activeSceneText.scripture} • {t('play.hidden_objects.found_progress', { found: foundIds.length, total: activeScene.objects.length })}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {!allFound ? (
            <button
              type="button"
              onClick={handleHint}
              className="storybook-btn inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-2xl bg-amberglow px-2.5 py-1.5 text-xs font-extrabold text-bark hover:bg-amberlamp sm:gap-1.5 sm:px-3.5"
              aria-label={t('play.hidden_objects.hint_btn')}
            >
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t('play.hidden_objects.hint_btn')}</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleReplayScene}
            className="storybook-btn inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-2xl bg-parchment px-2.5 py-1.5 text-xs font-extrabold text-bark hover:bg-limestone sm:gap-1.5 sm:px-3.5"
            aria-label={t('play.hidden_objects.play_again')}
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t('play.hidden_objects.play_again')}</span>
          </button>
        </div>
      </header>

      {/* Main 16:9 Scene Viewport */}
      <div
        ref={stageWrapRef}
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-2 sm:p-3"
        style={{
          paddingLeft: 'max(0.5rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.5rem, env(safe-area-inset-right))',
        }}
      >
        {justFoundLabel && !showCelebration ? (
          <div
            className={`pointer-events-none absolute left-1/2 top-2 z-10 max-w-[92%] -translate-x-1/2 truncate rounded-full border px-4 py-1.5 text-center text-xs font-extrabold text-bark shadow-sm transition-colors duration-300 sm:text-sm ${
              allFound ? 'border-[#C98A2E]/40 bg-amberglow/95' : 'border-olive/25 bg-olivelight/95'
            }`}
          >
            {t('play.hidden_objects.found_banner', { item: justFoundLabel })}
          </div>
        ) : null}

        <div
          ref={stageRef}
          onPointerDown={handleSceneTap}
          className={`relative cursor-pointer select-none overflow-hidden rounded-2xl border border-[#DDD0BA] bg-duskdeep shadow-[0_8px_24px_rgba(43,29,20,0.08)] sm:rounded-3xl ${
            stageBox ? '' : 'aspect-video w-full'
          }`}
          style={{
            width: stageBox ? `${stageBox.w}px` : '100%',
            height: stageBox ? `${stageBox.h}px` : undefined,
            touchAction: 'manipulation',
          }}
        >
          <img
            src={resolveAssetUrl(activeScene.scenePath)}
            alt={activeSceneText.title}
            draggable={false}
            className="h-full w-full select-none object-cover"
          />

          {/* Found markers, expanding golden/sage ring ripple, and staggered pulse */}
          {activeScene.objects.map((obj, idx) => {
            const isFound = foundIds.includes(obj.id);
            const isHint = hintObjectId === obj.id && !isFound;
            const isFinal = finalObjectId === obj.id && isFound;
            if (!isFound && !isHint && !debugHitboxes) {
              return null;
            }
            const rx = (obj.rx ?? obj.r) * 200;
            const ry = (obj.ry ?? obj.r * (16 / 9)) * 200;
            const staggerDelayMs = idx * 120;

            return (
              <div
                key={obj.id}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${obj.x * 100}%`, top: `${obj.y * 100}%` }}
              >
                {isFinal ? (
                  <div
                    className="ho-ring-ripple pointer-events-none absolute left-1/2 top-1/2 h-14 w-14 rounded-full border-4"
                    style={{
                      borderColor: '#E09F3E',
                      background: 'radial-gradient(circle, rgba(224,159,62,0.28) 0%, rgba(107,128,88,0.16) 65%, transparent 100%)',
                    }}
                  />
                ) : null}

                {isFound ? (
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-parchment bg-olive/90 text-parchment shadow-md sm:h-11 sm:w-11 ${
                      isFinal && !staggerWaveActive ? 'ho-check-pop' : ''
                    } ${staggerWaveActive ? 'ho-golden-pulse' : ''}`}
                    style={staggerWaveActive ? { animationDelay: `${staggerDelayMs}ms` } : undefined}
                  >
                    <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                  </div>
                ) : null}

                {isHint ? (
                  <div
                    className="animate-pulse rounded-full border-4 border-amberlamp bg-amberglow/30 shadow-[0_0_24px_rgba(224,159,62,0.85)]"
                    style={{ width: 84, height: 84 }}
                  />
                ) : null}

                {debugHitboxes ? (
                  <div
                    className="flex items-center justify-center rounded-full border-2 border-dashed border-lime-400 bg-lime-400/20 text-[10px] font-black text-white"
                    style={{ width: `${rx}%`, height: `${ry}%`, minWidth: 48, minHeight: 48 }}
                  >
                    {getObjectLabel(activeScene.id, obj.id)}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Compact Bottom Tray */}
      <footer
        className="shrink-0 border-t border-[#E3D7C3] bg-[#F2E6D0]/90 pt-2"
        style={{
          paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
          paddingLeft: 'max(0.5rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.5rem, env(safe-area-inset-right))',
        }}
      >
        <p className="mb-1.5 text-center text-[11px] font-extrabold uppercase tracking-wider text-barksoft sm:mx-auto sm:max-w-4xl sm:text-left">
          {t('play.hidden_objects.tray_heading')}
        </p>
        <div className="mx-auto grid max-w-4xl grid-cols-5 gap-1.5 sm:gap-2.5">
          {activeScene.objects.map((obj, idx) => {
            const isFound = foundIds.includes(obj.id);
            const isHint = hintObjectId === obj.id && !isFound;
            const isFinal = finalObjectId === obj.id && isFound;
            const staggerDelayMs = idx * 120;
            const objLabel = getObjectLabel(activeScene.id, obj.id);

            return (
              <div
                key={obj.id}
                className={`flex flex-col items-center gap-1 rounded-xl border p-1.5 text-center transition-colors sm:rounded-2xl sm:p-2 ${
                  isFound
                    ? staggerWaveActive
                      ? 'ho-tray-warm-glow border-[#C98A2E] bg-olivelight shadow-sm'
                      : 'border-olive/40 bg-olivelight'
                    : isHint
                      ? 'border-amberlamp bg-amberglow/70'
                      : 'border-[#E3D7C3] bg-white'
                }`}
                style={
                  isFound && staggerWaveActive
                    ? { animationDelay: `${staggerDelayMs}ms` }
                    : undefined
                }
              >
                <div className="relative">
                  <img
                    src={resolveAssetUrl(obj.iconPath)}
                    alt={objLabel}
                    className={`h-10 w-10 rounded-lg object-cover sm:h-12 sm:w-12 sm:rounded-xl ${isFound ? 'opacity-65' : ''}`}
                  />
                  {isFound ? (
                    <span
                      className={`absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-olive text-white ${
                        isFinal ? 'ho-check-pop' : ''
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    </span>
                  ) : null}
                </div>
                <span className="line-clamp-2 text-[10px] font-extrabold leading-tight text-bark sm:text-xs">
                  {objLabel}
                </span>
              </div>
            );
          })}
        </div>
      </footer>

      {/* Calm 5/5 Celebration Modal inside the isolated view */}
      {showCelebration ? (
        <div
          className={`absolute inset-0 z-20 flex items-center justify-center bg-bark/65 p-4 backdrop-blur-sm transition-opacity duration-300 ease-out ${
            modalVisible ? 'opacity-100' : 'opacity-0'
          }`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="hoCelebrationTitle"
        >
          <div
            className={`storybook-card w-full max-w-md space-y-4 rounded-3xl bg-parchment p-6 text-center transition-all duration-300 ease-out sm:p-8 ${
              modalVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
            }`}
          >
            <span className="storybook-badge bg-olivelight px-3 py-1 text-xs text-bark">
              {t('play.hidden_objects.all_found_badge')}
            </span>
            <h3 id="hoCelebrationTitle" className="font-story text-3xl font-bold text-bark">
              {t('play.hidden_objects.all_found_title')}
            </h3>
            <p className="rounded-2xl border border-[#E3D7C3] bg-white p-4 text-sm font-semibold leading-relaxed text-barksoft">
              {activeSceneText.takeaway}
            </p>
            <p className="text-xs font-extrabold text-olive">{activeSceneText.scripture}</p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={goNextScene}
                className="storybook-btn rounded-2xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
              >
                {t('play.hidden_objects.next_scene')}
              </button>
              <button
                type="button"
                onClick={handleReplayScene}
                className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-limestone px-4 py-2.5 text-sm font-extrabold text-bark hover:bg-sanddark"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {t('play.hidden_objects.play_again')}
              </button>
              <button
                type="button"
                onClick={handleBackToScenes}
                className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-parchment px-4 py-2.5 text-sm font-extrabold text-bark hover:bg-limestone"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                {t('play.hidden_objects.scenes_btn')}
              </button>
              {typeof onOpenStickerBook === 'function' ? (
                <button
                  type="button"
                  onClick={() => {
                    handleBackToScenes();
                    onOpenStickerBook();
                  }}
                  className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-dusk px-4 py-2.5 text-sm font-extrabold text-parchment"
                >
                  <Award className="h-4 w-4" aria-hidden="true" />
                  {t('play.hidden_objects.sticker_book')}
                </button>
              ) : null}
              <button
                type="button"
                onClick={handleLookAgain}
                className="storybook-btn rounded-2xl bg-limestone px-4 py-2.5 text-sm font-extrabold text-bark"
              >
                {t('play.hidden_objects.look_again')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  ) : null;

  return (
    <>
      {galleryView}
      {typeof document !== 'undefined' ? createPortal(playOverlay, document.body) : null}
    </>
  );
}
