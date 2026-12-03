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
          title="Bedtime audio"
          description="Gentle narrated Bible stories with a parent-controlled sleep timer. No child profiles and nothing stored about your family on our servers."
        />
        <p className="mt-4 max-w-2xl text-base font-semibold text-goldLight">
          Audio files stay in private storage. Verified adults with an active membership can listen from the members area.
        </p>
        <StorybookButton href={route('members.bedtime')} variant="gold" className="mt-6 min-h-11 px-6">
          Go to bedtime player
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
          <li>Choose 15, 30, or 45 minute sleep timers, or turn the timer off.</li>
          <li>Volume fades gently in the last 20 seconds before pause (unless reduced motion is enabled).</li>
          <li>Timer choice stays in this browser tab only. We do not save it on the server.</li>
        </ul>
      </StorybookCard>
    </SiteLayout>
  );
}