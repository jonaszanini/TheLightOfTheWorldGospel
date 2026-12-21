import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function VerifyEmail({ status }) {
  const { post, processing } = useForm({});

  const submit = (event) => {
    event.preventDefault();
    post(route('verification.send'));
  };

  return (
    <AuthStorybookLayout>
      <Head title="Verify email">
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <StorybookCard variant="form" className="mx-auto w-full max-w-md p-7 pt-9 sm:p-8 sm:pt-10">
        <h1 className="font-story text-2xl font-bold text-bark">Verify your email</h1>
        <p className="mt-2 text-sm font-semibold text-barksoft">
          We sent a verification link to your inbox. Please click it to unlock your family account and downloads.
        </p>
        {status === 'verification-link-sent' ? (
          <p className="mt-4 rounded-xl border-2 border-bark bg-olivelight px-3.5 py-2 text-sm font-extrabold text-bark">
            A new verification link is on its way to your inbox.
          </p>
        ) : null}
        <form className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" onSubmit={submit}>
          <StorybookButton type="submit" disabled={processing} variant="amber" className="px-5 py-2.5">
            Resend email
          </StorybookButton>
          <Link href={route('logout')} method="post" as="button" className="text-sm font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep">
            Log out
          </Link>
        </form>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
