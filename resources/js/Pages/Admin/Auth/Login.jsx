import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import { Head, useForm } from '@inertiajs/react';

export default function AdminLogin() {
  const { data, setData, post, processing, errors } = useForm({
    email: '',
    password: '',
    remember: false,
  });

  const submit = (event) => {
    event.preventDefault();
    post(route('admin.login.store'));
  };

  return (
    <>
      <Head title="Admin login">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="form-page-bg flex min-h-screen items-center justify-center px-4 py-10">
        <StorybookCard variant="form" className="w-full max-w-md p-8 pt-10">
          <h1 className="font-display text-2xl font-bold text-ink">Admin sign in</h1>
          <p className="mt-2 text-sm font-semibold text-ink/80">For site owners only. No public registration.</p>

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

            <StorybookButton type="submit" disabled={processing} className="w-full bg-gold px-6 py-3 text-ink">
              Sign in
            </StorybookButton>
          </form>
        </StorybookCard>
      </div>
    </>
  );
}