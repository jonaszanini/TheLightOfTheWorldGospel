import SectionHeading from '@/Components/SectionHeading';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head } from '@inertiajs/react';

export default function BedtimeAudioTeaser({ subscriptionsLive = false }) {
  return (
    <SiteLayout>
      <Head title="Bedtime audio" />

      <div className="mx-auto max-w-5xl space-y-8">
        <StorybookCard className="hero-sky-bg p-8 text-parchment sm:p-12">
          <div className="max-w-2xl space-y-5">
            <SectionHeading
              tone="dark"
              eyebrow="Members Audio Sanctuary"
              title="Bedtime & morning audio"
              description="Guided bedtime meditations with a short prayer to help children wind down, plus gentle morning thank-you meditations to begin the day calmly."
            />
            <p className="text-sm font-semibold leading-relaxed text-amberglow sm:text-base">
              Audio MP3s are protected on private storage. Verified adults with an active membership stream safely inside the members player with optional sleep timers.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <StorybookButton href={route('members.bedtime')} variant="amber" className="min-h-11 px-6">
                🌙 Go to Member Audio
              </StorybookButton>
              <StorybookButton href={route('join.show')} variant="parchment" className="min-h-11 px-6">
                Explore Membership (CAD$)
              </StorybookButton>
            </div>
            {!subscriptionsLive ? (
              <p className="text-xs font-semibold text-dusklight">
                Membership checkout opens soon. Join the waitlist on our membership page to receive updates and a free 5-page coloring pack.
              </p>
            ) : null}
          </div>
        </StorybookCard>

        <div className="grid gap-5 md:grid-cols-3">
          <StorybookCard className="bg-limestone p-6">
            <span className="text-2xl" aria-hidden="true">🌙</span>
            <h2 className="mt-2 font-story text-lg font-bold text-bark">Optional Sleep Timers</h2>
            <p className="mt-1.5 text-sm font-semibold text-barksoft">
              Choose 15, 30, or 45 minute bedtime timers (automatically disabled on morning tracks).
            </p>
          </StorybookCard>
          <StorybookCard className="bg-limestone p-6">
            <span className="text-2xl" aria-hidden="true">🎶</span>
            <h2 className="mt-2 font-story text-lg font-bold text-bark">Gentle Volume Fade</h2>
            <p className="mt-1.5 text-sm font-semibold text-barksoft">
              Audio fades smoothly over the final 20 seconds before pausing so little sleepers never startle.
            </p>
          </StorybookCard>
          <StorybookCard className="bg-limestone p-6">
            <span className="text-2xl" aria-hidden="true">🔒</span>
            <h2 className="mt-2 font-story text-lg font-bold text-bark">Privacy-First Controls</h2>
            <p className="mt-1.5 text-sm font-semibold text-barksoft">
              Timer choices stay in this browser tab only. We never track listening habits or child profiles.
            </p>
          </StorybookCard>
        </div>
      </div>
    </SiteLayout>
  );
}
