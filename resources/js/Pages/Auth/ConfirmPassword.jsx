import StorybookButton from '@/Components/StorybookButton';
import StorybookField from '@/Components/StorybookField';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';

export default function ConfirmPassword() {
  const { data, setData, post, processing, errors, reset } = useForm({
    password: '',
  });

  const submit = (event) => {
    event.preventDefault();
    post(route('password.confirm'), {
      onFinish: () => reset('password'),
    });
  };

  return (
    <GuestLayout>
      <Head title="Confirm Password">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <h1 className="font-story text-2xl font-bold text-bark">Confirm Password</h1>
      <p className="mt-2 text-sm font-semibold text-barksoft">
        This is a secure adult area. Please confirm your password before continuing.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <StorybookField
          id="password"
          type="password"
          name="password"
          label="Password"
          autoComplete="current-password"
          value={data.password}
          onChange={(event) => setData('password', event.target.value)}
          error={errors.password}
        />

        <div className="flex justify-end">
          <StorybookButton type="submit" variant="amber" disabled={processing}>
            Confirm
          </StorybookButton>
        </div>
      </form>
    </GuestLayout>
  );
}
