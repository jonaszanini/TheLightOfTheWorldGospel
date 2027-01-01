import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head, useForm } from '@inertiajs/react';

export default function Gate({ prompt, inputLabel, hint, redirect, alreadyPassed }) {
  const { t } = useI18n();
  const { data, setData, post, processing, errors } = useForm({
    answer: '',
    redirect: redirect ?? '',
  });

  const submit = (event) => {
    event.preventDefault();
    post(route('parents.store'));
  };

  return (
    <AuthStorybookLayout>
      <Head title={t('auth.parents_gate.head_title')}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard className="mx-auto w-full max-w-lg overflow-hidden rounded-3xl bg-parchment">
        <div className="flex items-center gap-3 border-b border-[#E3D7C3] bg-dusk px-6 py-4 text-parchment">
          <span className="text-2xl" aria-hidden="true">🔐</span>
          <div>
            <h1 className="font-story text-xl font-bold text-parchment">
              {t('auth.parents_gate.title')}
            </h1>
            <p className="text-xs font-bold text-amberglow">
              {t('auth.parents_gate.subtitle')}
            </p>
          </div>
        </div>

        <div className="space-y-5 p-6 sm:p-7">
          <p className="rounded-2xl border border-[#E3D7C3] bg-limestone p-4 text-sm font-semibold text-bark">
            {t('auth.parents_gate.intro')}
          </p>

          {alreadyPassed ? (
            <p className="rounded-2xl border border-[#E3D7C3] bg-olivelight px-4 py-3 text-sm font-extrabold text-bark">
              {t('auth.parents_gate.already_passed')}
            </p>
          ) : null}

          <form className="space-y-4" onSubmit={submit} noValidate>
            <input type="hidden" name="redirect" value={data.redirect} readOnly />

            <div className="rounded-2xl border border-[#E3D7C3] bg-amberglow p-5 text-center">
              <span className="block text-xs font-extrabold uppercase tracking-wider text-amberdeep">
                {t('auth.parents_gate.challenge_eyebrow')}
              </span>
              <p className="mt-1.5 font-story text-xl font-bold text-bark sm:text-2xl">{prompt}</p>
            </div>

            <StorybookField
              id="answer"
              label={inputLabel}
              inputMode="numeric"
              autoComplete="off"
              value={data.answer}
              onChange={(event) => setData('answer', event.target.value)}
              error={errors.answer}
              hint={hint}
            />

            <StorybookButton
              type="submit"
              disabled={processing}
              variant="amber"
              className="w-full py-3.5 text-base"
            >
              {t('auth.parents_gate.continue_cta')}
            </StorybookButton>
          </form>

          <p className="border-t border-sanddark pt-3 text-[11px] font-semibold leading-relaxed text-barksoft">
            <strong>{t('auth.parents_gate.privacy_promise_label')}</strong> {t('auth.parents_gate.privacy_promise_body')}
          </p>
        </div>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
