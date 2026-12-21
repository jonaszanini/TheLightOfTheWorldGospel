import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, useForm } from '@inertiajs/react';

export default function Gate({ prompt, inputLabel, hint, redirect, alreadyPassed }) {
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
      <Head title="For parents and guardians">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard className="mx-auto w-full max-w-lg overflow-hidden rounded-3xl bg-parchment">
        <div className="flex items-center gap-3 border-b-2 border-bark bg-dusk px-6 py-4 text-parchment">
          <span className="text-2xl" aria-hidden="true">🔐</span>
          <div>
            <h1 className="font-story text-xl font-bold text-parchment">
              For parents and guardians
            </h1>
            <p className="text-xs font-bold text-amberglow">
              COPPA &amp; PIPEDA Child-Safety Verification
            </p>
          </div>
        </div>

        <div className="space-y-5 p-6 sm:p-7">
          <p className="rounded-2xl border-2 border-bark bg-limestone p-4 text-sm font-semibold text-bark">
            Registration, membership, and email signup are for grown-ups only. Please complete this quick adult check to continue.
          </p>

          {alreadyPassed ? (
            <p className="rounded-2xl border-2 border-bark bg-olivelight px-4 py-3 text-sm font-extrabold text-bark">
              ✅ You already passed this check recently. You can continue right away.
            </p>
          ) : null}

          <form className="space-y-4" onSubmit={submit} noValidate>
            <input type="hidden" name="redirect" value={data.redirect} readOnly />

            <div className="rounded-2xl border-2 border-bark bg-amberglow p-5 text-center">
              <span className="block text-xs font-extrabold uppercase tracking-wider text-amberdeep">
                Adult Verification Challenge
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
              Continue →
            </StorybookButton>
          </form>

          <p className="border-t border-sanddark pt-3 text-[11px] font-semibold leading-relaxed text-barksoft">
            <strong>Privacy Promise:</strong> Children’s personal data is never collected, tracked, or stored on thelightoftheworldgospel.com. Only verified parents, guardians, and educators may create accounts or authorize subscriptions.
          </p>
        </div>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
