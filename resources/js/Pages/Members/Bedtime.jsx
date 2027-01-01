import BedtimeAudioPlayer from '@/Components/BedtimeAudioPlayer';
import SectionHeading from '@/Components/SectionHeading';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';

export default function MembersBedtime({
  canStream = false,
  tracks = [],
  subscriptionsLive = false,
  signedMediaTtlMinutes = 10,
}) {
  const { t } = useI18n();
  const [section, setSection] = useState('bedtime');

  const filteredTracks = useMemo(
    () => tracks.filter((track) => (track.category ?? 'bedtime') === section),
    [tracks, section],
  );

  return (
    <SiteLayout>
      <Head title={t('web.bedtime.members_head_title')}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <SectionHeading
        eyebrow={t('web.bedtime.teaser_eyebrow')}
        title={t('web.bedtime.teaser_title')}
        description={t('web.bedtime.members_description')}
      />

      {canStream ? (
        <>
          <div
            className="mt-6 inline-flex flex-wrap gap-2 rounded-2xl border border-[#E3D7C3] bg-limestone p-1.5 shadow-[0_3px_0_rgba(43,29,20,0.08),0_6px_14px_rgba(43,29,20,0.05)]"
            role="tablist"
            aria-label={t('web.bedtime.playlists_aria')}
          >
            {[
              { id: 'bedtime', label: t('web.bedtime.tab_bedtime') },
              { id: 'morning', label: t('web.bedtime.tab_morning') },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={section === tab.id}
                onClick={() => setSection(tab.id)}
                className={`min-h-11 rounded-xl px-5 py-2 text-sm font-extrabold transition ${
                  section === tab.id
                    ? 'border border-[#E3D7C3] bg-amberlamp text-bark'
                    : 'text-barksoft hover:text-bark'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <BedtimeAudioPlayer
            key={section}
            tracks={filteredTracks}
            signedMediaTtlMinutes={signedMediaTtlMinutes}
            showSleepTimer={section === 'bedtime'}
            emptyMessage={
              section === 'morning'
                ? t('web.bedtime.empty_morning')
                : t('web.bedtime.empty_bedtime')
            }
          />
        </>
      ) : (
        <StorybookCard className="mt-8 bg-limestone p-8 text-center">
          <p className="font-story text-2xl font-bold text-bark">
            {t('web.bedtime.locked_title')}
          </p>
          <p className="mx-auto mt-3 max-w-lg text-sm font-semibold text-barksoft">
            {subscriptionsLive
              ? t('web.bedtime.locked_live')
              : t('web.bedtime.locked_waitlist')}
          </p>
          <StorybookButton href={route('join.show')} variant="amber" className="mt-6 min-h-11">
            {subscriptionsLive ? t('web.bedtime.locked_cta_live') : t('web.bedtime.locked_cta_waitlist')}
          </StorybookButton>
        </StorybookCard>
      )}
    </SiteLayout>
  );
}
