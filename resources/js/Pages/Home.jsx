import ArtSlot from '@/Components/ArtSlot';
import SectionHeading from '@/Components/SectionHeading';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { BookOpen, Headphones, PlayCircle } from 'lucide-react';
import { Head, Link, usePage } from '@inertiajs/react';

const features = [
  {
    key: 'episodes',
    title: 'Animated episodes',
    body: 'Calm 2D Bible stories faithful to the NIrV, made for ages 3 to 8 with a parent or teacher nearby.',
    icon: PlayCircle,
    tone: 'sky',
  },
  {
    key: 'printables',
    title: 'Printable activities',
    body: 'Coloring sheets and Sunday School friendly packs you can preview here before we open downloads.',
    icon: BookOpen,
    tone: 'meadow',
  },
  {
    key: 'audio',
    title: 'Bedtime audio',
    body: 'Gentle narrated stories to wind down after a busy day. No fast motion and no loud surprises.',
    icon: Headphones,
    tone: 'coral',
  },
];

export default function Home({ youtubeChannelUrl = '' }) {
  const sharedUrl = usePage().props.youtubeChannelUrl;
  const channelUrl =
    typeof youtubeChannelUrl === 'string' && youtubeChannelUrl.trim() !== ''
      ? youtubeChannelUrl.trim()
      : typeof sharedUrl === 'string'
        ? sharedUrl.trim()
        : '';
  const showYouTube = channelUrl !== '';

  return (
    <SiteLayout>
      <Head title="" />

      <section className="hero-sky-bg storybook-card overflow-hidden p-6 text-white sm:p-10 lg:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <motionBadges showYouTube={showYouTube} />
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Warm animated Gospel stories, built for your family
            </h1>
            <p className="max-w-2xl text-base font-semibold leading-relaxed text-cream/95 sm:text-lg">
              We are building the official home for <strong className="text-goldLight">The Light of the World, The Gospel
              Animated</strong>. Episodes, printables, and member resources will appear here soon. For now, enjoy this
              honest preview and our YouTube channel.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              {showYouTube ? (
                <StorybookButton href={channelUrl} external variant="coral" className="gap-2 px-6 py-3 text-lg">
                  <PlayCircle className="h-5 w-5" aria-hidden="true" />
                  Watch on YouTube
                </StorybookButton>
              ) : null}
              <StorybookButton href={route('contact.create')} variant="gold" className="px-6 py-3 text-lg">
                Contact our team
              </StorybookButton>
            </div>
            <p className="text-sm font-semibold text-goldLight">Contact and accounts are for adults only.</p>
          </div>
          <div className="lg:col-span-5">
            <ArtSlot name="hero" className="bg-linen" />
          </div>
        </div>
      </section>

      <section className="mt-12">
        <SectionHeading
          eyebrow="Coming soon"
          title="What we are preparing for families"
          description="These areas are in progress. We will not show prices, checkout, or member login until a later sprint."
        />
        <motionBadges className="mt-6" showYouTube={false} />

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {features.map(({ key, title, body, icon: Icon, tone }) => (
            <StorybookCard key={key} as="article" hover className="bg-linen p-6">
              <motionFeatureIcon Icon={Icon} tone={tone} />
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-ink">{title}</h2>
                <StorybookBadge tone="gold">Coming soon</StorybookBadge>
              </div>
              <p className="mt-3 text-ink/85">{body}</p>
            </StorybookCard>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <StorybookCard className="bg-white p-6 sm:p-8">
          <SectionHeading
            title="Built with kids' privacy in mind"
            description="No ads, no trackers, and no child accounts on this site. Typography is self-hosted. We collect as little as possible."
          />
          <p className="mt-4 text-ink/85">
            Read our{' '}
            <Link href={route('privacy')} className="font-semibold text-sky underline-offset-2 hover:underline">
              Privacy Policy
            </Link>{' '}
            or reach out through{' '}
            <Link href={route('contact.create')} className="font-semibold text-sky underline-offset-2 hover:underline">
              Contact
            </Link>
            .
          </p>
        </StorybookCard>
      </section>
    </SiteLayout>
  );
}

function motionBadges({ className = '', showYouTube }) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {showYouTube ? (
        <StorybookBadge tone="linen" className="bg-starryLight/90 text-goldLight">
          @TheLightOfTheWorldGospel
        </StorybookBadge>
      ) : null}
      <StorybookBadge tone="meadow">Ages 3 to 8</StorybookBadge>
    </div>
  );
}

function motionFeatureIcon({ Icon, tone }) {
  const tones = {
    sky: 'bg-sky text-ink',
    meadow: 'bg-meadow text-ink',
    coral: 'bg-coral text-white',
  };

  return (
    <span
      className={`inline-flex rounded-2xl border-2 border-ink p-2.5 shadow-[0_3px_0_#2B1D14] ${tones[tone] ?? tones.sky}`}
    >
      <Icon className="h-6 w-6" aria-hidden="true" />
    </span>
  );
}