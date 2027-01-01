import SectionHeading from '@/Components/SectionHeading';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head } from '@inertiajs/react';

export default function BedtimeAudioTeaser({ subscriptionsLive = false }) {
  const { t } = useI18n();

  return (
    <SiteLayout>
      <Head title={t('web.bedtime.teaser_head_title')} />

      <div className="mx-auto max-w-5xl space-y-8">
        <StorybookCard className="hero-sky-bg p-8 text-parchment sm:p-12">
          <div className="max-w-2xl space-y-5">
            <SectionHeading
              tone="dark"
              eyebrow={t('web.bedtime.teaser_eyebrow')}
              title={t('web.bedtime.teaser_title')}
              description={t('web.bedtime.teaser_description')}
            />
            <p className="text-sm font-semibold leading-relaxed text-amberglow sm:text-base">
              {t('web.bedtime.teaser_body')}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <StorybookButton href={route('members.bedtime')} variant="amber" className="min-h-11 px-6">
                {t('web.bedtime.go_to_member_audio')}
              </StorybookButton>
              <StorybookButton href={route('join.show')} variant="parchment" className="min-h-11 px-6">
                {t('web.bedtime.explore_membership')}
              </StorybookButton>
            </div>
            {!subscriptionsLive ? (
              <p className="text-xs font-semibold text-dusklight">
                {t('web.bedtime.waitlist_note')}
              </p>
            ) : null}
          </div>
        </StorybookCard>

        <div className="grid gap-5 md:grid-cols-3">
          <StorybookCard className="bg-limestone p-6">
            <span className="text-2xl" aria-hidden="true">🌙</span>
            <h2 className="mt-2 font-story text-lg font-bold text-bark">{t('web.bedtime.pillar_timer_title')}</h2>
            <p className="mt-1.5 text-sm font-semibold text-barksoft">
              {t('web.bedtime.pillar_timer_body')}
            </p>
          </StorybookCard>
          <StorybookCard className="bg-limestone p-6">
            <span className="text-2xl" aria-hidden="true">🎶</span>
            <h2 className="mt-2 font-story text-lg font-bold text-bark">{t('web.bedtime.pillar_fade_title')}</h2>
            <p className="mt-1.5 text-sm font-semibold text-barksoft">
              {t('web.bedtime.pillar_fade_body')}
            </p>
          </StorybookCard>
          <StorybookCard className="bg-limestone p-6">
            <span className="text-2xl" aria-hidden="true">🔒</span>
            <h2 className="mt-2 font-story text-lg font-bold text-bark">{t('web.bedtime.pillar_privacy_title')}</h2>
            <p className="mt-1.5 text-sm font-semibold text-barksoft">
              {t('web.bedtime.pillar_privacy_body')}
            </p>
          </StorybookCard>
        </div>
      </div>
    </SiteLayout>
  );
}
