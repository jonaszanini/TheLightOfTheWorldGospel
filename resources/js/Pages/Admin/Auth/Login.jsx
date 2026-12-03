import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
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

      <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-10">
        <StorybookCard className="w-full max-w-md p-8">
          <h1 className="font-display text-2xl font-bold text-ink">Admin sign in</h1>
          <p className="mt-2 text-sm font-semibold text-ink/80">For site owners only. No public registration.</p>

          <form className="mt-6 space-y-4" onSubmit={submit}>
            <div>
              <label htmlFor="email" className="block font-display text-sm font-semibold text-ink">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold text-ink"
                value={data.email}
                onChange={(event) => setData('email', event.target.value)}
              />
              <InputError message={errors.email} className="mt-1" />
            </div>

            <div>
              <label htmlFor="password" className="block font-display text-sm font-semibold text-ink">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold text-ink"
                value={data.password}
                onChange={(event) => setData('password', event.target.value)}
              />
              <InputError message={errors.password} className="mt-1" />
            </div>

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