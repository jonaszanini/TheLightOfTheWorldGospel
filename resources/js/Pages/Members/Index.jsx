import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link } from '@inertiajs/react';

export default function MembersIndex({ message, episodes = [] }) {
  const { t } = useI18n();

  return (
    <AuthStorybookLayout wide>
      <Head title={t('web.members.head_title')}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard className="mx-auto w-full max-w-2xl bg-white p-7 sm:p-9">
        <StorybookBadge tone="olive">{t('web.members.badge')}</StorybookBadge>
        <h1 className="mt-3 font-story text-3xl font-bold text-bark">{t('web.members.title')}</h1>
        <p className="mt-2 text-sm font-semibold leading-relaxed text-barksoft sm:text-base">{message}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          <StorybookButton href={route('members.bedtime')} variant="dusk">
            {t('web.members.cta_audio')}
          </StorybookButton>
          <StorybookButton href={route('printables.index')} variant="olive">
            {t('web.members.cta_printables')}
          </StorybookButton>
          <StorybookButton href={route('episodes.index')} variant="amber">
            {t('web.members.cta_episodes')}
          </StorybookButton>
        </div>

        {episodes.length > 0 ? (
          <div className="mt-8 border-t border-[#E3D7C3] pt-6">
            <h2 className="font-story text-lg font-bold text-bark">{t('web.members.included_episodes')}</h2>
            <ul className="mt-3 space-y-2.5">
              {episodes.map((episode) => (
                <li
                  key={episode.slug}
                  className="flex items-center justify-between rounded-2xl border border-[#E3D7C3]/20 bg-limestone/60 px-4 py-3 text-sm font-bold text-bark"
                >
                  <span>{episode.title}</span>
                  <Link
                    href={route('episodes.show', episode.slug)}
                    className="text-xs font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep"
                  >
                    {t('web.members.watch')}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
