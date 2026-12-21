import BedtimeAudioPlayer from '@/Components/BedtimeAudioPlayer';
import SectionHeading from '@/Components/SectionHeading';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head } from '@inertiajs/react';
import { useMemo, useState } from 'react';

export default function MembersBedtime({
  canStream = false,
  tracks = [],
  subscriptionsLive = false,
  signedMediaTtlMinutes = 10,
}) {
  const [section, setSection] = useState('bedtime');

  const filteredTracks = useMemo(
    () => tracks.filter((track) => (track.category ?? 'bedtime') === section),
    [tracks, section],
  );

  return (
    <SiteLayout>
      <Head title="Member audio">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <SectionHeading
        eyebrow="Members Audio Sanctuary"
        title="Bedtime & morning audio"
        description="Calm guided meditations for winding down and waking up peacefully. Keep a grown-up nearby."
      />

      {canStream ? (
        <>
          <div
            className="mt-6 inline-flex flex-wrap gap-2 rounded-2xl border-2 border-bark bg-limestone p-1.5 shadow-[0_3px_0_#2B1D14]"
            role="tablist"
            aria-label="Audio playlists"
          >
            {[
              { id: 'bedtime', label: '🌙 Bedtime' },
              { id: 'morning', label: '☀️ Morning' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={section === tab.id}
                onClick={() => setSection(tab.id)}
                className={`min-h-11 rounded-xl px-5 py-2 text-sm font-extrabold transition ${
                  section === tab.id
                    ? 'border-2 border-bark bg-amberlamp text-bark'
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
                ? 'New morning thank-you meditations are on the way.'
                : 'New bedtime stories are on the way.'
            }
          />
        </>
      ) : (
        <StorybookCard className="mt-8 bg-limestone p-8 text-center">
          <p className="font-story text-2xl font-bold text-bark">
            Member audio is included with membership
          </p>
          <p className="mx-auto mt-3 max-w-lg text-sm font-semibold text-barksoft">
            {subscriptionsLive
              ? 'Start a membership to unlock bedtime and morning playlists.'
              : 'Membership opens soon. Join the waitlist and we will email you when checkout is ready.'}
          </p>
          <StorybookButton href={route('join.show')} variant="amber" className="mt-6 min-h-11">
            {subscriptionsLive ? 'View membership (CAD$)' : 'Join the waitlist'}
          </StorybookButton>
        </StorybookCard>
      )}
    </SiteLayout>
  );
}
