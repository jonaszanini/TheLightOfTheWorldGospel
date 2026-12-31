import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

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

function createChallenge() {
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

export default function ParentalGateModal({
  isOpen,
  destinationTitle = 'Parent Login & Family Dashboard',
  description = 'Sign in to manage your family profile, download weekly calm packs, or adjust bedtime audio timers.',
  externalUrl = null,
  externalLabel = 'Continue to External Page ↗',
  preferredPlan = '',
  onClose,
}) {
  const [challenge, setChallenge] = useState(createChallenge);
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    setChallenge(createChallenge());
    setInputValue('');
    setErrorMsg('');
    setUnlocked(false);

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, destinationTitle, onClose]);

  if (!isOpen) {
    return null;
  }

  const verifyAnswer = () => {
    const parsed = parseInt(inputValue.trim(), 10);
    if (parsed === challenge.answer) {
      setErrorMsg('');
      setUnlocked(true);
    } else {
      setErrorMsg('Hmm, that number didn’t match. Let’s try a fresh word question for a grown-up!');
      setInputValue('');
      setChallenge(createChallenge());
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-bark/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gateHeading"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="storybook-card my-auto w-full max-w-lg overflow-hidden rounded-3xl bg-parchment">
        <div className="flex items-center justify-between border-b-2 border-bark bg-dusk px-6 py-4 text-parchment">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🔐</span>
            <div>
              <h3 id="gateHeading" className="font-story text-lg font-bold text-parchment">
                Grown-Ups Only (Parental Gate)
              </h3>
              <p className="text-[11px] font-bold text-amberglow">
                COPPA &amp; PIPEDA Child-Safety Verification
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Parental Gate"
            className="rounded-lg border border-parchment/30 px-2.5 py-1 text-sm font-extrabold text-parchment hover:text-amberglow"
          >
            ✕
          </button>
        </div>

        {!unlocked ? (
          <div className="space-y-5 p-6">
            <div className="rounded-2xl border-2 border-bark bg-limestone p-4">
              <p className="text-sm font-extrabold text-bark">{destinationTitle}</p>
              <p className="mt-1 text-xs font-semibold text-barksoft">{description}</p>
            </div>

            <div className="space-y-2">
              <label htmlFor="gateMathInput" className="block text-sm font-extrabold text-bark">
                To make sure an adult is present, please solve this word problem:
              </label>
              <div className="rounded-2xl border-2 border-bark bg-amberglow p-4 text-center">
                <span className="block text-xs font-extrabold uppercase text-amberdeep">
                  Please type the number for:
                </span>
                <p className="mt-1 font-story text-2xl font-bold text-bark">{challenge.prompt}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                ref={inputRef}
                id="gateMathInput"
                type="number"
                inputMode="numeric"
                placeholder="e.g. 17"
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
                onClick={verifyAnswer}
                className="storybook-btn shrink-0 rounded-xl bg-amberlamp px-6 py-3.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
              >
                Continue →
              </button>
            </div>

            {errorMsg ? (
              <p className="rounded-xl border border-coral bg-coral/15 px-3.5 py-2 text-xs font-extrabold text-coral">
                {errorMsg}
              </p>
            ) : null}

            <div className="border-t border-sanddark pt-2 text-[11px] font-semibold leading-relaxed text-barksoft">
              <strong>Privacy Promise:</strong> Children’s personal data is <strong>never</strong> collected, tracked, or stored on thelightoftheworldgospel.com. Only verified parents, guardians, and educators can create accounts or authorize subscriptions.{' '}
              <Link
                href={route('privacy')}
                onClick={onClose}
                className="font-extrabold text-dusk underline decoration-amberlamp underline-offset-2 hover:text-amberdeep"
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-5 p-6">
            <div className="flex items-center gap-3 rounded-2xl border-2 border-bark bg-olivelight p-4">
              <span className="text-2xl">✅</span>
              <div>
                <p className="text-sm font-extrabold text-bark">Adult Verification Complete</p>
                <p className="text-xs font-bold text-olive">{destinationTitle}</p>
              </div>
            </div>

            {externalUrl ? (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-barksoft">{description}</p>
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="storybook-btn flex w-full items-center justify-center rounded-2xl bg-amberlamp px-5 py-3.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
                >
                  {externalLabel}
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                {preferredPlan ? (
                  <p className="rounded-xl border border-bark/20 bg-amberglow/60 px-3.5 py-2 text-xs font-bold text-bark">
                    Selected interest: <strong>{preferredPlan}</strong>
                  </p>
                ) : null}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Link
                    href={route('join.show')}
                    onClick={onClose}
                    className="storybook-btn flex items-center justify-center rounded-2xl bg-amberlamp px-4 py-3 text-center text-sm font-extrabold text-bark hover:bg-amberdeep"
                  >
                    Membership Plans (CAD$)
                  </Link>
                  <Link
                    href={route('login')}
                    onClick={onClose}
                    className="storybook-btn flex items-center justify-center rounded-2xl bg-dusk px-4 py-3 text-center text-sm font-extrabold text-parchment hover:bg-duskdeep"
                  >
                    Parent Sign In
                  </Link>
                  <Link
                    href={route('parents.show', { redirect: 'register' })}
                    onClick={onClose}
                    className="storybook-btn flex items-center justify-center rounded-2xl bg-limestone px-4 py-3 text-center text-sm font-extrabold text-bark hover:bg-sanddark"
                  >
                    Create Adult Account
                  </Link>
                  <Link
                    href={route('printables.index')}
                    onClick={onClose}
                    className="storybook-btn flex items-center justify-center rounded-2xl bg-olive px-4 py-3 text-center text-sm font-extrabold text-parchment hover:bg-[#5B6E4A]"
                  >
                    Printable Calm Packs
                  </Link>
                </div>
                <p className="text-center text-[11px] font-semibold text-barksoft">
                  Note: Server-side adult verification is also enforced automatically before registration and Stripe checkout.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
