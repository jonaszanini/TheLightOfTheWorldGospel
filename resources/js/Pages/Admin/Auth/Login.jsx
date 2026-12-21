import LampLogo from '@/Components/LampLogo';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import { Head, Link, useForm } from '@inertiajs/react';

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

      <div className="paper-texture form-page-bg flex min-h-screen flex-col items-center justify-center px-4 py-10">
        <StorybookCard className="w-full max-w-md overflow-hidden rounded-3xl bg-parchment">
          {/* Judea Dusk Brand Header */}
          <div className="flex items-center gap-3.5 border-b-2 border-bark bg-dusk px-6 py-5 text-parchment">
            <LampLogo className="h-12 w-12" decorative />
            <div>
              <h1 className="font-story text-xl font-bold text-parchment">Admin Studio Sign In</h1>
              <p className="text-xs font-bold text-amberglow">
                Authorized Site Owners Only • No Public Registration
              </p>
            </div>
          </div>

          <form className="space-y-5 p-6 sm:p-8" onSubmit={submit}>
            <StorybookField
              id="email"
              label="Admin Email"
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
              Remember this device
            </label>

            <StorybookButton
              type="submit"
              disabled={processing}
              variant="amber"
              className="w-full py-3.5 text-base"
            >
              Sign in to Admin Studio
            </StorybookButton>
          </form>
        </StorybookCard>

        <p className="mt-6 text-center text-xs font-semibold text-barksoft">
          <Link href={route('home')} className="text-dusk underline underline-offset-4 hover:text-amberdeep">
            ← Back to Public Sanctuary
          </Link>
        </p>
      </div>
    </>
  );
}
