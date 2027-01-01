import { pushBackHandler, resolveAssetUrl } from '@shared/platform-bridge.js';
import {
  evaluatePlayLearnStickerUnlocks,
  PLAY_LEARN_PROGRESS_KEYS,
  QUIZ_DECKS,
  readFamilyQuizProgress,
  writeJsonStorage,
} from '@shared/play-learn-catalog.js';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  Star,
  Volume2,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { getSpeechLocale, pickSpeechVoice, resolvePlayLearnI18n } from './playLearnI18n.js';

function playGentleCorrectChime() {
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
    [440, 554.37, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = ctx.currentTime + idx * 0.08;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  } catch {
    // Silent fallback when audio is unavailable.
  }
}

export default function FamilyQuizModule({
  unlockSticker,
  onProgressChanged,
  onOpenStickerBook,
  locale,
  t: tProp,
}) {
  const { locale: activeLocale, t } = resolvePlayLearnI18n(locale, tProp);
  const [progress, setProgress] = useState(() => readFamilyQuizProgress());
  const [activeDeckId, setActiveDeckId] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [wrongPicks, setWrongPicks] = useState([]);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [deckComplete, setDeckComplete] = useState(false);

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const activeDeck = QUIZ_DECKS.find((d) => d.id === activeDeckId) || null;
  const activeQuestion = activeDeck ? activeDeck.questions[qIndex] : null;
  const getDeckText = (deckId) => ({
    title: t(`play.family_quiz.decks.${deckId}.title`),
    scripture: t(`play.family_quiz.decks.${deckId}.scripture`),
  });
  const getQuestionText = (deckId, q) => ({
    prompt: t(`play.family_quiz.decks.${deckId}.questions.${q.id}.prompt`),
    choices: q.choices.map((_, idx) => t(`play.family_quiz.decks.${deckId}.questions.${q.id}.choices_${idx}`)),
    note: t(`play.family_quiz.decks.${deckId}.questions.${q.id}.note`),
  });
  const activeDeckText = activeDeck ? getDeckText(activeDeck.id) : null;
  const activeQuestionText =
    activeDeck && activeQuestion ? getQuestionText(activeDeck.id, activeQuestion) : null;

  const markSolved = (deckId, questionId) => {
    const existing = progress.decks[deckId]?.solved || [];
    const nextSolved = Array.from(new Set([...existing, questionId]));
    const nextProgress = {
      decks: {
        ...progress.decks,
        [deckId]: { solved: nextSolved },
      },
    };
    setProgress(nextProgress);
    writeJsonStorage(PLAY_LEARN_PROGRESS_KEYS.FAMILY_QUIZ, nextProgress);
    evaluatePlayLearnStickerUnlocks(unlockSticker);
    if (typeof onProgressChanged === 'function') {
      onProgressChanged();
    }
  };

  const handleReadAloud = () => {
    if (!canSpeak || !activeQuestionText) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const matchedVoice = pickSpeechVoice(activeLocale);
      if (activeLocale !== 'en' && !matchedVoice) {
        playGentleCorrectChime();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(activeQuestionText.prompt);
      utterance.lang = getSpeechLocale(activeLocale);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    } catch {
      playGentleCorrectChime();
    }
  };

  const handleChoice = (idx) => {
    if (!activeDeck || !activeQuestion || solvedCurrent) {
      return;
    }
    if (idx === activeQuestion.correctIndex) {
      playGentleCorrectChime();
      setSolvedCurrent(true);
      markSolved(activeDeck.id, activeQuestion.id);
      return;
    }
    if (!wrongPicks.includes(idx)) {
      setWrongPicks((prev) => [...prev, idx]);
    }
  };

  const handleNext = () => {
    if (!activeDeck) {
      return;
    }
    if (canSpeak) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    if (qIndex + 1 >= activeDeck.questions.length) {
      setDeckComplete(true);
      return;
    }
    setQIndex((prev) => prev + 1);
    setWrongPicks([]);
    setSolvedCurrent(false);
  };

  const startDeck = (deckId) => {
    setActiveDeckId(deckId);
    setQIndex(0);
    setWrongPicks([]);
    setSolvedCurrent(false);
    setDeckComplete(false);
  };

  const handleBackToDecks = useCallback(() => {
    if (canSpeak) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setActiveDeckId(null);
    setDeckComplete(false);
    setWrongPicks([]);
    setSolvedCurrent(false);
  }, [canSpeak]);

  // Cancel any active speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (canSpeak) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [canSpeak]);

  // Lock body scroll while the full-screen Family Quiz overlay is active
  useEffect(() => {
    if (!activeDeck || typeof document === 'undefined') {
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
  }, [activeDeck]);

  // Escape key & Android hardware/gesture Back handling
  useEffect(() => {
    if (!activeDeck) {
      return undefined;
    }
    const onBack = () => {
      handleBackToDecks();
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
  }, [activeDeck, handleBackToDecks]);

  const galleryView = (
    <div className="space-y-5">
      <div>
        <span className="storybook-badge bg-amberglow px-3 py-1 text-xs text-bark">
          {t('play.family_quiz.gallery_eyebrow')}
        </span>
        <h2 className="mt-2 font-story text-2xl font-bold text-bark sm:text-3xl">
          {t('play.family_quiz.gallery_title')}
        </h2>
        <p className="mt-1 text-sm font-semibold text-barksoft">
          {t('play.family_quiz.gallery_subtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {QUIZ_DECKS.map((deck) => {
          const solvedCount = progress.decks[deck.id]?.solved?.length || 0;
          const done = solvedCount >= deck.questions.length;
          const deckText = getDeckText(deck.id);
          return (
            <button
              key={deck.id}
              type="button"
              onClick={() => startDeck(deck.id)}
              className={`storybook-card flex flex-col overflow-hidden rounded-3xl text-left ${
                done ? 'bg-olivelight/45' : 'bg-[#FFFDF9]'
              }`}
            >
              <div className="aspect-video w-full overflow-hidden border-b border-[#E3D7C3] bg-limestone">
                <img
                  src={resolveAssetUrl(deck.cardPath)}
                  alt={deckText.title}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="flex items-center gap-3 p-4">
                <img
                  src={resolveAssetUrl(deck.iconPath)}
                  alt=""
                  className="h-12 w-12 shrink-0 rounded-xl border border-[#E3D7C3] bg-white object-cover"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1 text-xs font-extrabold text-amberdeep">
                    <Star className={`h-3.5 w-3.5 ${done ? 'fill-amberlamp text-amberdeep' : ''}`} aria-hidden="true" />
                    {solvedCount} / {deck.questions.length}
                  </div>
                  <h3 className="font-story text-lg font-bold leading-snug text-bark">
                    {deckText.title}
                  </h3>
                  <p className="text-xs font-bold text-olive">{deckText.scripture}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  const quizOverlay = activeDeck ? (
    <div
      className="fixed inset-0 z-50 flex h-[100dvh] flex-col overflow-hidden overscroll-none bg-[#FAF5EA]"
      role="dialog"
      aria-modal="true"
      aria-label={t('play.family_quiz.workspace_aria')}
      data-play-fullscreen="family-quiz"
    >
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
            onClick={handleBackToDecks}
            className="storybook-btn inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-2xl bg-limestone px-2.5 py-1.5 text-xs font-extrabold text-bark hover:bg-sanddark sm:px-3.5"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('play.family_quiz.decks_btn')}</span>
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-story text-base font-bold leading-tight text-bark sm:text-xl">
              {activeDeckText.title}
            </h2>
            <p className="truncate text-[11px] font-bold text-olive sm:text-xs">
              {deckComplete
                ? activeDeckText.scripture
                : t('play.family_quiz.question_meta', {
                  current: qIndex + 1,
                  total: activeDeck.questions.length,
                  scripture: activeDeckText.scripture,
                })}
            </p>
          </div>
        </div>

        {!deckComplete && canSpeak ? (
          <button
            type="button"
            onClick={handleReadAloud}
            className="storybook-btn inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-2xl bg-dusklight px-2.5 py-1.5 text-xs font-extrabold text-bark hover:bg-parchment sm:px-3.5"
            aria-label={t('play.family_quiz.read_aloud')}
          >
            <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{t('play.family_quiz.read_aloud')}</span>
          </button>
        ) : null}
      </header>

      {/* Main Centered Quiz Viewport */}
      <main
        className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-3 py-2.5 sm:px-6 sm:py-4"
        style={{
          paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
          paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
        }}
      >
        {deckComplete ? (
          <div className="storybook-card w-full max-w-lg space-y-4 rounded-3xl bg-parchment p-6 text-center sm:p-8">
            <span className="storybook-badge bg-olivelight px-3 py-1 text-xs text-bark">
              {t('play.family_quiz.complete_badge')}
            </span>
            <h3 className="font-story text-3xl font-bold text-bark">
              {t('play.family_quiz.complete_title')}
            </h3>
            <p className="text-sm font-semibold text-barksoft">
              {t('play.family_quiz.complete_subtitle', {
                deck: activeDeckText.title,
                scripture: activeDeckText.scripture,
              })}
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => startDeck(activeDeck.id)}
                className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-limestone px-4 py-2.5 text-sm font-extrabold text-bark"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                {t('play.family_quiz.play_again')}
              </button>
              <button
                type="button"
                onClick={handleBackToDecks}
                className="storybook-btn rounded-2xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
              >
                {t('play.family_quiz.more_quizzes')}
              </button>
              {typeof onOpenStickerBook === 'function' ? (
                <button
                  type="button"
                  onClick={() => {
                    handleBackToDecks();
                    onOpenStickerBook();
                  }}
                  className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-dusk px-4 py-2.5 text-sm font-extrabold text-parchment"
                >
                  <Award className="h-4 w-4" aria-hidden="true" />
                  {t('play.family_quiz.sticker_book')}
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="w-full max-w-3xl overflow-hidden rounded-3xl border border-[#E3D7C3] bg-[#FFFDF9] shadow-[0_8px_24px_rgba(43,29,20,0.08)]">
            <div className="flex w-full items-center justify-center overflow-hidden border-b border-[#E3D7C3] bg-[#F2E6D0]/55">
              <img
                src={resolveAssetUrl(activeQuestion.imagePath)}
                alt={activeQuestionText.prompt}
                className="max-h-[30dvh] w-full object-contain sm:max-h-[40dvh]"
              />
            </div>

            <div className="space-y-3 p-4 sm:space-y-4 sm:p-6">
              <h3 className="font-story text-lg font-bold leading-snug text-bark sm:text-2xl">
                {activeQuestionText.prompt}
              </h3>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
                {activeQuestionText.choices.map((choice, idx) => {
                  const isWrong = wrongPicks.includes(idx);
                  const isRight = solvedCurrent && idx === activeQuestion.correctIndex;
                  return (
                    <button
                      key={`${activeQuestion.id}-${idx}`}
                      type="button"
                      disabled={solvedCurrent || isWrong}
                      onClick={() => handleChoice(idx)}
                      className={`storybook-btn flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition sm:min-h-[56px] sm:py-3 sm:text-base ${
                        isRight
                          ? 'bg-olive text-parchment'
                          : isWrong
                            ? 'cursor-default bg-sanddark/50 text-barksoft/60 opacity-60 shadow-none'
                            : 'bg-white text-bark hover:bg-amberglow'
                      }`}
                    >
                      {isRight ? <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" /> : null}
                      <span>{choice}</span>
                    </button>
                  );
                })}
              </div>

              {wrongPicks.length > 0 && !solvedCurrent ? (
                <p className="rounded-2xl border border-[#E3D7C3]/40 bg-amberglow/60 px-4 py-2 text-sm font-bold text-bark">
                  {t('play.family_quiz.try_another')}
                </p>
              ) : null}

              {solvedCurrent ? (
                <div className="flex flex-col gap-3 rounded-2xl border border-olive/40 bg-olivelight p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                  <p className="text-sm font-bold leading-relaxed text-bark">
                    {activeQuestionText.note}
                  </p>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="storybook-btn inline-flex shrink-0 items-center justify-center gap-1 rounded-2xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
                  >
                    {qIndex + 1 >= activeDeck.questions.length ? t('play.family_quiz.finish_deck') : t('play.family_quiz.next')}
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </main>
    </div>
  ) : null;

  return (
    <>
      {galleryView}
      {typeof document !== 'undefined' ? createPortal(quizOverlay, document.body) : null}
    </>
  );
}
