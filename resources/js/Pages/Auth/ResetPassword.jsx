import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head, useForm } from '@inertiajs/react';

export default function ResetPassword({ token, email }) {
  const { t } = useI18n();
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
      <Head title={t('auth.reset_password.head_title')}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <StorybookCard variant="form" className="mx-auto w-full max-w-md p-7 pt-9 sm:p-8 sm:pt-10">
        <h1 className="font-story text-2xl font-bold text-bark">{t('auth.reset_password.title')}</h1>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          <StorybookField
            id="email"
            label={t('auth.reset_password.email_label')}
            type="email"
            value={data.email}
            onChange={(event) => setData('email', event.target.value)}
            error={errors.email}
          />
          <StorybookField
            id="password"
            label={t('auth.reset_password.password_label')}
            type="password"
            autoComplete="new-password"
            value={data.password}
            onChange={(event) => setData('password', event.target.value)}
            error={errors.password}
          />
          <StorybookField
            id="password_confirmation"
            label={t('auth.reset_password.confirm_password_label')}
            type="password"
            autoComplete="new-password"
            value={data.password_confirmation}
            onChange={(event) => setData('password_confirmation', event.target.value)}
            error={errors.password_confirmation}
          />
          <StorybookButton type="submit" disabled={processing} variant="amber" className="w-full py-3">
            {t('auth.reset_password.submit')}
          </StorybookButton>
        </form>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
