import { useEffect, useRef, useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { useAppI18n } from '../lib/i18n.jsx';

const FIRST_VALUES = [7, 8, 9, 11, 12, 14, 15];
const SECOND_VALUES = [4, 5, 6, 7, 8];

const ENGLISH_NUMBER_WORDS = {
  4: 'four',
  5: 'five',
  6: 'six',
  7: 'seven',
  8: 'eight',
  9: 'nine',
  11: 'eleven',
  12: 'twelve',
  14: 'fourteen',
  15: 'fifteen',
};

function formatChallengePrompt(challenge, t) {
  if (!challenge) {
    return '';
  }
  const firstWord = typeof t === 'function'
    ? t(`common.parental_gate.numbers.${challenge.firstVal}`)
    : ENGLISH_NUMBER_WORDS[challenge.firstVal] || String(challenge.firstVal);
  const secondWord = typeof t === 'function'
    ? t(`common.parental_gate.numbers.${challenge.secondVal}`)
    : ENGLISH_NUMBER_WORDS[challenge.secondVal] || String(challenge.secondVal);

  if (typeof t === 'function') {
    return t(challenge.usePlus ? 'common.parental_gate.prompt_plus' : 'common.parental_gate.prompt_minus', {
      first: firstWord,
      second: secondWord,
    });
  }
  return challenge.usePlus ? `${firstWord} plus ${secondWord}` : `${firstWord} minus ${secondWord}`;
}

export function createParentalChallenge(t) {
  const firstVal = FIRST_VALUES[Math.floor(Math.random() * FIRST_VALUES.length)];
  const secondVal = SECOND_VALUES[Math.floor(Math.random() * SECOND_VALUES.length)];
  const usePlus = Math.random() > 0.35;

  const challenge = {
    firstVal,
    secondVal,
    usePlus,
    answer: usePlus ? firstVal + secondVal : firstVal - secondVal,
  };

  return {
    ...challenge,
    prompt: formatChallengePrompt(challenge, t),
  };
}

/**
 * Reusable COPPA & PIPEDA Math Word-Problem Parental Gate.
 * Supports both modal mode (`inline={false}`) and inline card mode (`inline={true}`).
 */
export default function ParentalGate({
  isOpen = true,
  inline = false,
  destinationTitle,
  description,
  actionLabel,
  onSuccess,
  onClose,
}) {
  const { t } = useAppI18n();
  const [challenge, setChallenge] = useState(() => createParentalChallenge(t));
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const inputRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const prevIsOpenRef = useRef(isOpen);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const resolvedTitle = destinationTitle || t('common.parental_gate.default_title');
  const resolvedDescription = description || t('common.parental_gate.default_description');
  const resolvedActionLabel = actionLabel || t('common.parental_gate.continue_btn');
  const promptText = formatChallengePrompt(challenge, t);

  useEffect(() => {
    const wasOpen = prevIsOpenRef.current;
    prevIsOpenRef.current = isOpen;

    if (!isOpen) {
      return undefined;
    }

    if (!wasOpen) {
      setChallenge(createParentalChallenge(t));
      setInputValue('');
      setErrorMsg('');
    }

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !inline && typeof onCloseRef.current === 'function') {
        onCloseRef.current();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, inline]);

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

    setErrorMsg(t('common.parental_gate.error_mismatch'));
    setInputValue('');
    setChallenge(createParentalChallenge(t));
    inputRef.current?.focus();
  };

  const cardContent = (
    <div className="storybook-card w-full max-w-lg overflow-hidden rounded-3xl bg-parchment">
      <div className="flex items-center justify-between border-b border-[#E3D7C3] bg-dusk px-5 py-4 text-parchment sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E3D7C3] bg-amberglow text-bark">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 id="parentalGateHeading" className="font-story text-lg font-bold text-parchment">
              {t('common.parental_gate.heading')}
            </h3>
            <p className="text-[11px] font-bold text-amberglow">
              {t('common.parental_gate.subheading')}
            </p>
          </div>
        </div>
        {!inline && typeof onClose === 'function' ? (
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.parental_gate.close_aria')}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-parchment/30 text-parchment hover:text-amberglow"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <div className="rounded-2xl border border-[#E3D7C3] bg-limestone p-4">
          <p className="text-sm font-extrabold text-bark">{resolvedTitle}</p>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-barksoft">
            {resolvedDescription}
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="lotwGateMathInput" className="block text-sm font-extrabold text-bark">
            {t('common.parental_gate.solve_label')}
          </label>
          <div className="rounded-2xl border border-[#E3D7C3] bg-amberglow p-4 text-center">
            <span className="block text-xs font-extrabold uppercase tracking-wider text-amberdeep">
              {t('common.parental_gate.type_number_for')}
            </span>
            <p
              data-testid="parental-gate-prompt"
              className="mt-1 font-story text-2xl font-bold text-bark"
            >
              {promptText}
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
            placeholder={t('common.parental_gate.placeholder')}
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                verifyAnswer();
              }
            }}
            className="w-full rounded-xl border border-[#E3D7C3] bg-white px-4 py-3 text-base font-extrabold text-bark focus:outline-none focus:ring-2 focus:ring-amberlamp"
          />
          <button
            type="button"
            data-testid="parental-gate-submit"
            onClick={verifyAnswer}
            className="storybook-btn shrink-0 rounded-xl bg-amberlamp px-5 py-3.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
          >
            {resolvedActionLabel}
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
            <strong>{t('common.parental_gate.privacy_prefix')}</strong> {t('common.parental_gate.privacy_body')}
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
