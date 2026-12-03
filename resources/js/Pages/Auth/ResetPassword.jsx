import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, useForm } from '@inertiajs/react';

export default function ResetPassword({ token, email }) {
  const { data, setData, post, processing, errors, reset } = useForm({
    token,
    email,
    password: '',
    password_confirmation: '',
  });

  const submit = (event) => {
    event.preventDefault();
    post(route('password.store'), { onFinish: () => reset('password', 'password_confirmation') });
  };

  return (
    <AuthStorybookLayout>
      <Head title="Choose a new password">
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <StorybookCard variant="form" className="mx-auto w-full max-w-md p-8 pt-10">
        <h1 className="font-display text-2xl font-bold text-ink">Choose a new password</h1>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <StorybookField
            id="email"
            label="Email"
            type="email"
            value={data.email}
            onChange={(event) => setData('email', event.target.value)}
            error={errors.email}
          />
          <StorybookField
            id="password"
            label="New password"
            type="password"
            autoComplete="new-password"
            value={data.password}
            onChange={(event) => setData('password', event.target.value)}
            error={errors.password}
          />
          <StorybookField
            id="password_confirmation"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={data.password_confirmation}
            onChange={(event) => setData('password_confirmation', event.target.value)}
            error={errors.password_confirmation}
          />
          <StorybookButton type="submit" disabled={processing} className="w-full bg-gold px-6 py-3 text-ink">
            Save password
          </StorybookButton>
        </form>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}