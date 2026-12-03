import HomeHero from '@/Components/HomeHero';
import EpisodeCard from '@/Components/EpisodeCard';
import SectionHeading from '@/Components/SectionHeading';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { BookOpen, Headphones, Play, PlayCircle } from 'lucide-react';
import { Head, Link, usePage } from '@inertiajs/react';

const features = [
  {
    key: 'printables',
    title: 'Printable activities',
    href: 'printables.index',
    body: 'Coloring sheets and Sunday School friendly packs with page previews for families.',
    icon: BookOpen,
    tone: 'meadow',
  },
  {
    key: 'audio',
    title: 'Bedtime audio',
    href: 'bedtime-audio.show',
    body: 'Gentle narrated stories to wind down after a busy day. No fast motion and no loud surprises.',
    icon: Headphones,
    tone: 'coral',
  },
];

export default function Home({ youtubeChannelUrl = '', latestEpisodes = [], hero = null }) {
  const sharedUrl = usePage().props.youtubeChannelUrl;
  const channelUrl =
    typeof youtubeChannelUrl === 'string' && youtubeChannelUrl.trim() !== ''
      ? youtubeChannelUrl.trim()
      : typeof sharedUrl === 'string'
        ? sharedUrl.trim()
        : '';
  const showYouTube = channelUrl !== '';
  const hasLatest = Array.isArray(latestEpisodes) && latestEpisodes.length > 0;

  return (
    <SiteLayout>
      <Head title="" />

      <section className="hero-sky-bg storybook-card overflow-hidden p-6 text-cream sm:p-10 lg:p-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <HeroBadges showYouTube={showYouTube} channelUrl={channelUrl} />
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-cream sm:text-4xl lg:text-5xl">
              Warm animated Gospel stories, built for your family
            </h1>
            <p className="max-w-2xl text-base font-semibold leading-relaxed text-cream sm:text-lg">
              We are building the official home for{' '}
              <strong className="text-goldLight">The Light of the World, The Gospel Animated</strong>. Watch calm NIrV
              stories here with a parent or teacher nearby. Browse printables or learn about bedtime audio for members.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              {hasLatest ? (
                <StorybookButton href={route('episodes.index')} variant="coral" className="gap-2 px-6 py-3 text-lg">
                  <PlayCircle className="h-5 w-5" aria-hidden="true" />
                  Browse episodes
                </StorybookButton>
              ) : null}
              {showYouTube ? (
                <StorybookButton href={channelUrl} external variant="gold" className="gap-2 px-6 py-3 text-lg">
                  Watch on YouTube
                </StorybookButton>
              ) : null}
              <StorybookButton href={route('contact.create')} variant="white" className="px-6 py-3 text-lg">
                Contact our team
              </StorybookButton>
            </div>
            <p className="text-sm font-semibold text-goldLight">Contact and accounts are for adults only.</p>
          </div>
          <div className="lg:col-span-5">
            <HomeHero hero={hero} />
          </div>
        </div>
      </section>

      <section className="mt-12">
        <SectionHeading
          eyebrow={hasLatest ? 'New on the site' : 'Episodes'}
          title="Latest episodes"
          description={
            hasLatest
              ? 'The three newest published Bible story animations from our channel.'
              : 'Published episodes will appear here as we seed the site from our public YouTube channel.'
          }
        />

        {hasLatest ? (
          <>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestEpisodes.map((episode) => (
                <li key={episode.slug}>
                  <EpisodeCard episode={episode} />
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <StorybookButton href={route('episodes.index')} variant="sky">
                View all episodes
              </StorybookButton>
            </div>
          </>
        ) : (
          <StorybookCard className="mt-8 bg-linen p-6">
            <p className="text-lg font-semibold text-ink/85">
              Animated episodes are being added from our public YouTube feed. Check back soon or use the YouTube link
              above.
            </p>
          </StorybookCard>
        )}
      </section>

      <section className="mt-12">
        <SectionHeading
          eyebrow="Explore"
          title="More for families"
          description="Printable packs and a members bedtime playlist, built with the same calm storybook style."
        />

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {features.map(({ key, title, body, href, icon: Icon, tone }) => (
            <Link key={key} href={route(href)} className="block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky">
              <StorybookCard as="article" hover className="h-full bg-linen p-6">
                <FeatureIcon Icon={Icon} tone={tone} />
                <h2 className="mt-4 font-display text-xl font-bold text-ink">{title}</h2>
                <p className="mt-3 text-ink/85">{body}</p>
                <StorybookButton variant="white" className="mt-4 pointer-events-none">
                  Explore
                </StorybookButton>
              </StorybookCard>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <StorybookCard className="bg-white p-6 sm:p-8">
          <SectionHeading
            title="Built with kids' privacy in mind"
            description="No ads, no trackers, and no child accounts. We collect as little as possible."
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

function HeroBadges({ showYouTube, channelUrl }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {showYouTube ? (
        <a
          href={channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="storybook-badge inline-flex items-center gap-1.5 rounded-full border-3 border-ink bg-gold px-3 py-1 font-display text-xs font-semibold text-ink shadow-[0_2px_0_#2B1D14] transition hover:bg-goldLight focus:outline-none focus-visible:ring-2 focus-visible:ring-sky focus-visible:ring-offset-2 focus-visible:ring-offset-starry sm:gap-2 sm:text-sm"
          aria-label="Watch on YouTube at TheLightOfTheWorldGospel"
        >
          <Play className="h-3.5 w-3.5 shrink-0 fill-ink sm:h-4 sm:w-4" aria-hidden="true" />
          <span className="max-[390px]:hidden">Watch on YouTube @TheLightOfTheWorldGospel</span>
          <span className="hidden max-[390px]:inline">@TheLightOfTheWorldGospel</span>
        </a>
      ) : null}
      <StorybookBadge tone="meadow">Ages 3 to 8</StorybookBadge>
    </div>
  );
}

function FeatureIcon({ Icon, tone }) {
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