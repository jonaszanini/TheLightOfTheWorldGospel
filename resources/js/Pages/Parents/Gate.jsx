import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { formPanelClass } from '@/lib/formControls';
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

      <StorybookCard variant="form" className="mx-auto w-full max-w-md p-8 pt-10">
        <h1 className="font-display text-2xl font-bold text-ink">For parents and guardians</h1>
        <p className="mt-2 text-sm font-semibold text-ink/85">
          Registration, membership, and email signup are for adults only. Please complete this quick check.
        </p>

        {alreadyPassed ? (
          <p className="mt-4 rounded-xl border border-meadow/40 bg-meadowLight/35 px-3 py-2 text-sm font-semibold text-ink">
            You already passed this check recently. You can continue to the page you wanted.
          </p>
        ) : null}

        <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
          <input type="hidden" name="redirect" value={data.redirect} readOnly />
          <p className={formPanelClass}>{prompt}</p>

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

          <StorybookButton type="submit" disabled={processing} className="w-full bg-sky px-6 py-3 text-white">
            Continue
          </StorybookButton>
        </form>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}