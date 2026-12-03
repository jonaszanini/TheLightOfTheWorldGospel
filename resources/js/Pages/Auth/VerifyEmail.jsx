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
      <StorybookCard variant="form" className="mx-auto w-full max-w-md p-8 pt-10">
        <h1 className="font-display text-2xl font-bold text-ink">Verify your email</h1>
        <p className="mt-2 text-sm font-semibold text-ink/85">
          We sent a link to your inbox. Email is logged locally in development until Jonas approves production mail.
        </p>
        {status === 'verification-link-sent' ? (
          <p className="mt-4 text-sm font-semibold text-meadow">A new link is on its way.</p>
        ) : null}
        <form className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" onSubmit={submit}>
          <StorybookButton type="submit" disabled={processing} className="bg-gold px-5 py-2 text-ink">
            Resend email
          </StorybookButton>
          <Link href={route('logout')} method="post" as="button" className="text-sm font-bold text-sky underline">
            Log out
          </Link>
        </form>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}