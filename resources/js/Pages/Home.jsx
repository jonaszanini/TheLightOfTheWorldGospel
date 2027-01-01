import CalmStoryModal from '@/Components/CalmStoryModal';
import EpisodeSceneSvg, { HeroJudeaScene } from '@/Components/EpisodeSceneSvg';
import ExpandablePill from '@/Components/ExpandablePill';
import InfoPolicyModal from '@/Components/InfoPolicyModal';
import ParentalGateModal from '@/Components/ParentalGateModal';
import WhoAmIQuiz from '@/Components/WhoAmIQuiz';
import SiteLayout from '@/Layouts/SiteLayout';
import {
  categorizeEpisode,
  findMatchingCatalogEntry,
  formatDurationLabel,
  getLocalizedCatalogEpisodes,
  getLocalizedCatalogShorts,
  getLocalizedEpisodeFilters,
} from '@/data/storybookCatalog';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link } from '@inertiajs/react';
import { Check, Play } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function Home({ episodes = [], shorts = [] }) {
  const { messages, t } = useI18n();
  const [activeFilter, setActiveFilter] = useState('all');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [modalEpisode, setModalEpisode] = useState(null);
  const [modalTab, setModalTab] = useState('watch');
  const [gateConfig, setGateConfig] = useState(null);
  const [infoModalType, setInfoModalType] = useState(null);

  const hasLiveEpisodes = Array.isArray(episodes) && episodes.length > 0;
  const hasLiveShorts = Array.isArray(shorts) && shorts.length > 0;

  const fallbackEpisodes = useMemo(
    () => getLocalizedCatalogEpisodes(messages, t),
    [messages, t],
  );
  const fallbackShorts = useMemo(
    () => getLocalizedCatalogShorts(messages, t),
    [messages, t],
  );
  const episodeFilters = useMemo(() => getLocalizedEpisodeFilters(t), [t]);

  const catalogEpisodes = useMemo(() => {
    if (!hasLiveEpisodes) {
      return fallbackEpisodes;
    }

    return episodes.map((dbEp) => {
      const match = findMatchingCatalogEntry(dbEp, messages, t);
      const duration = formatDurationLabel(dbEp.durationSeconds, match?.duration || '', t);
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
        ageRange: dbEp.ageRange || t('home.theater.ages_default'),
        tagLabel: dbEp.seriesTitle || match?.tagLabel || t('home.theater.default_tag'),
        summary: dbEp.summary || match?.summary || '',
        wonderQuestion:
          (Array.isArray(dbEp.parentQuestions) && dbEp.parentQuestions[0]) ||
          match?.wonderQuestion ||
          t('home.theater.default_wonder_question'),
        readAlong,
        thumbnailUrl: dbEp.thumbnailUrl || null,
        sceneKey: match?.sceneKey || 'god-rested',
        categories: categorizeEpisode(dbEp),
        episodeUrl: route('episodes.show', dbEp.slug),
        storyUrl: dbEp.storyUrl || null,
      };
    });
  }, [episodes, fallbackEpisodes, hasLiveEpisodes, messages, t]);

  const catalogShorts = useMemo(() => {
    if (!hasLiveShorts) {
      return fallbackShorts;
    }

    return shorts.map((sh) => ({
      id: sh.slug,
      slug: sh.slug,
      youtubeId: sh.youtubeId || null,
      title: sh.title,
      subtitle: sh.bibleReference
        ? t('home.shorts.reference_subtitle', { reference: sh.bibleReference })
        : t('home.shorts.default_subtitle'),
      badge: sh.seriesTitle || sh.bibleReference || t('home.shorts.default_badge'),
      bg: 'bg-amberglow/40',
      icon: '✨',
      scripture: sh.bibleReference || '',
      duration: formatDurationLabel(sh.durationSeconds, t('home.shorts.default_duration'), t),
      summary: sh.summary || t('home.shorts.default_summary'),
      wonderQuestion:
        (Array.isArray(sh.parentQuestions) && sh.parentQuestions[0]) ||
        t('home.shorts.default_wonder_question'),
      readAlong: [sh.verseText, sh.summary].filter(Boolean),
      thumbnailUrl: sh.thumbnailUrl || null,
      episodeUrl: route('episodes.show', sh.slug),
      storyUrl: sh.storyUrl || null,
    }));
  }, [fallbackShorts, hasLiveShorts, shorts, t]);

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

  const triggerPlanCheckout = (planKey) => {
    const isMinistry = planKey === 'ministry';
    const planName = isMinistry ? t('home.pricing.plans.ministry.title') : t('home.pricing.plans.family.title');
    const priceAmount = isMinistry
      ? billingCycle === 'annual'
        ? t('home.pricing.plans.ministry.price_annual')
        : t('home.pricing.plans.ministry.price_monthly')
      : billingCycle === 'annual'
        ? t('home.pricing.plans.family.price_annual')
        : t('home.pricing.plans.family.price_monthly');
    const period = billingCycle === 'annual' ? t('home.pricing.per_year') : t('home.pricing.per_month');
    const priceSummary = `${priceAmount} ${period}`;

    openGate(
      `${planName} (${priceSummary})`,
      t('home.pricing.checkout_gate_desc'),
      `${planName} — ${priceSummary}`,
    );
  };

  return (
    <SiteLayout fullBleed>
      <Head title={t('home.meta.head_title')} />

      {/* 2. STORYBOOK HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#E3D7C3] bg-gradient-to-b from-parchment via-parchment to-limestone pb-14 pt-8 sm:pb-20 sm:pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Hero Left Copy */}
            <div className="space-y-6 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E3D7C3] bg-amberglow px-4 py-1.5 shadow-[0_2px_0_rgba(43,29,20,0.08)]">
                <span className="text-base" aria-hidden="true">🪔</span>
                <span className="text-xs font-extrabold tracking-wide text-bark sm:text-sm">
                  {t('home.hero.badge')}
                </span>
              </div>

              <h1 className="font-story text-4xl font-bold leading-[1.12] text-bark sm:text-5xl lg:text-[3.35rem]">
                {t('home.hero.title')}
              </h1>

              <p className="max-w-xl text-base font-semibold leading-relaxed text-barksoft sm:text-lg">
                {t('home.hero.subtitle')}
              </p>

              <div className="flex flex-col items-stretch gap-4 pt-2 sm:flex-row sm:items-center">
                <a
                  href="#episodes"
                  className="storybook-btn inline-flex items-center justify-center gap-2.5 rounded-2xl bg-amberlamp px-6 py-4 text-base font-extrabold text-bark hover:bg-amberdeep"
                >
                  <Play className="h-5 w-5 fill-bark" aria-hidden="true" />
                  <span>{t('home.hero.cta_watch')}</span>
                </a>

                <a
                  href="#parents-pricing"
                  className="storybook-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-parchment px-6 py-4 text-base font-extrabold text-bark hover:bg-amberglow"
                >
                  <span>{t('home.hero.cta_membership')}</span>
                </a>
              </div>

              <p className="flex items-center gap-2 text-xs font-bold text-olivedeep sm:text-sm">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('home.hero.reassurance')}</span>
              </p>
            </div>

            {/* Hero Right 2D Storybook Illustrated Scene */}
            <div className="lg:col-span-6">
              <div className="storybook-card overflow-hidden rounded-3xl bg-dusk p-3 sm:p-4">
                <div className="relative overflow-hidden rounded-2xl border border-[#E3D7C3]">
                  <HeroJudeaScene />

                  {featuredEpisode ? (
                    <button
                      type="button"
                      onClick={() => openEpisodeModal(featuredEpisode, 'watch')}
                      className="absolute bottom-3 left-3 right-3 flex max-w-[calc(100%-1.5rem)] items-center gap-3 rounded-2xl border border-[#E3D7C3] bg-parchment/95 px-3.5 py-2.5 text-left text-bark shadow-[0_3px_0_rgba(43,29,20,0.08),0_6px_14px_rgba(43,29,20,0.05)] transition hover:bg-amberglow sm:right-auto sm:w-fit sm:px-4"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E3D7C3] bg-amberlamp">
                        <Play className="ml-0.5 h-4 w-4 fill-bark" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-olivedeep">
                          {featuredEpisode.duration
                            ? t('home.hero.featured_story_duration', { duration: featuredEpisode.duration })
                            : t('home.hero.featured_story')}
                        </span>
                        <span className="line-clamp-2 break-words font-story text-sm font-bold leading-snug text-bark sm:text-base">
                          {t('home.hero.watch_featured', { title: featuredEpisode.title })}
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
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E3D7C3] bg-amberglow text-lg" aria-hidden="true">
                🛡️
              </span>
              <div>
                <p className="text-sm font-extrabold text-bark">{t('home.trust.ad_free_title')}</p>
                <p className="text-xs font-semibold text-barksoft">{t('home.trust.ad_free_desc')}</p>
              </div>
            </div>
            <div className="storybook-card-soft flex items-center gap-3 rounded-2xl bg-parchment p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E3D7C3] bg-olivelight text-lg" aria-hidden="true">
                🌿
              </span>
              <div>
                <p className="text-sm font-extrabold text-bark">{t('home.trust.low_stim_title')}</p>
                <p className="text-xs font-semibold text-barksoft">{t('home.trust.low_stim_desc')}</p>
              </div>
            </div>
            <div className="storybook-card-soft flex items-center gap-3 rounded-2xl bg-parchment p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E3D7C3] bg-amberglow text-lg" aria-hidden="true">
                📖
              </span>
              <div>
                <p className="text-sm font-extrabold text-bark">{t('home.trust.scripture_title')}</p>
                <p className="text-xs font-semibold text-barksoft">{t('home.trust.scripture_desc')}</p>
              </div>
            </div>
            <div className="storybook-card-soft flex items-center gap-3 rounded-2xl bg-parchment p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E3D7C3] bg-dusklight text-lg" aria-hidden="true">
                🔒
              </span>
              <div>
                <p className="text-sm font-extrabold text-bark">{t('home.trust.safety_title')}</p>
                <p className="text-xs font-semibold text-barksoft">{t('home.trust.safety_desc')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CALM EPISODE THEATER & FILTERABLE CATALOG */}
      <section id="episodes" className="scroll-mt-28 border-b border-[#E3D7C3] bg-parchment py-16 sm:scroll-mt-32 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-2">
              <span className="inline-block rounded-full border border-bark/10 bg-olivelight px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-olivedeep">
                {t('home.theater.eyebrow')}
              </span>
              <h2 className="font-story text-3xl font-bold text-bark sm:text-4xl">
                {t('home.theater.title')}
              </h2>
              <p className="text-base font-semibold text-barksoft">
                {t('home.theater.description')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
              <div className="rounded-xl border border-[#E3D7C3] bg-limestone px-3.5 py-2 text-xs font-extrabold text-bark">
                🎧 {t('home.theater.stories_count', { count: catalogEpisodes.length })}
              </div>
              <Link
                href={route('episodes.index')}
                className="storybook-btn rounded-xl bg-parchment px-3.5 py-2 text-xs font-extrabold text-dusk hover:bg-amberglow"
              >
                {t('home.theater.full_library')}
              </Link>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="mb-9 flex flex-wrap items-center gap-2.5" role="tablist" aria-label={t('home.theater.filter_aria')}>
            {episodeFilters.map((filter) => {
              const isActive = activeFilter === filter.key;
              return (
                <button
                  key={filter.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter.key)}
                  className={`storybook-btn inline-flex min-h-[40px] items-center rounded-full px-4 py-2 text-sm font-extrabold text-bark ${
                    isActive ? 'bg-amberlamp' : 'bg-parchment hover:bg-limestone'
                  }`}
                >
                  {filter.key === 'all'
                    ? t('home.theater.filter_all_count', { label: filter.label, count: catalogEpisodes.length })
                    : filter.label}
                </button>
              );
            })}
            <a
              href="#quick-moments"
              className="storybook-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-limestone px-4 py-2 text-sm font-extrabold text-bark hover:bg-amberglow"
            >
              <span>⚡ {t('home.theater.quick_moments_pill')}</span>
            </a>
          </div>

          {/* Episode Cards Grid */}
          {filteredEpisodes.length === 0 ? (
            <div className="storybook-card rounded-3xl bg-limestone p-8 text-center">
              <p className="font-story text-xl font-bold text-bark">{t('home.theater.empty_title')}</p>
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className="storybook-btn mt-4 rounded-xl bg-amberlamp px-5 py-2.5 text-sm font-extrabold text-bark"
              >
                {t('home.theater.empty_cta')}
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
                      className="relative block aspect-[16/9] w-full overflow-hidden rounded-t-[21px] border-b border-[#E3D7C3] bg-limestone text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amberlamp"
                      aria-label={t('home.theater.play_aria', { title: ep.title })}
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
                      <span className="absolute left-3 top-3 rounded-full border border-[#E3D7C3] bg-parchment/95 px-2.5 py-1 text-[11px] font-extrabold text-bark">
                        {ep.ageRange || t('home.theater.ages_default')}
                      </span>
                      {ep.duration ? (
                        <span className="absolute right-3 top-3 rounded-full bg-bark/85 px-2.5 py-1 text-[11px] font-extrabold text-amberglow">
                          {ep.duration}
                        </span>
                      ) : null}
                      <span className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#C98A2E] bg-amberlamp shadow-[0_3px_0_#B87B22] transition group-hover:bg-amberdeep">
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
                        <span className="shrink-0 text-[11px] font-extrabold text-olivedeep">• {ep.tagLabel}</span>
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
                      className="storybook-btn inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-amberlamp px-3 py-2.5 text-center text-xs font-extrabold text-bark hover:bg-amberdeep sm:text-sm"
                    >
                      <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />
                      <span>{t('home.theater.watch_calm_story')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEpisodeModal(ep, 'read')}
                      className="storybook-btn inline-flex min-h-[40px] items-center rounded-xl bg-limestone px-3 py-2.5 text-xs font-extrabold text-bark hover:bg-amberglow sm:text-sm"
                      title={t('home.theater.read_title')}
                    >
                      📖 {t('home.theater.read_short')}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Horizontal "Quick Moments (#Shorts)" Strip */}
          <div id="quick-moments" className="mt-16 scroll-mt-28 border-t border-[#E3D7C3] pt-12 sm:scroll-mt-32">
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="flex flex-wrap items-center gap-2 font-story text-2xl font-bold text-bark">
                  <span>✨ {t('home.shorts.heading')}</span>
                  <span className="rounded-full border border-[#E3D7C3] bg-amberglow px-2.5 py-0.5 font-sans text-xs font-extrabold">
                    {t('home.shorts.badge')}
                  </span>
                </h3>
                <p className="mt-1 text-sm font-semibold text-barksoft">
                  {t('home.shorts.description')}
                </p>
              </div>
              <Link
                href={`${route('episodes.index')}#quick-moments`}
                className="text-sm font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep"
              >
                {t('home.shorts.see_all')}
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
                      className="h-20 w-14 shrink-0 rounded-xl border border-[#E3D7C3] bg-parchment object-cover shadow-[0_2px_0_rgba(43,29,20,0.08)]"
                    />
                  ) : (
                    <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E3D7C3] bg-parchment text-2xl shadow-[0_2px_0_rgba(43,29,20,0.08)]">
                      {sh.icon}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <ExpandablePill className="mb-1 border border-bark bg-parchment px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-bark">
                      {t('home.shorts.short_prefix', { badge: sh.badge })}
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
      <section id="printables-books" className="border-b border-[#E3D7C3] bg-limestone py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-2">
              <span className="inline-block rounded-full border border-[#E3D7C3] bg-amberglow px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-bark">
                {t('home.printables.eyebrow')}
              </span>
              <h2 className="font-story text-3xl font-bold text-bark sm:text-4xl">
                {t('home.printables.title')}
              </h2>
              <p className="text-base font-semibold text-barksoft">
                {t('home.printables.description')}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setInfoModalType('sample')}
                className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-parchment px-5 py-3 text-sm font-extrabold text-bark hover:bg-amberglow"
              >
                <span>👀 {t('home.printables.preview_sample')}</span>
              </button>
              <Link
                href={route('printables.index')}
                className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-olivedeep px-5 py-3 text-sm font-extrabold text-parchment hover:bg-[#3F4F33]"
              >
                <span>🖍️ {t('home.printables.browse_all')}</span>
              </Link>
              <Link
                href={route('bedtime-audio.show')}
                className="storybook-btn inline-flex items-center gap-2 rounded-2xl bg-dusk px-5 py-3 text-sm font-extrabold text-parchment hover:bg-duskdeep"
              >
                <span>🌙 {t('home.printables.bedtime_audio')}</span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href={route('printables.index')}
              className="storybook-card flex flex-col justify-between rounded-3xl bg-parchment p-5 hover:-translate-y-0.5"
            >
              <div>
                <div className="mb-4 flex h-40 items-center justify-center rounded-2xl border border-[#E3D7C3] bg-amberglow/60 p-4">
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
                <span className="text-xs font-extrabold uppercase text-olivedeep">
                  {t('home.printables.cards.coloring.eyebrow')}
                </span>
                <h3 className="mt-1 font-story text-xl font-bold text-bark">
                  {t('home.printables.cards.coloring.title')}
                </h3>
                <p className="mt-2 text-sm font-semibold text-barksoft">
                  {t('home.printables.cards.coloring.description')}
                </p>
              </div>
              <div className="mt-4 flex justify-between border-t border-sanddark pt-3 text-xs font-extrabold text-bark">
                <span>{t('home.printables.cards.coloring.meta_left')}</span>
                <span>{t('home.printables.cards.coloring.meta_right')}</span>
              </div>
            </Link>

            <Link
              href={route('printables.index')}
              className="storybook-card flex flex-col justify-between rounded-3xl bg-parchment p-5 hover:-translate-y-0.5"
            >
              <div>
                <div className="mb-4 flex h-40 items-center justify-center rounded-2xl border border-[#E3D7C3] bg-olivelight p-4">
                  <svg viewBox="0 0 180 120" className="h-28 w-36" aria-hidden="true">
                    <rect x="20" y="14" width="120" height="92" rx="8" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
                    <path d="M28 84 Q65 58 102 84 T134 80" fill="#6B8058" stroke="#2B1D14" strokeWidth="2" />
                    <circle cx="115" cy="54" r="22" fill="#FFF3D1" fillOpacity="0.85" stroke="#2B1D14" strokeWidth="3" />
                    <line x1="131" y1="70" x2="152" y2="91" stroke="#2B1D14" strokeWidth="5" strokeLinecap="round" />
                    <ellipse cx="115" cy="56" rx="9" ry="5" fill="#C97E42" stroke="#2B1D14" strokeWidth="1.8" />
                  </svg>
                </div>
                <span className="text-xs font-extrabold uppercase text-olivedeep">
                  {t('home.printables.cards.hidden.eyebrow')}
                </span>
                <h3 className="mt-1 font-story text-xl font-bold text-bark">
                  {t('home.printables.cards.hidden.title')}
                </h3>
                <p className="mt-2 text-sm font-semibold text-barksoft">
                  {t('home.printables.cards.hidden.description')}
                </p>
              </div>
              <div className="mt-4 flex justify-between border-t border-sanddark pt-3 text-xs font-extrabold text-bark">
                <span>{t('home.printables.cards.hidden.meta_left')}</span>
                <span>{t('home.printables.cards.hidden.meta_right')}</span>
              </div>
            </Link>

            <Link
              href={route('bedtime-audio.show')}
              className="storybook-card flex flex-col justify-between rounded-3xl bg-parchment p-5 hover:-translate-y-0.5"
            >
              <div>
                <div className="mb-4 flex h-40 items-center justify-center rounded-2xl border border-[#E3D7C3] bg-dusklight p-4">
                  <svg viewBox="0 0 180 120" className="h-28 w-36" aria-hidden="true">
                    <rect x="30" y="14" width="82" height="94" rx="10" transform="rotate(-6 71 61)" fill="#355570" stroke="#2B1D14" strokeWidth="2.5" />
                    <rect x="58" y="14" width="82" height="94" rx="10" transform="rotate(6 99 61)" fill="#FAF5EA" stroke="#2B1D14" strokeWidth="2.5" />
                    <path d="M98 36 L101 44 L109 47 L101 50 L98 58 L95 50 L87 47 L95 44 Z" fill="#E09F3E" stroke="#2B1D14" strokeWidth="1.5" />
                    <line x1="76" y1="72" x2="120" y2="75" stroke="#2B1D14" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="78" y1="84" x2="112" y2="86" stroke="#6B8058" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </div>
                <span className="text-xs font-extrabold uppercase text-dusk">
                  {t('home.printables.cards.bedtime.eyebrow')}
                </span>
                <h3 className="mt-1 font-story text-xl font-bold text-bark">
                  {t('home.printables.cards.bedtime.title')}
                </h3>
                <p className="mt-2 text-sm font-semibold text-barksoft">
                  {t('home.printables.cards.bedtime.description')}
                </p>
              </div>
              <div className="mt-4 flex justify-between border-t border-sanddark pt-3 text-xs font-extrabold text-bark">
                <span>{t('home.printables.cards.bedtime.meta_left')}</span>
                <span>{t('home.printables.cards.bedtime.meta_right')}</span>
              </div>
            </Link>

            <Link
              href={route('heart-peace-k4r.show')}
              className="storybook-card flex flex-col justify-between rounded-3xl bg-amberglow/45 p-5 hover:-translate-y-0.5"
            >
              <div>
                <div className="mb-4 flex h-40 items-center justify-center rounded-2xl border border-[#E3D7C3] bg-parchment p-4">
                  <svg viewBox="0 0 180 120" className="h-28 w-36" aria-hidden="true">
                    <rect x="34" y="22" width="84" height="84" rx="8" fill="#6B8058" stroke="#2B1D14" strokeWidth="2.5" />
                    <rect x="48" y="14" width="84" height="84" rx="8" fill="#E09F3E" stroke="#2B1D14" strokeWidth="2.5" />
                    <rect x="56" y="14" width="10" height="84" fill="#C97E42" stroke="#2B1D14" strokeWidth="2.2" />
                    <circle cx="96" cy="50" r="16" fill="#FFF3D1" stroke="#2B1D14" strokeWidth="2" />
                    <rect x="76" y="74" width="40" height="8" rx="4" fill="#FAF5EA" />
                  </svg>
                </div>
                <span className="text-xs font-extrabold uppercase text-amberdeep">
                  {t('home.printables.cards.books.eyebrow')}
                </span>
                <h3 className="mt-1 font-story text-xl font-bold text-bark">
                  {t('home.printables.cards.books.title')}
                </h3>
                <p className="mt-2 text-sm font-semibold text-barksoft">
                  {t('home.printables.cards.books.description')}
                </p>
              </div>
              <div className="mt-4 flex justify-between border-t border-[#E3D7C3] pt-3 text-xs font-extrabold text-bark">
                <span>{t('home.printables.cards.books.meta_left')}</span>
                <span>{t('home.printables.cards.books.meta_right')}</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. PARENTS, HOMESCHOOLERS & TEACHERS SUBSCRIPTION SECTION (CAD$) */}
      <section id="parents-pricing" className="border-b border-[#E3D7C3] bg-parchment py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-3xl space-y-4 text-center">
            <span className="inline-block rounded-full border border-[#E3D7C3] bg-olivelight px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-olivedeep">
              {t('home.pricing.eyebrow')}
            </span>
            <h2 className="font-story text-3xl font-bold leading-tight text-bark sm:text-4xl lg:text-[2.65rem]">
              {t('home.pricing.title')}
            </h2>
            <p className="text-base font-semibold leading-relaxed text-barksoft sm:text-lg">
              {t('home.pricing.description')}
            </p>
          </div>

          <div className="mb-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-[#E3D7C3] bg-limestone p-5">
              <h3 className="flex items-center gap-2 font-story text-lg font-bold text-bark">
                <span aria-hidden="true">🚫</span> <span>{t('home.pricing.pillars.no_algo_title')}</span>
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-barksoft">
                {t('home.pricing.pillars.no_algo_desc')}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E3D7C3] bg-limestone p-5">
              <h3 className="flex items-center gap-2 font-story text-lg font-bold text-bark">
                <span aria-hidden="true">🕯️</span> <span>{t('home.pricing.pillars.nervous_title')}</span>
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-barksoft">
                {t('home.pricing.pillars.nervous_desc')}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E3D7C3] bg-limestone p-5">
              <h3 className="flex items-center gap-2 font-story text-lg font-bold text-bark">
                <span aria-hidden="true">🔐</span> <span>{t('home.pricing.pillars.adult_title')}</span>
              </h3>
              <p className="mt-1.5 text-sm font-semibold text-barksoft">
                {t('home.pricing.pillars.adult_desc')}
              </p>
            </div>
          </div>

          <div className="mb-10 flex flex-col items-center justify-center">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E3D7C3] bg-limestone p-1.5 shadow-[0_3px_0_rgba(43,29,20,0.08),0_6px_14px_rgba(43,29,20,0.05)]">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`min-h-[40px] rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${
                  billingCycle === 'monthly'
                    ? 'border border-[#E3D7C3] bg-parchment text-bark'
                    : 'text-barksoft hover:text-bark'
                }`}
              >
                {t('home.pricing.monthly_billing')}
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('annual')}
                className={`flex min-h-[40px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${
                  billingCycle === 'annual'
                    ? 'border border-[#E3D7C3] bg-parchment text-bark'
                    : 'text-barksoft hover:text-bark'
                }`}
              >
                <span>{t('home.pricing.annual_billing')}</span>
                <span className="rounded-full bg-olivedeep px-2.5 py-0.5 text-[11px] font-extrabold text-parchment">
                  {t('home.pricing.save_badge')}
                </span>
              </button>
            </div>
            <p className="mt-2.5 text-xs font-bold text-barksoft">
              {t('home.pricing.cad_note')}
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-3">
            {/* Free Plan */}
            <div className="storybook-card flex flex-col justify-between rounded-3xl bg-parchment p-7">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-bark/10 bg-limestone px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-barksoft">
                    {t('home.pricing.plans.free.badge')}
                  </span>
                </div>
                <h3 className="font-story text-2xl font-bold text-bark">
                  {t('home.pricing.plans.free.title')}
                </h3>
                <p className="mt-1 text-sm font-semibold text-barksoft">
                  {t('home.pricing.plans.free.description')}
                </p>

                <div className="my-6 border-b border-[#E3D7C3] pb-6">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-story text-4xl font-bold text-bark">
                      {t('home.pricing.plans.free.price_monthly')}
                    </span>
                    <span className="text-sm font-bold text-barksoft">{t('home.pricing.per_month')}</span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-olivedeep">{t('home.pricing.plans.free.note')}</p>
                </div>

                <ul className="space-y-3 text-sm font-bold text-bark">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olivedeep" aria-hidden="true">✔</span>
                    <span>{t('home.pricing.plans.free.feature_1')}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olivedeep" aria-hidden="true">✔</span>
                    <span>{t('home.pricing.plans.free.feature_2')}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olivedeep" aria-hidden="true">✔</span>
                    <span>{t('home.pricing.plans.free.feature_3')}</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setInfoModalType('sample')}
                  className="storybook-btn w-full rounded-2xl bg-limestone px-5 py-3.5 text-sm font-extrabold text-bark hover:bg-sanddark"
                >
                  {t('home.pricing.plans.free.cta')}
                </button>
              </div>
            </div>

            {/* Family Plan */}
            <div className="storybook-card relative flex flex-col justify-between rounded-3xl bg-amberglow/55 p-7 lg:-translate-y-2">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#C98A2E] bg-amberlamp px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-bark shadow-[0_3px_0_#B87B22]">
                ⭐ {t('home.pricing.plans.family.popular_badge')}
              </div>

              <div>
                <div className="mb-3 mt-1 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-bark/10 bg-parchment px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-bark">
                    {t('home.pricing.plans.family.badge')}
                  </span>
                </div>
                <h3 className="font-story text-2xl font-bold text-bark">
                  {t('home.pricing.plans.family.title')}
                </h3>
                <p className="mt-1 text-sm font-semibold text-barksoft">
                  {t('home.pricing.plans.family.description')}
                </p>

                <div className="my-6 border-b border-[#E3D7C3]/20 pb-6">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-story text-4xl font-bold text-bark">
                      {billingCycle === 'annual'
                        ? t('home.pricing.plans.family.price_annual')
                        : t('home.pricing.plans.family.price_monthly')}
                    </span>
                    <span className="text-sm font-bold text-barksoft">
                      {billingCycle === 'annual' ? t('home.pricing.per_year') : t('home.pricing.per_month')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-extrabold text-olivedeep">
                    {billingCycle === 'annual'
                      ? t('home.pricing.plans.family.note_annual')
                      : t('home.pricing.plans.family.note_monthly')}
                  </p>
                </div>

                <ul className="space-y-3 text-sm font-bold text-bark">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olivedeep" aria-hidden="true">✔</span>
                    <span>{t('home.pricing.plans.family.feature_1')}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olivedeep" aria-hidden="true">✔</span>
                    <span>{t('home.pricing.plans.family.feature_2')}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olivedeep" aria-hidden="true">✔</span>
                    <span>{t('home.pricing.plans.family.feature_3')}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olivedeep" aria-hidden="true">✔</span>
                    <span>{t('home.pricing.plans.family.feature_4')}</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => triggerPlanCheckout('family')}
                  className="storybook-btn w-full rounded-2xl bg-amberlamp px-5 py-4 text-base font-extrabold text-bark hover:bg-amberdeep"
                >
                  {t('home.pricing.plans.family.cta')}
                </button>
              </div>
            </div>

            {/* Ministry Plan */}
            <div className="storybook-card flex flex-col justify-between rounded-3xl bg-parchment p-7">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-bark/10 bg-dusk px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-parchment">
                    {t('home.pricing.plans.ministry.badge')}
                  </span>
                </div>
                <h3 className="font-story text-2xl font-bold text-bark">
                  {t('home.pricing.plans.ministry.title')}
                </h3>
                <p className="mt-1 text-sm font-semibold text-barksoft">
                  {t('home.pricing.plans.ministry.description')}
                </p>

                <div className="my-6 border-b border-[#E3D7C3] pb-6">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-story text-4xl font-bold text-bark">
                      {billingCycle === 'annual'
                        ? t('home.pricing.plans.ministry.price_annual')
                        : t('home.pricing.plans.ministry.price_monthly')}
                    </span>
                    <span className="text-sm font-bold text-barksoft">
                      {billingCycle === 'annual' ? t('home.pricing.per_year') : t('home.pricing.per_month')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-extrabold text-olivedeep">
                    {billingCycle === 'annual'
                      ? t('home.pricing.plans.ministry.note_annual')
                      : t('home.pricing.plans.ministry.note_monthly')}
                  </p>
                </div>

                <ul className="space-y-3 text-sm font-bold text-bark">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olivedeep" aria-hidden="true">✔</span>
                    <span>{t('home.pricing.plans.ministry.feature_1')}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olivedeep" aria-hidden="true">✔</span>
                    <span>{t('home.pricing.plans.ministry.feature_2')}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olivedeep" aria-hidden="true">✔</span>
                    <span>{t('home.pricing.plans.ministry.feature_3')}</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 text-olivedeep" aria-hidden="true">✔</span>
                    <span>{t('home.pricing.plans.ministry.feature_4')}</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => triggerPlanCheckout('ministry')}
                  className="storybook-btn w-full rounded-2xl bg-dusk px-5 py-3.5 text-sm font-extrabold text-parchment hover:bg-duskdeep"
                >
                  {t('home.pricing.plans.ministry.cta')}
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
            t('home.pricing.printable_gate_title', { title: ep.title }),
            t('home.pricing.printable_gate_desc'),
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
