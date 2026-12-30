import { useState } from 'react';
import { Award, ChevronRight, RotateCcw } from 'lucide-react';
import { FAMILY_QUIZ_QUESTIONS } from '../data/offlineCatalog.js';
import { unlockSticker } from '../lib/stickerBook.js';

export default function FamilyQuizActivity({ onStickerEarned }) {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [revealedStep, setRevealedStep] = useState(1);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [solvedIds, setSolvedIds] = useState([]);

  const question = FAMILY_QUIZ_QUESTIONS[questionIdx];
  const isCorrect = selectedAnswer === question.answerKey;

  const selectQuestion = (idx) => {
    setQuestionIdx(idx);
    setRevealedStep(1);
    setSelectedAnswer(null);
  };

  const handleAnswer = (choiceKey) => {
    setSelectedAnswer(choiceKey);
    if (choiceKey === question.answerKey) {
      setRevealedStep(3);
      if (!solvedIds.includes(question.id)) {
        setSolvedIds((prev) => [...prev, question.id]);
      }
      unlockSticker('bible-quiz', { title: 'Scripture Listener' });
      if (typeof onStickerEarned === 'function') {
        onStickerEarned('bible-quiz');
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="storybook-badge bg-amberglow px-3 py-1 text-xs text-bark">
            {question.badge}
          </span>
          <h2 className="mt-2 font-story text-2xl font-bold text-bark">
            “Who Am I in the Bible?” Family Quiz
          </h2>
          <p className="text-sm font-semibold text-barksoft">
            Tap through 3 gentle clues together, then guess which Bible friend this is.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FAMILY_QUIZ_QUESTIONS.map((q, idx) => (
            <button
              key={q.id}
              type="button"
              onClick={() => selectQuestion(idx)}
              className={`storybook-btn rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                idx === questionIdx
                  ? 'bg-amberlamp text-bark'
                  : solvedIds.includes(q.id)
                    ? 'bg-olivelight text-bark'
                    : 'bg-parchment text-bark hover:bg-limestone'
              }`}
            >
              Round {idx + 1} {solvedIds.includes(q.id) ? '✓' : ''}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border-[2.5px] border-bark bg-parchment p-5 shadow-storybook sm:p-7">
        {/* Clue reveal buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRevealedStep((cur) => Math.max(cur, 1))}
            className="storybook-btn rounded-xl bg-amberlamp px-3.5 py-2 text-xs font-extrabold text-bark"
          >
            Clue 1 (Hardest)
          </button>
          <button
            type="button"
            onClick={() => setRevealedStep((cur) => Math.max(cur, 2))}
            className={`storybook-btn rounded-xl px-3.5 py-2 text-xs font-extrabold text-bark ${
              revealedStep >= 2 ? 'bg-amberlamp' : 'bg-limestone hover:bg-sanddark'
            }`}
          >
            {revealedStep >= 2 ? 'Clue 2 Revealed' : 'Reveal Clue 2'}
          </button>
          <button
            type="button"
            onClick={() => setRevealedStep((cur) => Math.max(cur, 3))}
            className={`storybook-btn rounded-xl px-3.5 py-2 text-xs font-extrabold text-bark ${
              revealedStep >= 3 ? 'bg-amberlamp' : 'bg-limestone hover:bg-sanddark'
            }`}
          >
            {revealedStep >= 3 ? 'Clue 3 Revealed' : 'Reveal Clue 3 (Easiest)'}
          </button>
        </div>

        {/* Clue cards */}
        <div className="mt-4 space-y-3">
          {question.clues.slice(0, revealedStep).map((clue, index) => {
            const bgStyles = [
              'bg-amberglow/80 text-bark',
              'bg-olivelight text-bark',
              'bg-dusklight text-bark',
            ];
            return (
              <div
                key={clue.title}
                className={`rounded-2xl border-2 border-bark p-4 ${bgStyles[index] || 'bg-limestone'}`}
              >
                <span className="block text-xs font-extrabold uppercase tracking-wider text-barksoft">
                  {clue.title}
                </span>
                <p className="mt-1 text-sm font-bold leading-relaxed sm:text-base">{clue.text}</p>
              </div>
            );
          })}
        </div>

        {/* Answer choices */}
        <div className="mt-5">
          <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-barksoft">
            Tap your family’s answer ({question.scripture}):
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {question.choices.map((choice) => {
              const isSelected = selectedAnswer === choice.key;
              const styleClass =
                isSelected && choice.key === question.answerKey
                  ? 'bg-olivelight'
                  : isSelected
                    ? 'bg-amberglow'
                    : 'bg-white hover:bg-limestone';

              return (
                <button
                  key={choice.key}
                  type="button"
                  onClick={() => handleAnswer(choice.key)}
                  className={`storybook-btn flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold text-bark ${styleClass}`}
                >
                  <span aria-hidden="true">{choice.emoji}</span>
                  <span>{choice.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback */}
        {isCorrect ? (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-bark bg-olivelight p-4">
            <div className="flex items-start gap-3">
              <Award className="mt-0.5 h-6 w-6 shrink-0 text-olive" aria-hidden="true" />
              <div>
                <p className="font-story text-lg font-bold text-bark">
                  {question.celebrationTitle}
                </p>
                <p className="mt-0.5 text-xs font-bold text-barksoft sm:text-sm">
                  {question.celebrationText} (“Scripture Listener” sticker unlocked!)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setRevealedStep(1);
                  setSelectedAnswer(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-extrabold text-dusk underline underline-offset-4"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Replay
              </button>
              <button
                type="button"
                onClick={() => selectQuestion((questionIdx + 1) % FAMILY_QUIZ_QUESTIONS.length)}
                className="storybook-btn inline-flex items-center gap-1 rounded-xl bg-amberlamp px-4 py-2 text-xs font-extrabold text-bark hover:bg-amberdeep"
              >
                Next Round
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : selectedAnswer ? (
          <div className="mt-5 rounded-2xl border-2 border-bark bg-amberglow p-4 text-sm font-bold text-bark">
            Gentle try! That’s a wonderful Bible friend too—try tapping the next clue above and guess again!
          </div>
        ) : null}
      </div>
    </div>
  );
}
