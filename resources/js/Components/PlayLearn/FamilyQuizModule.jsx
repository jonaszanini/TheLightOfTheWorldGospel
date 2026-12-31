import { resolveAssetUrl } from '@shared/platform-bridge.js';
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
import { useState } from 'react';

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
}) {
  const [progress, setProgress] = useState(() => readFamilyQuizProgress());
  const [activeDeckId, setActiveDeckId] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [wrongPicks, setWrongPicks] = useState([]);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [deckComplete, setDeckComplete] = useState(false);

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const activeDeck = QUIZ_DECKS.find((d) => d.id === activeDeckId) || null;
  const activeQuestion = activeDeck ? activeDeck.questions[qIndex] : null;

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
    if (!canSpeak || !activeQuestion) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeQuestion.prompt);
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors on restricted WebViews.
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

  if (!activeDeck) {
    return (
      <div className="space-y-5">
        <div>
          <span className="storybook-badge bg-amberglow px-3 py-1 text-xs text-bark">
            Family Bible Quiz • 6 Illustrated Decks
          </span>
          <h2 className="mt-2 font-story text-2xl font-bold text-bark sm:text-3xl">
            Read &amp; Answer Together
          </h2>
          <p className="mt-1 text-sm font-semibold text-barksoft">
            Five gentle picture questions in every deck—no timers, no wrong-answer penalties!
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUIZ_DECKS.map((deck) => {
            const solvedCount = progress.decks[deck.id]?.solved?.length || 0;
            const done = solvedCount >= deck.questions.length;
            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => startDeck(deck.id)}
                className={`storybook-card flex flex-col overflow-hidden rounded-3xl text-left transition hover:-translate-y-0.5 ${
                  done ? 'bg-olivelight/60' : 'bg-parchment'
                }`}
              >
                <div className="aspect-video w-full overflow-hidden border-b-2 border-bark bg-limestone">
                  <img
                    src={resolveAssetUrl(deck.cardPath)}
                    alt={deck.title}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex items-center gap-3 p-4">
                  <img
                    src={resolveAssetUrl(deck.iconPath)}
                    alt=""
                    className="h-12 w-12 shrink-0 rounded-xl border-2 border-bark bg-white object-cover"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 text-xs font-extrabold text-amberdeep">
                      <Star className={`h-3.5 w-3.5 ${done ? 'fill-amberlamp text-amberdeep' : ''}`} aria-hidden="true" />
                      {solvedCount} / {deck.questions.length}
                    </div>
                    <h3 className="font-story text-lg font-bold leading-snug text-bark">
                      {deck.title}
                    </h3>
                    <p className="text-xs font-bold text-olive">{deck.scripture}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (deckComplete) {
    return (
      <div className="storybook-card mx-auto max-w-xl space-y-4 rounded-3xl bg-parchment p-7 text-center sm:p-9">
        <span className="storybook-badge bg-olivelight px-3 py-1 text-xs text-bark">
          5 / 5 Complete!
        </span>
        <h2 className="font-story text-3xl font-bold text-bark">
          Well Done Together!
        </h2>
        <p className="text-sm font-semibold text-barksoft">
          You finished all 5 Bible picture questions in <strong>{activeDeck.title}</strong> ({activeDeck.scripture}).
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => startDeck(activeDeck.id)}
            className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-limestone px-4 py-2.5 text-sm font-extrabold text-bark"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Play Again
          </button>
          <button
            type="button"
            onClick={() => setActiveDeckId(null)}
            className="storybook-btn rounded-2xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
          >
            More Quizzes
          </button>
          {typeof onOpenStickerBook === 'function' ? (
            <button
              type="button"
              onClick={onOpenStickerBook}
              className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-dusk px-4 py-2.5 text-sm font-extrabold text-parchment"
            >
              <Award className="h-4 w-4" aria-hidden="true" />
              Sticker Book
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveDeckId(null)}
            className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-limestone px-3.5 py-2 text-xs font-extrabold text-bark hover:bg-sanddark"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Decks
          </button>
          <div>
            <h2 className="font-story text-xl font-bold text-bark">{activeDeck.title}</h2>
            <p className="text-xs font-bold text-olive">
              Question {qIndex + 1} of {activeDeck.questions.length} • {activeDeck.scripture}
            </p>
          </div>
        </div>

        {canSpeak ? (
          <button
            type="button"
            onClick={handleReadAloud}
            className="storybook-btn inline-flex items-center gap-1.5 rounded-2xl bg-dusklight px-3.5 py-2 text-xs font-extrabold text-bark hover:bg-parchment"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            Read Aloud
          </button>
        ) : null}
      </div>

      <div className="storybook-card overflow-hidden rounded-3xl bg-parchment">
        <div className="aspect-video w-full overflow-hidden border-b-2 border-bark bg-duskdeep">
          <img
            src={resolveAssetUrl(activeQuestion.imagePath)}
            alt={activeQuestion.prompt}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="space-y-4 p-5 sm:p-7">
          <h3 className="font-story text-xl font-bold leading-snug text-bark sm:text-2xl">
            {activeQuestion.prompt}
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {activeQuestion.choices.map((choice, idx) => {
              const isWrong = wrongPicks.includes(idx);
              const isRight = solvedCurrent && idx === activeQuestion.correctIndex;
              return (
                <button
                  key={choice}
                  type="button"
                  disabled={solvedCurrent || isWrong}
                  onClick={() => handleChoice(idx)}
                  className={`storybook-btn flex min-h-[56px] items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold transition sm:text-base ${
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
            <p className="rounded-2xl border-2 border-bark/20 bg-amberglow/60 px-4 py-2.5 text-sm font-bold text-bark">
              Let&apos;s try another answer together!
            </p>
          ) : null}

          {solvedCurrent ? (
            <div className="flex flex-col gap-3 rounded-2xl border-2 border-olive bg-olivelight p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-bold leading-relaxed text-bark">
                {activeQuestion.note}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="storybook-btn inline-flex shrink-0 items-center justify-center gap-1 rounded-2xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
              >
                {qIndex + 1 >= activeDeck.questions.length ? 'Finish Deck' : 'Next'}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
