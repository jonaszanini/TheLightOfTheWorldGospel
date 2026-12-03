import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
  const { data, setData, post, processing, errors, reset } = useForm({
    email: '',
    password: '',
    remember: false,
  });

  const submit = (event) => {
    event.preventDefault();
    post(route('login'), { onFinish: () => reset('password') });
  };

  return (
    <AuthStorybookLayout
      footer={
        <p>
          Need an account?{' '}
          <Link href={route('register')} className="font-bold text-sky underline">
            Register
          </Link>{' '}
          (adults only)
        </p>
      }
    >
      <Head title="Log in">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard variant="form" className="mx-auto w-full max-w-md p-8 pt-10">
        <h1 className="font-display text-2xl font-bold text-ink">Log in</h1>
        <p className="mt-2 text-sm font-semibold text-ink/80">For parents, guardians, and teachers. This is not a child account.</p>

        {status ? <p className="mt-4 text-sm font-semibold text-meadow">{status}</p> : null}

        <form className="mt-6 space-y-4" onSubmit={submit}>
          <StorybookField
            id="email"
            label="Email"
            type="email"
            autoComplete="username"
            value={data.email}
            onChange={(event) => setData('email', event.target.value)}
            error={errors.email}
          />

          <StorybookField
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            value={data.password}
            onChange={(event) => setData('password', event.target.value)}
            error={errors.password}
          />

          <label className="flex items-center gap-2 text-sm font-semibold text-ink/80">
            <input
              type="checkbox"
              checked={data.remember}
              onChange={(event) => setData('remember', event.target.checked)}
            />
            Remember me
          </label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {canResetPassword ? (
              <Link href={route('password.request')} className="text-sm font-bold text-sky underline">
                Forgot password?
              </Link>
            ) : (
              <span />
            )}
            <StorybookButton type="submit" disabled={processing} className="bg-gold px-6 py-3 text-ink">
              Sign in
            </StorybookButton>
          </div>
        </form>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}