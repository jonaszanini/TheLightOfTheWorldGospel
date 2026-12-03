import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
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

      <StorybookCard className="mx-auto w-full max-w-md p-8">
        <h1 className="font-display text-2xl font-bold text-ink">For parents and guardians</h1>
        <p className="mt-2 text-sm font-semibold text-ink/85">
          Registration, membership, and email signup are for adults only. Please complete this quick check.
        </p>

        {alreadyPassed ? (
          <p className="mt-4 rounded-xl border-2 border-meadow bg-meadowLight/40 px-3 py-2 text-sm font-semibold text-ink">
            You already passed this check recently. You can continue to the page you wanted.
          </p>
        ) : null}

        <form className="mt-6 space-y-4" onSubmit={submit} noValidate>
          <input type="hidden" name="redirect" value={data.redirect} readOnly />
          <p className="rounded-xl border-2 border-ink/20 bg-linen px-3 py-3 text-sm font-semibold text-ink">{prompt}</p>

          <div>
            <label htmlFor="answer" className="block font-display text-sm font-semibold text-ink">
              {inputLabel}
            </label>
            <input
              id="answer"
              name="answer"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold text-ink"
              value={data.answer}
              onChange={(event) => setData('answer', event.target.value)}
            />
            {hint ? <p className="mt-1 text-xs font-semibold text-ink/70">{hint}</p> : null}
            <InputError message={errors.answer} className="mt-1" />
          </div>

          <StorybookButton type="submit" disabled={processing} className="w-full bg-sky px-6 py-3 text-white">
            Continue
          </StorybookButton>
        </form>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}