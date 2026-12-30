import { useEffect, useRef, useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';

const NUMBER_WORDS = [
  { word: 'seven', val: 7 },
  { word: 'eight', val: 8 },
  { word: 'nine', val: 9 },
  { word: 'eleven', val: 11 },
  { word: 'twelve', val: 12 },
  { word: 'fourteen', val: 14 },
  { word: 'fifteen', val: 15 },
];

const ADDEND_WORDS = [
  { word: 'four', val: 4 },
  { word: 'five', val: 5 },
  { word: 'six', val: 6 },
  { word: 'seven', val: 7 },
  { word: 'eight', val: 8 },
];

export function createParentalChallenge() {
  const a = NUMBER_WORDS[Math.floor(Math.random() * NUMBER_WORDS.length)];
  const b = ADDEND_WORDS[Math.floor(Math.random() * ADDEND_WORDS.length)];
  const usePlus = Math.random() > 0.35;

  if (usePlus) {
    return {
      prompt: `${a.word} plus ${b.word}`,
      answer: a.val + b.val,
    };
  }

  return {
    prompt: `${a.word} minus ${b.word}`,
    answer: a.val - b.val,
  };
}

/**
 * Reusable COPPA & PIPEDA Math Word-Problem Parental Gate.
 * Supports both modal mode (`inline={false}`) and inline card mode (`inline={true}`).
 */
export default function ParentalGate({
  isOpen = true,
  inline = false,
  destinationTitle = 'Grown-Ups Only Area',
  description = 'Please verify an adult is present before accessing family settings, accounts, purchases, or external links.',
  actionLabel = 'Verify & Continue →',
  onSuccess,
  onClose,
}) {
  const [challenge, setChallenge] = useState(createParentalChallenge);
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    setChallenge(createParentalChallenge());
    setInputValue('');
    setErrorMsg('');

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !inline && typeof onClose === 'function') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, inline, destinationTitle, onClose]);

  if (!isOpen) {
    return null;
  }

  const verifyAnswer = () => {
    const parsed = parseInt(inputValue.trim(), 10);
    if (Number.isFinite(parsed) && parsed === challenge.answer) {
      setErrorMsg('');
      if (typeof onSuccess === 'function') {
        onSuccess();
      }
      return;
    }

    setErrorMsg('Hmm, that number didn’t match. Let’s try a fresh word question for a grown-up!');
    setInputValue('');
    setChallenge(createParentalChallenge());
    inputRef.current?.focus();
  };

  const cardContent = (
    <div className="storybook-card w-full max-w-lg overflow-hidden rounded-3xl bg-parchment">
      <div className="flex items-center justify-between border-b-2 border-bark bg-dusk px-5 py-4 text-parchment sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-bark bg-amberglow text-bark">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 id="parentalGateHeading" className="font-story text-lg font-bold text-parchment">
              Grown-Ups Only (Parental Gate)
            </h3>
            <p className="text-[11px] font-bold text-amberglow">
              COPPA &amp; PIPEDA Child-Safety Verification
            </p>
          </div>
        </div>
        {!inline && typeof onClose === 'function' ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Parental Gate"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-parchment/30 text-parchment hover:text-amberglow"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <div className="rounded-2xl border-2 border-bark bg-limestone p-4">
          <p className="text-sm font-extrabold text-bark">{destinationTitle}</p>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-barksoft">
            {description}
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="lotwGateMathInput" className="block text-sm font-extrabold text-bark">
            To make sure an adult is present, please solve this word problem:
          </label>
          <div className="rounded-2xl border-2 border-bark bg-amberglow p-4 text-center">
            <span className="block text-xs font-extrabold uppercase tracking-wider text-amberdeep">
              Please type the number for:
            </span>
            <p
              data-testid="parental-gate-prompt"
              className="mt-1 font-story text-2xl font-bold text-bark"
            >
              {challenge.prompt}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            ref={inputRef}
            id="lotwGateMathInput"
            data-testid="parental-gate-input"
            type="number"
            inputMode="numeric"
            placeholder="Type answer (e.g. 17)"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                verifyAnswer();
              }
            }}
            className="w-full rounded-xl border-2 border-bark bg-white px-4 py-3 text-base font-extrabold text-bark focus:outline-none focus:ring-2 focus:ring-amberlamp"
          />
          <button
            type="button"
            data-testid="parental-gate-submit"
            onClick={verifyAnswer}
            className="storybook-btn shrink-0 rounded-xl bg-amberlamp px-5 py-3.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
          >
            {actionLabel}
          </button>
        </div>

        {errorMsg ? (
          <p
            role="alert"
            data-testid="parental-gate-error"
            className="rounded-xl border-2 border-coral bg-coral/15 px-3.5 py-2.5 text-xs font-extrabold text-coral"
          >
            {errorMsg}
          </p>
        ) : null}

        <div className="flex items-start gap-2.5 border-t border-sanddark pt-3 text-[11px] font-semibold leading-relaxed text-barksoft">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
          <p>
            <strong>Privacy Promise:</strong> Zero ads, zero behavioral tracking, and zero external links for children. Only verified parents or guardians can access accounts, purchases, or external links.
          </p>
        </div>
      </div>
    </div>
  );

  if (inline) {
    return <div className="mx-auto flex justify-center py-2">{cardContent}</div>;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-bark/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="parentalGateHeading"
      onClick={(event) => {
        if (event.target === event.currentTarget && typeof onClose === 'function') {
          onClose();
        }
      }}
    >
      <div className="my-auto w-full max-w-lg">{cardContent}</div>
    </div>
  );
}
