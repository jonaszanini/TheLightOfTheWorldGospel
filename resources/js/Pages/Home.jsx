import CalmStoryModal from '@/Components/CalmStoryModal';
import EpisodeSceneSvg, { HeroJudeaScene } from '@/Components/EpisodeSceneSvg';
import ExpandablePill from '@/Components/ExpandablePill';
import InfoPolicyModal from '@/Components/InfoPolicyModal';
import ParentalGateModal from '@/Components/ParentalGateModal';
import WhoAmIQuiz from '@/Components/WhoAmIQuiz';
import SiteLayout from '@/Layouts/SiteLayout';
import {
  EPISODE_FILTERS,
  STORYBOOK_EPISODES,
  STORYBOOK_SHORTS,
  categorizeEpisode,
  findMatchingCatalogEntry,
  formatDurationLabel,
} from '@/data/storybookCatalog';
import { Head, Link } from '@inertiajs/react';
import { Check, Play } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function Home({ episodes = [], shorts = [], latestEpisodes = [] }) {
  const [activeFilter, setActiveFilter] = useState('all');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [modalEpisode, setModalEpisode] = useState(null);
  const [modalTab, setModalTab] = useState('watch');
  const [gateConfig, setGateConfig] = useState(null);
  const [infoModalType, setInfoModalType] = useState(null);

  const hasLiveEpisodes = Array.isArray(episodes) && episodes.length > 0;
  const hasLiveShorts = Array.isArray(shorts) && shorts.length > 0;

  const catalogEpisodes = useMemo(() => {
    if (!hasLiveEpisodes) {
      return STORYBOOK_EPISODES;
    }

    return episodes.map((dbEp) => {
      const match = findMatchingCatalogEntry(dbEp);
      const duration = formatDurationLabel(dbEp.durationSeconds, match?.duration || '');
      const readAlong = [];
      if (dbEp.verseText) {
        readAlong.push(dbEp.verseText);
      }
      if (dbEp.summary) {
        readAlong.push(dbEp.summary);
      }
      if (Array.isArray(match?.readAlong) && readAlong.length < 2) {
        readAlong.push(...match.readAlong);
      }

      return {
        id: dbEp.slug,
        slug: dbEp.slug,
        youtubeId: dbEp.youtubeId || match?.youtubeId || null,
        title: dbEp.title,
        scripture: dbEp.bibleReference || match?.scripture || '',
        bibleReference: dbEp.bibleReference || match?.scripture || '',
        duration,
        ageRange: dbEp.ageRange || 'Ages 3 to 8',
        tagLabel: dbEp.seriesTitle || match?.tagLabel || 'Calm Bible Story',
        summary: dbEp.summary || match?.summary || '',
        wonderQuestion:
          (Array.isArray(dbEp.parentQuestions) && dbEp.parentQuestions[0]) ||
          match?.wonderQuestion ||
          'What part of this Bible story reminded you most of God’s love?',
        readAlong,
        thumbnailUrl: dbEp.thumbnailUrl || null,
        sceneKey: match?.sceneKey || 'god-rested',
        categories: categorizeEpisode(dbEp),
        episodeUrl: route('episodes.show', dbEp.slug),
        storyUrl: dbEp.storyUrl || null,
      };
    });
  }, [episodes, hasLiveEpisodes]);

  const catalogShorts = useMemo(() => {
    if (!hasLiveShorts) {
      return STORYBOOK_SHORTS;
    }

    return shorts.map((sh) => ({
      id: sh.slug,
      slug: sh.slug,
      youtubeId: sh.youtubeId || null,
      title: sh.title,
      subtitle: sh.bibleReference ? `${sh.bibleReference} • #Short` : 'Calm #Short',
      badge: sh.seriesTitle || sh.bibleReference || 'Bible',
      bg: 'bg-amberglow/40',
      icon: '✨',
      scripture: sh.bibleReference || '',
      duration: formatDurationLabel(sh.durationSeconds, '#Short'),
      summary: sh.summary || 'A gentle, bite-sized Bible discovery for curious little minds.',
      wonderQuestion:
        (Array.isArray(sh.parentQuestions) && sh.parentQuestions[0]) ||
        'What new thing did you learn from this short Bible moment?',
      readAlong: [sh.verseText, sh.summary].filter(Boolean),
      thumbnailUrl: sh.thumbnailUrl || null,
      episodeUrl: route('episodes.show', sh.slug),
      storyUrl: sh.storyUrl || null,
    }));
  }, [shorts, hasLiveShorts]);

  const featuredEpisode = useMemo(() => {
    const preferred =
      catalogEpisodes.find((ep) => ep.youtubeId === 'VD1oYyRl5lk') ||
      catalogEpisodes.find((ep) => ep.youtubeId === 'x0OVlwKFsWQ') ||
      catalogEpisodes[0];
    return preferred ?? null;
  }, [catalogEpisodes]);

  const filteredEpisodes = useMemo(() => {
    if (activeFilter === 'all') {
      return catalogEpisodes;
    }

    if (hasLiveEpisodes) {
      return catalogEpisodes.filter((ep) => Array.isArray(ep.categories) && ep.categories.includes(activeFilter));
    }

    return catalogEpisodes.filter(
      (ep) =>
        ep.category === activeFilter ||
        (Array.isArray(ep.extraCategories) && ep.extraCategories.includes(activeFilter)),
    );
  }, [activeFilter, catalogEpisodes, hasLiveEpisodes]);

  const openEpisodeModal = (episode, tab = 'watch') => {
    setModalEpisode(episode);
    setModalTab(tab);
  };

  const openGate = (title, description, preferredPlan = '') => {
    setGateConfig({ destinationTitle: title, description, preferredPlan });
  };

  const triggerPlanCheckout = (planName) => {
    const priceSummary = planName.includes('Ministry')
      ? billingCycle === 'annual'
        ? 'CAD$ 129.00 / year'
        : 'CAD$ 14.99 / month'
      : billingCycle === 'annual'
        ? 'CAD$ 69.00 / year'
        : 'CAD$ 7.99 / month';

    openGate(
      `${planName} (${priceSummary})`,
      'Complete this quick adult verification to unlock your Parent Account & Stripe Hosted Checkout in CAD$.',
      `${planName} — ${priceSummary}`,
    );
  };

  return (
    <SiteLayout fullBleed>
      <Head title="Calm Bible Stories for Kids" />

      {/* 2. STORYBOOK HERO SECTION */}
      <section className="relative overflow-hidden border-b-2 border-bark bg-gradient-to-b from-parchment via-parchment to-limestone pb-14 pt-8 sm:pb-20 sm:pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Hero Left Copy */}
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border-2 border-bark bg-amberglow px-4 py-1.5 shadow-[0_2px_0_#2B1D14]">
                <span className="text-base" aria-hidden="true">🪔</span>
                <span className="text-xs font-extrabold tracking-wide text-bark sm:text-sm">
                  Ages 3 to 8 • Calm 2D Bible Animations (NIrV)
                </span>
              </div>

              <h1 className="font-story text-4xl font-bold leading-[1.12] text-bark sm:text-5xl lg:text-[3.35rem]">
                Peaceful Bible Stories That Calm Little Hearts.
              </h1>

              <p className="max-w-xl text-base font-semibold leading-relaxed text-barksoft sm:text-lg">
                Warm, low-stimulation 2D animated stories, morning &amp; bedtime meditations, family quizzes, and printable calm packs for peaceful bedtimes, homeschoolers, and Sunday mornings.
              </p>

              <div className="flex flex-col items-stretch gap-4 pt-2 sm:flex-row sm:items-center">
                <a
                  href="#episodes"
                  className="storybook-btn inline-flex items-center justify-center gap-2.5 rounded-2xl bg-amberlamp px-6 py-4 text-base font-extrabold text-bark hover:bg-amberdeep"
                >
                  <Play className="h-5 w-5 fill-bark" aria-hidden="true" />
                  <span>Watch Calm Episodes</span>
                </a>

                <a
                  href="#parents-pricing"
                  className="storybook-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-parchment px-6 py-4 text-base font-extrabold text-bark hover:bg-amberglow"
                >
                  <span>Explore Family Membership (CAD$)</span>
                </a>
              </div>

              <p className="flex items-center gap-2 text-xs font-bold text-olive sm:text-sm">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>No frantic cuts, no loud sound effects, and zero external video rabbit holes.</span>
              </p>
            </div>

            {/* Hero Right 2D Storybook Illustrated Scene */}
            <div className="lg:col-span-6">
              <div className="storybook-card overflow-hidden rounded-3xl bg-dusk p-3 sm:p-4">
                <div className="relative overflow-hidden rounded-2xl border-2 border-bark">
                  <HeroJudeaScene />

                  {featuredEpisode ? (
                    <button
                      type="button"
                      onClick={() => openEpisodeModal(featuredEpisode, 'watch')}
                      className="absolute bottom-3 left-3 right-3 flex items-center gap-3 rounded-2xl border-2 border-bark bg-parchment/95 px-4 py-2.5 text-left text-bark shadow-[0_3px_0_#2B1D14] transition hover:bg-amberglow sm:right-auto"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-bark bg-amberlamp">
                        <Play className="ml-0.5 h-4 w-4 fill-bark" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-olive">
                          Featured Story{featuredEpisode.duration ? ` • ${featuredEpisode.duration}` : ''}
                        </span>
                        <span className="block truncate font-story text-sm font-bold text-bark sm:text-base">
                          Watch “{featuredEpisode.title}”
                        </span>
                      </div>
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Trust Strip */}
          <div className="mt-12 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
            <div className="storybook-card-soft flex items-center gap-3 rounded-2xl bg-parchment p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-bark bg-amberglow text-lg">
                🛡️
              </span>
              <div>
                <p className="text-sm font-extrabold text-bark">100% Ad-Free</p>
                <p className="text-xs font-semibold text-barksoft">Zero pop-ups or toy ads</p>
              </div>
            </div>
            <div className="storybook-card-soft flex items-center gap-3 rounded-2xl bg-parchment p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-bark bg-olivelight text-lg">
                🌿
              </span>
              <div>
                <p className="text-sm font-extrabold text-bark">Low-Stimulation Pacing</p>
                <p className="text-xs font-semibold text-barksoft">Gentle voices &amp; soft acoustic harp</p>
              </div>
            </div>
            <div className="storybook-card-soft flex items-center gap-3 rounded-2xl bg-parchment p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-bark bg-amberglow text-lg">
                📖
              </span>
              <div>
                <p className="text-sm font-extrabold text-bark">NIrV Scripture Based</p>
                <p className="text-xs font-semibold text-barksoft">Easy-to-understand early reader Bible</p>
              </div>
            </div>
            <div className="storybook-card-soft flex items-center gap-3 rounded-2xl bg-parchment p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-bark bg-dusklight text-lg">
                🔒
              </span>
              <div>
                <p className="text-sm font-extrabold text-bark">US &amp; Canada COPPA/PIPEDA Safe</p>
                <p className="text-xs font-semibold text-barksoft">No child data ever collected</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CALM EPISODE THEATER & FILTERABLE CATALOG */}
      <section id="episodes" className="border-b-2 border-bark bg-parchment py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-2">
              <span className="inline-block rounded-full border border-bark bg-olivelight px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-olive">
                Calm Episode Theater • Kids &amp; Family Zone
              </span>
              <h2 className="font-story text-3xl font-bold text-bark sm:text-4xl">
                Explore Peaceful 2D Bible Stories
              </h2>
              <p className="text-base font-semibold text-barksoft">
                Tap any story card together to watch in our distraction-free Calm Theater or read along like a bedtime book.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
              <div className="rounded-xl border-2 border-bark bg-limestone px-3.5 py-2 text-xs font-extrabold text-bark">
                🎧 {catalogEpisodes.length} Stories &amp; Meditations
              </div>
              <Link
                href={route('episodes.index')}
                className="storybook-btn rounded-xl bg-parchment px-3.5 py-2 text-xs font-extrabold text-dusk hover:bg-amberglow"
              >
                Full Library →
              </Link>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="mb-9 flex flex-wrap items-center gap-2.5" role="tablist" aria-label="Filter Bible Stories">
            {EPISODE_FILTERS.map((filter) => {
              const isActive = activeFilter === filter.key;
              return (
                <button
                  key={filter.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter.key)}
                  className={`storybook-btn rounded-full px-4 py-2.5 text-sm font-extrabold text-bark ${
                    isActive ? 'bg-amberlamp' : 'bg-parchment hover:bg-limestone'
                  }`}
                >
                  {filter.key === 'all' ? `${filter.label} (${catalogEpisodes.length})` : filter.label}
                </button>
              );
            })}
            <a
              href="#quick-moments"
              className="storybook-btn inline-flex items-center gap-1.5 rounded-full bg-limestone px-4 py-2.5 text-sm font-extrabold text-bark hover:bg-amberglow"
            >
              <span>⚡ Quick Moments (#Shorts)</span>
            </a>
          </div>

          {/* Episode Cards Grid */}
          {filteredEpisodes.length === 0 ? (
            <div className="storybook-card rounded-3xl bg-limestone p-8 text-center">
              <p className="font-story text-xl font-bold text-bark">No stories match this filter yet.</p>
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className="storybook-btn mt-4 rounded-xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark"
              >
                Show All Stories
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredEpisodes.map((ep) => (
                <article
                  key={ep.id}
                  className="storybook-card group flex flex-col justify-between rounded-3xl bg-white"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => openEpisodeModal(ep, 'watch')}
                      className="relative block aspect-[16/9] w-full overflow-hidden rounded-t-[21px] border-b-2 border-bark bg-limestone text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amberlamp"
                      aria-label={`Play ${ep.title}`}
                    >
                      {ep.thumbnailUrl ? (
                        <img
                          src={ep.thumbnailUrl}
                          alt=""
                          width={480}
                          height={270}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <EpisodeSceneSvg sceneKey={ep.sceneKey} className="h-full w-full object-cover" />
                      )}
                      <span className="absolute left-3 top-3 rounded-full border-2 border-bark bg-parchment/95 px-2.5 py-1 text-[11px] font-extrabold text-bark">
                        {ep.ageRange || 'Ages 3 to 8'}
                      </span>
                      {ep.duration ? (
                        <span className="absolute right-3 top-3 rounded-full bg-bark/85 px-2.5 py-1 text-[11px] font-extrabold text-amberglow">
                          {ep.duration}
                        </span>
                      ) : null}
                      <span className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-bark bg-amberlamp shadow-[0_3px_0_#2B1D14] transition group-hover:bg-amberdeep">
                        <Play className="ml-0.5 h-5 w-5 fill-bark" aria-hidden="true" />
                      </span>
                    </button>

                    <div className="space-y-2.5 p-5">
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        {ep.scripture ? (
                          <ExpandablePill className="border border-bark bg-amberglow px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-bark">
                            {ep.scripture}
                          </ExpandablePill>
                        ) : null}
                        <span className="shrink-0 text-[11px] font-extrabold text-olive">• {ep.tagLabel}</span>
                      </div>
                      <h3 className="line-clamp-2 font-story text-xl font-bold leading-snug text-bark">
                        {ep.episodeUrl ? (
                          <Link href={ep.episodeUrl} className="hover:text-dusk">
                            {ep.title}
                          </Link>
                        ) : (
                          ep.title
                        )}
                      </h3>
                      {ep.summary ? (
                        <p className="line-clamp-3 text-sm font-semibold leading-relaxed text-barksoft">
                          {ep.summary}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 px-5 pb-5 pt-2">
                    <button
                      type="button"
                      onClick={() => openEpisodeModal(ep, 'watch')}
                      className="storybook-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-amberlamp px-3 py-2.5 text-center text-xs font-extrabold text-bark hover:bg-amberdeep sm:text-sm"
                    >
                      <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                      <span>Watch Calm Story</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEpisodeModal(ep, 'read')}
                      className="storybook-btn rounded-xl bg-limestone px-3 py-2.5 text-xs font-extrabold text-bark hover:bg-amberglow sm:text-sm"
                      title="Open Read-Along Written Story"
                    >
                      📖 Read
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Horizontal "Quick Moments (#Shorts)" Strip */}
          <div id="quick-moments" className="mt-16 border-t-2 border-sanddark pt-12">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="flex flex-wrap items-center gap-2 font-story text-2xl font-bold text-bark">
                  <span>✨ Quick Moments</span>
                  <span className="rounded-full border-2 border-bark bg-amberglow px-2.5 py-0.5 font-sans text-xs font-extrabold">
                    60-Second Calm #Shorts
                  </span>
                </h3>
                <p className="mt-1 text-sm font-semibold text-barksoft">
                  Bite-sized historical discoveries and gentle character introductions for curious little minds.
                </p>
              </div>
              <Link
                href={`${route('episodes.index')}#quick-moments`}
                className="text-sm font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep"
              >
                See all #Shorts →
              </Link>
            </div>

            <div className="calm-scroll grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {catalogShorts.map((sh) => (
                <button
                  key={sh.id}
                  type="button"
                  onClick={() => openEpisodeModal(sh, 'watch')}
                  className={`storybook-card flex items-start gap-3.5 rounded-2xl p-4 text-left transition hover:bg-amberglow ${sh.bg}`}
                >
                  {sh.thumbnailUrl ? (
                    <img
                      src={sh.thumbnailUrl}
                      alt=""
                      width={60}
                      height={84}
                      loading="lazy"
                      className="h-20 w-14 shrink-0 rounded-xl border-2 border-bark bg-parchment object-cover shadow-[0_2px_0_#2B1D14]"
                    />
                  ) : (
                    <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-bark bg-parchment text-2xl shadow-[0_2px_0_#2B1D14]">
                      {sh.icon}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <ExpandablePill className="mb-1 border border-bark bg-parchment px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-bark">
                      #Short • {sh.badge}
                    </ExpandablePill>
                    <h4 className="line-clamp-2 font-story text-sm font-bold leading-snug text-bark">{sh.title}</h4>
                    <p title={sh.subtitle} className="mt-1 line-clamp-1 text-xs font-bold text-barksoft">
                      {sh.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE KIDS PREVIEW: "WHO AM I IN THE BIBLE?" MINI GAME */}
      <WhoAmIQuiz id="interactive-quiz" />

      {/* 5. PRINTABLE CALM PACKS, BEDTIME AUDIO & ILLUSTRATED STORYBOOK COLLECTION */}
      <section id="printables-books" className="border-b-2 border-bark bg-limestone py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-2">
              <span className="inline-block rounded-full border-2 border-bark bg-amberglow px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-bark">
                Screen-Free Hands-On Extension
              </span>
              <h2 className="font-story text-3xl font-bold text-bark sm:text-4xl">
                Printable Calm Packs &amp; Illustrated Storybooks
              </h2>
              <p className="text-base font-semibold text-barksoft">
                Extend every animated Bible lesson around the kitchen table or tucked into bed—designed specifically for little hands ages 3 to 8.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setInfoModalType('sample')}
                className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-parchment px-5 py-3 text-sm font-extrabold text-bark hover:bg-amberglow"
              >
                <span>👀 Preview Sample Pack</span>
              </button>
              <Link
                href={route('printables.index')}
                className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-olive px-5 py-3 text-sm font-extrabold text-parchment hover:bg-[#5B6E4A]"
              >
                <span>🖍️ Browse All Printables</span>
              </Link>
              <Link
                href={route('bedtime-audio.show')}
                className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-dusk px-5 py-3 text-sm font-extrabold text-parchment hover:bg-duskdeep"
              >
                <span>🌙 Bedtime Audio</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href={route('printables.index')}
              className="storybook-card flex flex-col justify-between rounded-3xl bg-parchment p-5 hover:-translate-y-0.5"
            >
              <div>
                <div className="mb-4 flex h-40 items-center justify-center rounded-2xl border-2 border-bark bg-amberglow/60 p-4">
                  <svg viewBox="0 0 180 120" className="h-28 w-36" aria-hidden="true">
                    <rect x="25" y="10" width="110" height="100" rx="8" fill="#FFFFFF" stroke="#2B1D14" strokeWidth="2.5" />
                    <circle cx="80" cy="52" r="22" fill="none" stroke="#2B1D14" strokeWidth="2.2" strokeDasharray="4 2" />
                    <path d="M45 92 Q80 68 115 92" fill="none" stroke="#2B1D14" strokeWidth="2.2" />
                    <g transform="translate(132, 26) rotate(18)">
                      <rect x="0" y="12" width="16" height="62" rx="3" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2.2" />
                      <polygon points="0,12 16,12 8,0" fill="#C97E42" stroke="#2B1D14" strokeWidth="2.2" />
                    </g>
                  </svg>
                </div>
                <span className="text-xs font-extrabold uppercase text-olive">Weekly PDF Download</span>
                <h3 className="mt-1 font-story text-xl font-bold text-bark">Thick-Line Coloring Sheets</h3>
                <p className="mt-2 text-sm font-semibold text-barksoft">
                  Bold, frustration-free outlines matching every Luke 1 &amp; Genesis episode with a simple NIrV memory verse at the bottom.
                </p>
              </div>
              <div className="mt-4 flex justify-between border-t border-sanddark pt-3 text-xs font-extrabold text-bark">
                <span>Ages 3–8</span>
                <span>US Letter &amp; A4</span>
              </div>
            </Link>

            <Link
              href={route('printables.index')}
              className="storybook-card flex flex-col justify-between rounded-3xl bg-parchment p-5 hover:-translate-y-0.5"
            >
              <div>
                <div className="mb-4 flex h-40 items-center justify-center rounded-2xl border-2 border-bark bg-olivelight p-4">
                  <svg viewBox="0 0 180 120" className="h-28 w-36" aria-hidden="true">
                    <rect x="20" y="14" width="120" height="92" rx="8" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
                    <path d="M28 84 Q65 58 102 84 T134 80" fill="#6B8058" stroke="#2B1D14" strokeWidth="2" />
                    <circle cx="115" cy="54" r="22" fill="#FFF3D1" fillOpacity="0.85" stroke="#2B1D14" strokeWidth="3" />
                    <line x1="131" y1="70" x2="152" y2="91" stroke="#2B1D14" strokeWidth="5" strokeLinecap="round" />
                    <ellipse cx="115" cy="56" rx="9" ry="5" fill="#C97E42" stroke="#2B1D14" strokeWidth="1.8" />
                  </svg>
                </div>
                <span className="text-xs font-extrabold uppercase text-olive">Quiet Focus Activity</span>
                <h3 className="mt-1 font-story text-xl font-bold text-bark">Judea Hidden-Object Pages</h3>
                <p className="mt-2 text-sm font-semibold text-barksoft">
                  Can your child spot 5 clay oil lamps, 3 olive branches, and Joseph’s wooden square hidden in peaceful Nazareth scenes?
                </p>
              </div>
              <div className="mt-4 flex justify-between border-t border-sanddark pt-3 text-xs font-extrabold text-bark">
                <span>Sunday Morning Ready</span>
                <span>Zero Prep</span>
              </div>
            </Link>

            <Link
              href={route('bedtime-audio.show')}
              className="storybook-card flex flex-col justify-between rounded-3xl bg-parchment p-5 hover:-translate-y-0.5"
            >
              <div>
                <div className="mb-4 flex h-40 items-center justify-center rounded-2xl border-2 border-bark bg-dusklight p-4">
                  <svg viewBox="0 0 180 120" className="h-28 w-36" aria-hidden="true">
                    <rect x="30" y="14" width="82" height="94" rx="10" transform="rotate(-6 71 61)" fill="#355570" stroke="#2B1D14" strokeWidth="2.5" />
                    <rect x="58" y="14" width="82" height="94" rx="10" transform="rotate(6 99 61)" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
                    <path d="M98 36 L101 44 L109 47 L101 50 L98 58 L95 50 L87 47 L95 44 Z" fill="#E09F3E" stroke="#2B1D14" strokeWidth="1.5" />
                    <line x1="76" y1="72" x2="120" y2="75" stroke="#2B1D14" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="78" y1="84" x2="112" y2="86" stroke="#6B8058" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </div>
                <span className="text-xs font-extrabold uppercase text-dusk">Evening Routine</span>
                <h3 className="mt-1 font-story text-xl font-bold text-bark">Bedtime Prayer Cards &amp; Audio</h3>
                <p className="mt-2 text-sm font-semibold text-barksoft">
                  Illustrated bedside prayers plus gentle bedtime &amp; morning audio meditations with optional sleep timers.
                </p>
              </div>
              <div className="mt-4 flex justify-between border-t border-sanddark pt-3 text-xs font-extrabold text-bark">
                <span>4 Cards / Sheet</span>
                <span>Sleep Timer Ready</span>
              </div>
            </Link>

            <Link
              href={route('heart-peace-k4r.show')}
              className="storybook-card flex flex-col justify-between rounded-3xl bg-amberglow/45 p-5 hover:-translate-y-0.5"
            >
              <div>
                <div className="mb-4 flex h-40 items-center justify-center rounded-2xl border-2 border-bark bg-parchment p-4">
                  <svg viewBox="0 0 180 120" className="h-28 w-36" aria-hidden="true">
                    <rect x="34" y="22" width="84" height="84" rx="8" fill="#6B8058" stroke="#2B1D14" strokeWidth="2.5" />
                    <rect x="48" y="14" width="84" height="84" rx="8" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2.5" />
                    <rect x="56" y="14" width="10" height="84" fill="#C97E42" stroke="#2B1D14" strokeWidth="2.2" />
                    <circle cx="96" cy="50" r="16" fill="#FFF3D1" stroke="#2B1D14" strokeWidth="2" />
                    <rect x="76" y="74" width="40" height="8" rx="4" fill="#FAF5EA" />
                  </svg>
                </div>
                <span className="text-xs font-extrabold uppercase text-amberdeep">Physical Book Collection</span>
                <h3 className="mt-1 font-story text-xl font-bold text-bark">10-Book Square Storybook Series</h3>
                <p className="mt-2 text-sm font-semibold text-barksoft">
                  Collectible 8.5” × 8.5” soft-matte square picture books adapting our Luke 1–2 and Creation animations word-for-word.
                </p>
              </div>
              <div className="mt-4 flex justify-between border-t border-bark/20 pt-3 text-xs font-extrabold text-bark">
                <span>Free Companion Journal</span>
                <span>Ships US &amp; Canada</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. PARENTS, HOMESCHOOLERS & TEACHERS SUBSCRIPTION SECTION (CAD$) */}
      <section id="parents-pricing" className="border-b-2 border-bark bg-parchment py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-3xl space-y-4 text-center">
            <span className="inline-block rounded-full border-2 border-bark bg-olivelight px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-olive">
              For Parents, Grandparents, Homeschoolers &amp; Teachers
            </span>
            <h2 className="font-story text-3xl font-bold leading-tight text-bark sm:text-4xl lg:text-[2.65rem]">
              A Calm Digital Sanctuary Worthy of Your Child’s Attention
            </h2>
            <p className="text-base font-semibold leading-relaxed text-barksoft sm:text-lg">
              Free video platforms surround Bible stories with algorithmic rabbit holes, frantic 2-second camera cuts, and unpredictable ads. Your membership sustains a peaceful, verified-adult sanctuary where Scripture stays gentle and unhurried.
            </p>
          </div>

          <div className="mb-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-2xl border-2 border-bark bg-limestone p-5">
              <h3 className="flex items-center gap-2 font-story text-lg font-bold text-bark">
                <span>🚫</span> <span>No Algorithm Rabbit Holes</span>
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-barksoft">
                When an episode ends, it peacefully stops—never auto-playing noisy third-party videos or commercial channels.
              </p>
            </div>
            <div className="rounded-2xl border-2 border-bark bg-limestone p-5">
              <h3 className="flex items-center gap-2 font-story text-lg font-bold text-bark">
                <span>🕯️</span> <span>Nervous-System Friendly</span>
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-barksoft">
                Crafted with warm parchment palettes, gentle frame pacing, and calming storytelling safe right before bedtime.
              </p>
            </div>
            <div className="rounded-2xl border-2 border-bark bg-limestone p-5">
              <h3 className="flex items-center gap-2 font-story text-lg font-bold text-bark">
                <span>🔐</span> <span>Verified Adult Accounts Only</span>
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-barksoft">
                Protected by our COPPA &amp; PIPEDA Parental Gate. Children watch freely without ever creating personal profiles.
              </p>
            </div>
          </div>

          <div className="mb-10 flex flex-col items-center justify-center">
            <div className="inline-flex items-center rounded-2xl border-2 border-bark bg-limestone p-1.5 shadow-[0_3px_0_#2B1D14]">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${
                  billingCycle === 'monthly'
                    ? 'border-2 border-bark bg-parchment text-bark'
                    : 'text-barksoft hover:text-bark'
                }`}
              >
                Monthly Billing (CAD$)
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${
                  billingCycle === 'annual'
                    ? 'border-2 border-bark bg-parchment text-bark'
                    : 'text-barksoft hover:text-bark'
                }`}
              >
                <span>Annual Billing</span>
                <span className="rounded-full bg-olive px-2.5 py-0.5 text-[11px] font-extrabold text-parchment">
                  Save ~28%
                </span>
              </button>
            </div>
            <p className="mt-2.5 text-xs font-bold text-barksoft">
              All prices displayed in Canadian Dollars (CAD$) • Cancel or switch anytime in two clicks
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-3">
            <div className="storybook-card flex flex-col justify-between rounded-3xl bg-parchment p-7">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-bark bg-limestone px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-barksoft">
                    Starter Access
                  </span>
                </div>
                <h3 className="font-story text-2xl font-bold text-bark">Free Family Explorer</h3>
                <p className="mt-1 text-sm font-semibold text-barksoft">
                  Try our calm Bible storytelling style and interactive quizzes together at home.
                </p>

                <div className="my-6 border-b-2 border-sanddark pb-6">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-story text-4xl font-bold text-bark">CAD$ 0</span>
                    <span className="text-sm font-bold text-barksoft">/ month</span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-olive">Always free • No credit card needed</p>
                </div>

                <ul className="space-y-3 text-sm font-bold text-bark">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>Selected calm 2D episodes in our Ad-Free Theater</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>Interactive Family Bible Quizzes (Luke 1 &amp; Creation)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>1 Free Sample Printable Calm Pack (PDF)</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setInfoModalType('sample')}
                  className="storybook-btn w-full rounded-2xl bg-limestone px-5 py-3.5 text-sm font-extrabold text-bark hover:bg-sanddark"
                >
                  Download Free Sample Pack
                </button>
              </div>
            </div>

            <div className="storybook-card relative flex flex-col justify-between rounded-3xl bg-amberglow/55 p-7 lg:-translate-y-2">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-bark bg-amberlamp px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-bark shadow-[0_2px_0_#2B1D14]">
                ⭐ Most Popular for Families
              </div>

              <div>
                <div className="mb-3 mt-1 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-bark bg-parchment px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-bark">
                    Home &amp; Grandparents
                  </span>
                </div>
                <h3 className="font-story text-2xl font-bold text-bark">Family Calm Membership</h3>
                <p className="mt-1 text-sm font-semibold text-barksoft">
                  Complete ad-free streaming, bedtime audio stories, and weekly printable calm packs.
                </p>

                <div className="my-6 border-b-2 border-bark/20 pb-6">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-story text-4xl font-bold text-bark">
                      {billingCycle === 'annual' ? 'CAD$ 69.00' : 'CAD$ 7.99'}
                    </span>
                    <span className="text-sm font-bold text-barksoft">
                      {billingCycle === 'annual' ? '/ year' : '/ month'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-extrabold text-olive">
                    {billingCycle === 'annual'
                      ? 'Equals CAD$ 5.75 / month • Save ~28% annually'
                      : 'Or CAD$ 69.00 / year (Save ~28% annually)'}
                  </p>
                </div>

                <ul className="space-y-3 text-sm font-bold text-bark">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>Full Ad-Free Calm Theater &amp; Read-Along Storybooks</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>Weekly Printable Coloring, Hidden-Object &amp; Activity Packs</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>Morning &amp; Bedtime Audio Bible Meditations for Kids</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>Special Member Terms on the 10-Book Physical Storybook Series</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => triggerPlanCheckout('Family Calm Membership')}
                  className="storybook-btn w-full rounded-2xl bg-amberlamp px-5 py-4 text-base font-extrabold text-bark hover:bg-amberdeep"
                >
                  Start Family Membership
                </button>
              </div>
            </div>

            <div className="storybook-card flex flex-col justify-between rounded-3xl bg-parchment p-7">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-bark bg-dusk px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-parchment">
                    Co-ops &amp; Churches
                  </span>
                </div>
                <h3 className="font-story text-2xl font-bold text-bark">Homeschool &amp; Ministry Pass</h3>
                <p className="mt-1 text-sm font-semibold text-barksoft">
                  Equipped for Sunday School classrooms, Christian preschools, and homeschool co-ops.
                </p>

                <div className="my-6 border-b-2 border-sanddark pb-6">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-story text-4xl font-bold text-bark">
                      {billingCycle === 'annual' ? 'CAD$ 129.00' : 'CAD$ 14.99'}
                    </span>
                    <span className="text-sm font-bold text-barksoft">
                      {billingCycle === 'annual' ? '/ year' : '/ month'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-extrabold text-olive">
                    {billingCycle === 'annual'
                      ? 'Equals CAD$ 10.75 / month • Save ~28% annually'
                      : 'Or CAD$ 129.00 / year (Save ~28% annually)'}
                  </p>
                </div>

                <ul className="space-y-3 text-sm font-bold text-bark">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>Everything in Family Calm Membership</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>Classroom &amp; Sunday School Projection Permission</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>Printable Teacher Lesson Guides &amp; Discussion Prompts</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>NIrV Scripture Memory Cards &amp; Multi-Student Activity Bundles</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => triggerPlanCheckout('Homeschool & Ministry Pass')}
                  className="storybook-btn w-full rounded-2xl bg-dusk px-5 py-3.5 text-sm font-extrabold text-parchment hover:bg-duskdeep"
                >
                  Start Homeschool &amp; Ministry Pass
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modals */}
      <CalmStoryModal
        episode={modalEpisode}
        initialTab={modalTab}
        onClose={() => setModalEpisode(null)}
        onRequestPrintable={(ep) =>
          openGate(
            `Download Coloring Sheet — ${ep.title}`,
            'Verify you are a grown-up to download the printable PDF coloring page for this episode.',
          )
        }
      />

      <ParentalGateModal
        isOpen={Boolean(gateConfig)}
        destinationTitle={gateConfig?.destinationTitle}
        description={gateConfig?.description}
        preferredPlan={gateConfig?.preferredPlan}
        onClose={() => setGateConfig(null)}
      />

      <InfoPolicyModal
        type={infoModalType}
        onClose={() => setInfoModalType(null)}
        onOpenGate={(title, description) => openGate(title, description)}
      />
    </SiteLayout>
  );
}
