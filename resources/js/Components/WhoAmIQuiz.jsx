import { useI18n } from '@/hooks/useI18n';
import { useState } from 'react';

export default function WhoAmIQuiz({ id = 'interactive-quiz' }) {
  const { t } = useI18n();
  const [revealedStep, setRevealedStep] = useState(1);
  const [selectedAnswer, setSelectedAnswer] = useState(null);

  const revealUpTo = (step) => {
    setRevealedStep((current) => Math.max(current, step));
  };

  const handleAnswer = (choice) => {
    setSelectedAnswer(choice);
    if (choice === 'zechariah') {
      setRevealedStep(3);
    }
  };

  const resetQuiz = () => {
    setRevealedStep(1);
    setSelectedAnswer(null);
  };

  const choices = [
    { key: 'king-david', emoji: '🪨', label: t('common.who_am_i.choice_king_david') },
    { key: 'zechariah', emoji: '🪵', label: t('common.who_am_i.choice_zechariah') },
    { key: 'noah', emoji: '🕊️', label: t('common.who_am_i.choice_noah') },
  ];

  return (
    <section id={id} className="scroll-mt-28 border-b border-[#E3D7C3] bg-dusk py-16 text-parchment sm:scroll-mt-32 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl space-y-3 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E3D7C3] bg-amberglow px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-bark">
            🪵 {t('common.who_am_i.eyebrow')}
          </span>
          <h2 className="font-story text-3xl font-bold text-parchment sm:text-4xl">
            {t('common.who_am_i.title')}
          </h2>
          <p className="text-base font-semibold text-dusklight">
            {t('common.who_am_i.description')}
          </p>
        </div>

        <div className="storybook-card rounded-3xl bg-parchment p-6 text-bark sm:p-9">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left Visual: Wooden Wax Writing Tablet SVG */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl border border-[#E3D7C3] bg-limestone p-5 text-center">
                <svg
                  viewBox="0 0 280 230"
                  className="mx-auto h-auto w-full max-w-[250px]"
                  role="img"
                  aria-label={t('common.who_am_i.tablet_aria')}
                >
                  <circle cx="140" cy="115" r="86" fill="#FFF3D1" stroke="#E5D3B3" strokeWidth="2" />
                  <rect x="48" y="34" width="174" height="156" rx="14" fill="#B6763E" stroke="#2B1D14" strokeWidth="3" />
                  <rect x="64" y="50" width="142" height="124" rx="8" fill="#463529" stroke="#2B1D14" strokeWidth="2.5" />
                  <path d="M84 85 Q135 80 184 87" stroke="#FFF3D1" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                  <text
                    x="135"
                    y="122"
                    textAnchor="middle"
                    fill="#FFF3D1"
                    fontFamily="Fraunces, Georgia, serif"
                    fontWeight="bold"
                    fontSize="19"
                  >
                    {t('common.who_am_i.tablet_word')}
                  </text>
                  <path d="M96 144 Q135 148 174 143" stroke="#E09F3E" strokeWidth="3" strokeLinecap="round" fill="none" />
                  <g transform="translate(185, 65) rotate(28)">
                    <rect x="0" y="0" width="12" height="115" rx="5" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2.5" />
                    <polygon points="0,115 12,115 6,130" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
                  </g>
                </svg>
                <p className="mt-2 text-xs font-extrabold text-barksoft">
                  {t('common.who_am_i.scripture_hint')}
                </p>
              </div>
            </div>

            {/* Right Interactive Clues & Answer Choices */}
            <div className="space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => revealUpTo(1)}
                  className="storybook-btn rounded-xl bg-amberlamp px-4 py-2 text-xs font-extrabold text-bark sm:text-sm"
                >
                  {t('common.who_am_i.clue_1_btn')}
                </button>
                <button
                  type="button"
                  onClick={() => revealUpTo(2)}
                  className={`storybook-btn rounded-xl px-4 py-2 text-xs font-extrabold text-bark sm:text-sm ${
                    revealedStep >= 2 ? 'bg-amberlamp' : 'bg-limestone hover:bg-sanddark'
                  }`}
                >
                  {revealedStep >= 2
                    ? t('common.who_am_i.clue_2_revealed')
                    : `🔒 ${t('common.who_am_i.clue_2_locked')}`}
                </button>
                <button
                  type="button"
                  onClick={() => revealUpTo(3)}
                  className={`storybook-btn rounded-xl px-4 py-2 text-xs font-extrabold text-bark sm:text-sm ${
                    revealedStep >= 3 ? 'bg-amberlamp' : 'bg-limestone hover:bg-sanddark'
                  }`}
                >
                  {revealedStep >= 3
                    ? t('common.who_am_i.clue_3_revealed')
                    : `🔒 ${t('common.who_am_i.clue_3_locked')}`}
                </button>
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl border border-[#E3D7C3] bg-amberglow/70 p-4">
                  <span className="block text-xs font-extrabold uppercase text-amberdeep">
                    {t('common.who_am_i.clue_1_label')}
                  </span>
                  <p className="mt-0.5 text-base font-bold text-bark">
                    {t('common.who_am_i.clue_1_text')}
                  </p>
                </div>

                {revealedStep >= 2 ? (
                  <div className="rounded-2xl border border-[#E3D7C3] bg-olivelight p-4">
                    <span className="block text-xs font-extrabold uppercase text-olivedeep">
                      {t('common.who_am_i.clue_2_label')}
                    </span>
                    <p className="mt-0.5 text-base font-bold text-bark">
                      {t('common.who_am_i.clue_2_text')}
                    </p>
                  </div>
                ) : null}

                {revealedStep >= 3 ? (
                  <div className="rounded-2xl border border-[#E3D7C3] bg-dusklight p-4">
                    <span className="block text-xs font-extrabold uppercase text-dusk">
                      {t('common.who_am_i.clue_3_label')}
                    </span>
                    <p className="mt-0.5 text-base font-bold text-bark">
                      {t('common.who_am_i.clue_3_text')}
                    </p>
                  </div>
                ) : null}
              </div>

              <div className="pt-1">
                <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-barksoft">
                  {t('common.who_am_i.tap_answer')}
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {choices.map((choice) => {
                    const isSelected = selectedAnswer === choice.key;
                    const highlightClass =
                      isSelected && choice.key === 'zechariah'
                        ? 'bg-olivelight'
                        : isSelected
                          ? 'bg-amberglow'
                          : 'bg-parchment hover:bg-limestone';

                    return (
                      <button
                        key={choice.key}
                        type="button"
                        onClick={() => handleAnswer(choice.key)}
                        className={`storybook-btn flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold text-bark ${highlightClass}`}
                      >
                        <span aria-hidden="true">{choice.emoji}</span>
                        <span>{choice.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedAnswer === 'zechariah' ? (
                <div className="rounded-2xl border border-[#E3D7C3] bg-olivelight p-4 text-bark">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="text-2xl" aria-hidden="true">🌟✨🌟</span>
                      <div>
                        <p className="font-story text-lg font-bold text-bark">
                          {t('common.who_am_i.correct_title')}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-barksoft">
                          {t('common.who_am_i.correct_prefix')}{' '}
                          <strong>{t('common.who_am_i.correct_quote')}</strong>{' '}
                          {t('common.who_am_i.correct_suffix')}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={resetQuiz}
                      className="text-xs font-extrabold text-dusk underline underline-offset-4 hover:text-bark"
                    >
                      {t('common.who_am_i.play_again')}
                    </button>
                  </div>
                </div>
              ) : selectedAnswer ? (
                <div className="rounded-2xl border border-[#E3D7C3] bg-amberglow p-4 text-bark">
                  <p className="text-sm font-bold">
                    🌿 {t('common.who_am_i.retry_text')}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
