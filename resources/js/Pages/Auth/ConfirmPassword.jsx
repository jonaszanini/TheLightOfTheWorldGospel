import StorybookButton from '@/Components/StorybookButton';
import StorybookField from '@/Components/StorybookField';
import GuestLayout from '@/Layouts/GuestLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head, useForm } from '@inertiajs/react';

export default function ConfirmPassword() {
  const { t } = useI18n();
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
      <Head title={t('auth.confirm_password.head_title')}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <h1 className="font-story text-2xl font-bold text-bark">{t('auth.confirm_password.title')}</h1>
      <p className="mt-2 text-sm font-semibold text-barksoft">
        {t('auth.confirm_password.subtitle')}
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <StorybookField
          id="password"
          type="password"
          name="password"
          label={t('auth.confirm_password.password_label')}
          autoComplete="current-password"
          value={data.password}
          onChange={(event) => setData('password', event.target.value)}
          error={errors.password}
        />

        <div className="flex justify-end">
          <StorybookButton type="submit" variant="amber" disabled={processing}>
            {t('auth.confirm_password.submit')}
          </StorybookButton>
        </div>
      </form>
    </GuestLayout>
  );
}
