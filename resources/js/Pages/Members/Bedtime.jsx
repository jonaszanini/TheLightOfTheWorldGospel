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
        eyebrow="Members"
        title="Bedtime & morning audio"
        description="Calm guided meditations for winding down and waking up. Keep a parent nearby."
      />

      {canStream ? (
        <>
          <PlaylistTabs section={section} onSectionChange={setSection} />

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
        <StorybookCard className="mt-8 bg-linen p-8 text-center">
          <p className="font-display text-xl font-bold text-ink">Member audio is included with membership</p>
          <p className="mt-3 text-sm font-semibold text-ink/85">
            {subscriptionsLive
              ? 'Start a membership to unlock bedtime and morning playlists.'
              : 'Membership opens soon. Join the waitlist and we will email you when checkout is ready.'}
          </p>
          <StorybookButton href={route('join.show')} variant="gold" className="mt-6 min-h-11">
            {subscriptionsLive ? 'View membership' : 'Join the waitlist'}
          </StorybookButton>
        </StorybookCard>
      )}
    </SiteLayout>
  );
}

function PlaylistTabs({ section, onSectionChange }) {
  const tabs = [
    { id: 'bedtime', label: 'Bedtime' },
    { id: 'morning', label: 'Morning' },
  ];

  return (
    <div
      className="mt-6 flex flex-wrap gap-2"
      role="tablist"
      aria-label="Audio playlists"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={section === tab.id}
          className={`storybook-btn min-h-11 px-5 py-2 font-display text-sm font-semibold ${
            section === tab.id ? 'bg-sky text-ink' : 'bg-linen text-ink'
          }`}
          onClick={() => onSectionChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}