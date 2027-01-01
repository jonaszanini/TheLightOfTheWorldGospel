import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head } from '@inertiajs/react';

export default function Dashboard() {
  const { t } = useI18n();

  return (
    <AuthenticatedLayout
      header={
        <h2 className="font-story text-2xl font-bold text-bark">{t('auth.dashboard.header')}</h2>
      }
    >
      <Head title={t('auth.dashboard.head_title')} />

      <div className="py-10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <StorybookCard className="bg-white p-8">
            <h3 className="font-story text-xl font-bold text-bark">{t('auth.dashboard.welcome')}</h3>
            <p className="mt-2 text-sm font-semibold text-barksoft">
              {t('auth.dashboard.subtitle')}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <StorybookButton href={route('account.show')} variant="amber">
                {t('auth.dashboard.open_account')}
              </StorybookButton>
              <StorybookButton href={route('episodes.index')} variant="limestone">
                {t('auth.dashboard.browse_episodes')}
              </StorybookButton>
            </div>
          </StorybookCard>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
