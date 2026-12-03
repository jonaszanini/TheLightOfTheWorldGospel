import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function ForgotPassword({ status }) {
  const { data, setData, post, processing, errors } = useForm({ email: '' });

  const submit = (event) => {
    event.preventDefault();
    post(route('password.email'));
  };

  return (
    <AuthStorybookLayout
      footer={
        <Link href={route('login')} className="font-bold text-sky underline">
          Back to login
        </Link>
      }
    >
      <Head title="Forgot password">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard variant="form" className="mx-auto w-full max-w-md p-8 pt-10">
        <h1 className="font-display text-2xl font-bold text-ink">Reset your password</h1>
        <p className="mt-2 text-sm font-semibold text-ink/80">We will email a reset link if this address belongs to an adult account.</p>
        {status ? <p className="mt-4 text-sm font-semibold text-meadow">{status}</p> : null}

        <form className="mt-6 space-y-4" onSubmit={submit}>
          <StorybookField
            id="email"
            label="Email"
            type="email"
            value={data.email}
            onChange={(event) => setData('email', event.target.value)}
            error={errors.email}
          />
          <StorybookButton type="submit" disabled={processing} className="w-full bg-gold px-6 py-3 text-ink">
            Email reset link
          </StorybookButton>
        </form>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}