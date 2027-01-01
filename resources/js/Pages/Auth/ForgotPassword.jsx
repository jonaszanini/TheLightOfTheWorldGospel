import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link, useForm } from '@inertiajs/react';

export default function ForgotPassword({ status }) {
  const { t } = useI18n();
  const { data, setData, post, processing, errors } = useForm({ email: '' });

  const submit = (event) => {
    event.preventDefault();
    post(route('password.email'));
  };

  return (
    <AuthStorybookLayout
      footer={
        <Link href={route('login')} className="font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep">
          {t('auth.forgot_password.back_to_login')}
        </Link>
      }
    >
      <Head title={t('auth.forgot_password.head_title')}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard variant="form" className="mx-auto w-full max-w-md p-7 pt-9 sm:p-8 sm:pt-10">
        <h1 className="font-story text-2xl font-bold text-bark">{t('auth.forgot_password.title')}</h1>
        <p className="mt-2 text-sm font-semibold text-barksoft">
          {t('auth.forgot_password.subtitle')}
        </p>
        {status ? (
          <p className="mt-4 rounded-xl border border-[#E3D7C3] bg-olivelight px-3.5 py-2 text-sm font-extrabold text-bark">
            {status}
          </p>
        ) : null}

        <form className="mt-6 space-y-4" onSubmit={submit}>
          <StorybookField
            id="email"
            label={t('auth.forgot_password.email_label')}
            type="email"
            value={data.email}
            onChange={(event) => setData('email', event.target.value)}
            error={errors.email}
          />
          <StorybookButton type="submit" disabled={processing} variant="amber" className="w-full py-3">
            {t('auth.forgot_password.submit')}
          </StorybookButton>
        </form>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
