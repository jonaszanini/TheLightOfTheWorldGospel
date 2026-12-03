import BedtimeAudioPlayer from '@/Components/BedtimeAudioPlayer';
import SectionHeading from '@/Components/SectionHeading';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head } from '@inertiajs/react';

export default function MembersBedtime({
  canStream = false,
  tracks = [],
  subscriptionsLive = false,
  signedMediaTtlMinutes = 10,
}) {
  return (
    <SiteLayout>
      <Head title="Bedtime audio">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <SectionHeading
        eyebrow="Members"
        title="Bedtime audio"
        description="Calm stories for winding down. Keep a parent nearby."
      />

      {canStream ? (
        <BedtimeAudioPlayer tracks={tracks} signedMediaTtlMinutes={signedMediaTtlMinutes} />
      ) : (
        <StorybookCard className="mt-8 bg-linen p-8 text-center">
          <p className="font-display text-xl font-bold text-ink">Bedtime audio is included with membership</p>
          <p className="mt-3 text-sm font-semibold text-ink/85">
            {subscriptionsLive
              ? 'Start a membership to unlock the playlist and sleep timer.'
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