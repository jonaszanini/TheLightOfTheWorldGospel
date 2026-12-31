import GoogleAuthButton from '@/Components/GoogleAuthButton';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

export default function Login({ status, canResetPassword }) {
  const { googleAuth } = usePage().props;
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
          <Link href={route('register')} className="font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep">
            Register
          </Link>{' '}
          (adults only)
        </p>
      }
    >
      <Head title="Log in">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard variant="form" className="mx-auto w-full max-w-md p-7 pt-9 sm:p-8 sm:pt-10">
        <h1 className="font-story text-2xl font-bold text-bark sm:text-3xl">Parent Sign In</h1>
        <p className="mt-2 text-sm font-semibold text-barksoft">
          For parents, guardians, and teachers. This is not a child account.
        </p>

        {status ? (
          <p className="mt-4 rounded-xl border-2 border-bark bg-olivelight px-3.5 py-2 text-sm font-extrabold text-bark">
            {status}
          </p>
        ) : null}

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

          <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-barksoft">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-2 border-bark accent-olive"
              checked={data.remember}
              onChange={(event) => setData('remember', event.target.checked)}
            />
            Remember me
          </label>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
            {canResetPassword ? (
              <Link href={route('password.request')} className="text-sm font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep">
                Forgot password?
              </Link>
            ) : (
              <span />
            )}
            <StorybookButton type="submit" disabled={processing} variant="amber" className="px-6 py-3">
              Sign in
            </StorybookButton>
          </div>
        </form>

        {googleAuth?.enabled && googleAuth?.webClientId ? (
          <div className="mt-5 space-y-3 border-t-2 border-sanddark pt-5">
            <p className="text-center text-xs font-extrabold uppercase tracking-wider text-barksoft">
              Or continue with
            </p>
            <GoogleAuthButton label="Continue with Google" />
          </div>
        ) : null}
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
