import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link, useForm } from '@inertiajs/react';

export default function VerifyEmail({ status }) {
  const { t } = useI18n();
  const { post, processing } = useForm({});

  const submit = (event) => {
    event.preventDefault();
    post(route('verification.send'));
  };

  return (
    <AuthStorybookLayout>
      <Head title={t('auth.verify_email.head_title')}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <StorybookCard variant="form" className="mx-auto w-full max-w-md p-7 pt-9 sm:p-8 sm:pt-10">
        <h1 className="font-story text-2xl font-bold text-bark">{t('auth.verify_email.title')}</h1>
        <p className="mt-2 text-sm font-semibold text-barksoft">
          {t('auth.verify_email.subtitle')}
        </p>
        {status === 'verification-link-sent' ? (
          <p className="mt-4 rounded-xl border border-[#E3D7C3] bg-olivelight px-3.5 py-2 text-sm font-extrabold text-bark">
            {t('auth.verify_email.sent_notice')}
          </p>
        ) : null}
        <form className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between" onSubmit={submit}>
          <StorybookButton type="submit" disabled={processing} variant="amber" className="px-5 py-2.5">
            {t('auth.verify_email.resend')}
          </StorybookButton>
          <Link href={route('logout')} method="post" as="button" className="text-sm font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep">
            {t('auth.verify_email.log_out')}
          </Link>
        </form>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
