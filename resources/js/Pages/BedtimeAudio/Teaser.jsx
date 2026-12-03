import SectionHeading from '@/Components/SectionHeading';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head } from '@inertiajs/react';

export default function BedtimeAudioTeaser({ subscriptionsLive = false }) {
  return (
    <SiteLayout>
      <Head title="Bedtime audio" />

      <StorybookCard className="hero-sky-bg p-8 text-cream sm:p-10">
        <SectionHeading
          eyebrow="Members"
          title="Bedtime & morning audio"
          description="Guided bedtime meditations with a short prayer to help children wind down, plus morning thank-you meditations to start the day calmly."
        />
        <p className="mt-4 max-w-2xl text-base font-semibold text-goldLight">
          Story MP3s stay on our private disk. Verified adults with an active membership listen from the members player; artwork for each track is public on our CDN.
        </p>
        <StorybookButton href={route('members.bedtime')} variant="gold" className="mt-6 min-h-11 px-6">
          Go to member audio
        </StorybookButton>
        {!subscriptionsLive ? (
          <p className="mt-3 text-sm font-semibold text-cream/90">
            Membership checkout opens when Jonas enables subscriptions. The waitlist is on the join page.
          </p>
        ) : null}
      </StorybookCard>

      <StorybookCard className="mt-8 bg-linen p-6">
        <h2 className="font-display text-xl font-bold text-ink">For parents</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm font-semibold text-ink/85">
          <li>Bedtime playlist includes optional 15, 30, or 45 minute sleep timers (not on morning tracks).</li>
          <li>Volume fades gently in the last 20 seconds before pause (unless reduced motion is enabled).</li>
          <li>Timer choice stays in this browser tab only. We do not save it on the server.</li>
        </ul>
      </StorybookCard>
    </SiteLayout>
  );
}