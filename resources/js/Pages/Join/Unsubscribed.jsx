import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head } from '@inertiajs/react';

export default function Unsubscribed({ email }) {
  const { t } = useI18n();

  return (
    <AuthStorybookLayout>
      <Head title={t('web.join.unsubscribed_head_title')}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <StorybookCard className="mx-auto w-full max-w-md bg-white p-8 text-center">
        <span className="text-3xl" aria-hidden="true">🌿</span>
        <h1 className="mt-3 font-story text-2xl font-bold text-bark">{t('web.join.unsubscribed_title')}</h1>
        <p className="mt-3 text-sm font-semibold text-barksoft">
          {t('web.join.unsubscribed_body', { email })}
        </p>
        <StorybookButton href={route('home')} variant="limestone" className="mt-6 w-full">
          {t('web.join.unsubscribed_cta')}
        </StorybookButton>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
