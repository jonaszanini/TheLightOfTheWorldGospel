import { useI18n } from '@/hooks/useI18n';
import { Link } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

const FIRST_VALUES = [7, 8, 9, 11, 12, 14, 15];
const SECOND_VALUES = [4, 5, 6, 7, 8];

function createChallenge(t) {
  const aVal = FIRST_VALUES[Math.floor(Math.random() * FIRST_VALUES.length)];
  const bVal = SECOND_VALUES[Math.floor(Math.random() * SECOND_VALUES.length)];
  const usePlus = Math.random() > 0.35;
  const first = t(`common.parental_gate.numbers.${aVal}`);
  const second = t(`common.parental_gate.numbers.${bVal}`);

  if (usePlus) {
    return {
      prompt: t('common.parental_gate.prompt_plus', { first, second }),
      answer: aVal + bVal,
    };
  }

  return {
    prompt: t('common.parental_gate.prompt_minus', { first, second }),
    answer: aVal - bVal,
  };
}

export default function ParentalGateModal({
  isOpen,
  destinationTitle,
  description,
  externalUrl = null,
  externalLabel,
  preferredPlan = '',
  onClose,
}) {
  const { t } = useI18n();
  const resolvedTitle = destinationTitle ?? t('common.parental_gate.default_title');
  const resolvedDescription = description ?? t('common.parental_gate.default_description');
  const resolvedExternalLabel = externalLabel ?? t('common.parental_gate.default_external_label');

  const nextChallenge = useCallback(() => createChallenge(t), [t]);
  const [challenge, setChallenge] = useState(() => createChallenge(t));
  const [inputValue, setInputValue] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    setChallenge(nextChallenge());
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
  }, [isOpen, resolvedTitle, onClose, nextChallenge]);

  if (!isOpen) {
    return null;
  }

  const verifyAnswer = () => {
    const parsed = parseInt(inputValue.trim(), 10);
    if (parsed === challenge.answer) {
      setErrorMsg('');
      setUnlocked(true);
    } else {
      setErrorMsg(t('common.parental_gate.error_mismatch'));
      setInputValue('');
      setChallenge(nextChallenge());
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
        <div className="flex items-center justify-between border-b border-duskdeep/30 bg-dusk px-6 py-4 text-parchment">
          <div className="flex items-center gap-2.5">
            <span className="text-xl" aria-hidden="true">🔐</span>
            <div>
              <h3 id="gateHeading" className="font-story text-lg font-bold text-parchment">
                {t('common.parental_gate.heading')}
              </h3>
              <p className="text-[11px] font-bold text-amberglow">
                {t('common.parental_gate.subheading')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.parental_gate.close_aria')}
            className="rounded-lg border border-parchment/30 px-2.5 py-1 text-sm font-extrabold text-parchment hover:text-amberglow"
          >
            ✕
          </button>
        </div>

        {!unlocked ? (
          <div className="space-y-5 p-6">
            <div className="rounded-2xl border border-[#E3D7C3] bg-limestone p-4">
              <p className="text-sm font-extrabold text-bark">{resolvedTitle}</p>
              <p className="mt-1 text-xs font-semibold text-barksoft">{resolvedDescription}</p>
            </div>

            <div className="space-y-2">
              <label htmlFor="gateMathInput" className="block text-sm font-extrabold text-bark">
                {t('common.parental_gate.solve_label')}
              </label>
              <div className="rounded-2xl border border-[#E3D7C3] bg-amberglow p-4 text-center">
                <span className="block text-xs font-extrabold uppercase text-amberdeep">
                  {t('common.parental_gate.type_number_for')}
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
                onClick={verifyAnswer}
                className="storybook-btn shrink-0 rounded-xl bg-amberlamp px-6 py-3.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
              >
                {t('common.parental_gate.continue_btn')}
              </button>
            </div>

            {errorMsg ? (
              <p className="rounded-xl border border-coral bg-coral/15 px-3.5 py-2 text-xs font-extrabold text-coral">
                {errorMsg}
              </p>
            ) : null}

            <div className="border-t border-sanddark pt-2 text-[11px] font-semibold leading-relaxed text-barksoft">
              <strong>{t('common.parental_gate.privacy_prefix')}</strong>{' '}
              {t('common.parental_gate.privacy_body')}{' '}
              <Link
                href={route('privacy')}
                onClick={onClose}
                className="font-extrabold text-dusk underline decoration-amberlamp underline-offset-2 hover:text-amberdeep"
              >
                {t('common.parental_gate.privacy_link')}
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-5 p-6">
            <div className="flex items-center gap-3 rounded-2xl border border-[#E3D7C3] bg-olivelight p-4">
              <span className="text-2xl" aria-hidden="true">✅</span>
              <div>
                <p className="text-sm font-extrabold text-bark">
                  {t('common.parental_gate.verified_title')}
                </p>
                <p className="text-xs font-bold text-olivedeep">{resolvedTitle}</p>
              </div>
            </div>

            {externalUrl ? (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-barksoft">{resolvedDescription}</p>
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onClose}
                  className="storybook-btn flex w-full items-center justify-center rounded-2xl bg-amberlamp px-5 py-3.5 text-sm font-extrabold text-bark hover:bg-amberdeep"
                >
                  {resolvedExternalLabel}
                </a>
              </div>
            ) : (
              <div className="space-y-3">
                {preferredPlan ? (
                  <p className="rounded-xl border border-[#E3D7C3] bg-amberglow/60 px-3.5 py-2 text-xs font-bold text-bark">
                    {t('common.parental_gate.selected_interest')} <strong>{preferredPlan}</strong>
                  </p>
                ) : null}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Link
                    href={route('join.show')}
                    onClick={onClose}
                    className="storybook-btn flex items-center justify-center rounded-2xl bg-amberlamp px-4 py-3 text-center text-sm font-extrabold text-bark hover:bg-amberdeep"
                  >
                    {t('common.parental_gate.btn_plans')}
                  </Link>
                  <Link
                    href={route('login')}
                    onClick={onClose}
                    className="storybook-btn flex items-center justify-center rounded-2xl bg-dusk px-4 py-3 text-center text-sm font-extrabold text-parchment hover:bg-duskdeep"
                  >
                    {t('common.parental_gate.btn_signin')}
                  </Link>
                  <Link
                    href={route('parents.show', { redirect: 'register' })}
                    onClick={onClose}
                    className="storybook-btn flex items-center justify-center rounded-2xl bg-limestone px-4 py-3 text-center text-sm font-extrabold text-bark hover:bg-sanddark"
                  >
                    {t('common.parental_gate.btn_create_account')}
                  </Link>
                  <Link
                    href={route('printables.index')}
                    onClick={onClose}
                    className="storybook-btn flex items-center justify-center rounded-2xl bg-olivedeep px-4 py-3 text-center text-sm font-extrabold text-parchment hover:bg-[#3F4F33]"
                  >
                    {t('common.parental_gate.btn_printables')}
                  </Link>
                </div>
                <p className="text-center text-[11px] font-semibold text-barksoft">
                  {t('common.parental_gate.server_note')}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
