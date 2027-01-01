import InfoPolicyModal from '@/Components/InfoPolicyModal';
import LampLogo from '@/Components/LampLogo';
import LanguageSwitcher from '@/Components/LanguageSwitcher';
import ParentalGateModal from '@/Components/ParentalGateModal';
import { useI18n } from '@/hooks/useI18n';
import { Link, usePage } from '@inertiajs/react';
import { Lock, Menu, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';

export default function SiteLayout({ children, fullBleed = false }) {
  const {
    auth,
    youtubeChannelUrl = '',
    siteDomain = 'thelightoftheworldgospel.com',
  } = usePage().props;
  const { locale, t } = useI18n();

  const user = auth?.user ?? null;
  const domain =
    typeof siteDomain === 'string' && siteDomain.trim() !== ''
      ? siteDomain.trim()
      : t('common.brand.domain');
  const youtubeUrl =
    typeof youtubeChannelUrl === 'string' && youtubeChannelUrl.trim() !== ''
      ? youtubeChannelUrl.trim()
      : 'https://www.youtube.com/@TheLightOfTheWorldGospel';

  const [mobileOpen, setMobileOpen] = useState(false);
  const [gateConfig, setGateConfig] = useState(null);
  const [policyType, setPolicyType] = useState(null);
  const panelId = useId();

  useEffect(() => {
    if (!mobileOpen) {
      return undefined;
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const closeMobile = () => setMobileOpen(false);

  const openGate = (config) => {
    closeMobile();
    setGateConfig({
      destinationTitle: config.title,
      description: config.description,
      externalUrl: config.externalUrl ?? null,
      externalLabel: config.externalLabel ?? t('common.site.continue_external'),
      preferredPlan: config.preferredPlan ?? '',
    });
  };

  return (
    <div className="paper-texture flex min-h-screen flex-col bg-parchment text-bark selection:bg-amberglow selection:text-bark">
      {/* Top Safety & Trust Banner */}
      <div className="border-b border-duskdeep/30 bg-dusk px-4 py-2 text-xs text-parchment sm:text-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-bark/10/10 bg-olivelight px-2.5 py-0.5 text-xs font-extrabold text-bark">
              <span className="inline-block h-2 w-2 rounded-full bg-olive" aria-hidden="true" />
              {t('common.site.safe_mode_on')}
            </span>
            <span className="hidden text-dusklight sm:inline">
              {t('common.site.safe_mode_details')}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold text-amberglow">
            <span>{t('common.site.banner_families')}</span>
          </div>
        </div>
      </div>

      {/* Header & Dual-Mode Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#E3D7C3] bg-parchment/92 shadow-[0_2px_12px_rgba(43,29,20,0.04)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-2.5 py-2.5 sm:gap-3 sm:px-6 sm:py-3.5 lg:px-8 xl:gap-4">
          <Link href={route('home')} className="group flex min-w-0 items-center gap-1.5 focus:outline-none sm:gap-3 lg:shrink-0" onClick={closeMobile}>
            <LampLogo className="h-8 w-8 shrink-0 sm:h-12 sm:w-12" decorative />
            <div className="min-w-0">
              <span className="block truncate font-story text-[13.5px] font-bold leading-tight text-bark min-[380px]:text-[15px] sm:text-lg lg:overflow-visible lg:whitespace-nowrap xl:text-xl">
                {t('common.brand.name')}
              </span>
              <span className="block truncate text-[9px] font-extrabold uppercase tracking-wide text-olivedeep min-[380px]:text-[10px] sm:text-[11px] lg:overflow-visible lg:whitespace-nowrap">
                {t('common.brand.tagline')}
              </span>
            </div>
          </Link>

          <nav
            aria-label={t('common.site.main_nav_aria')}
            className="hidden min-w-0 flex-1 items-center justify-center gap-3 text-[13px] font-bold leading-tight text-bark lg:flex xl:gap-5 xl:text-sm"
          >
            <Link href={route('episodes.index')} className="whitespace-nowrap py-1 transition-colors hover:text-amberdeep">
              {t('common.nav.short.episodes')}
            </Link>
            <Link href={route('play.index')} className="whitespace-nowrap py-1 transition-colors hover:text-amberdeep">
              {t('common.nav.short.play_learn')}
            </Link>
            <Link href={`${route('home')}#interactive-quiz`} className="whitespace-nowrap py-1 transition-colors hover:text-amberdeep">
              {t('common.nav.short.quiz')}
            </Link>
            <Link href={route('printables.index')} className="whitespace-nowrap py-1 transition-colors hover:text-amberdeep">
              {t('common.nav.short.printables')}
            </Link>
            <Link href={route('bedtime-audio.show')} className="whitespace-nowrap py-1 transition-colors hover:text-amberdeep">
              {t('common.nav.short.audio')}
            </Link>
            <Link href={route('join.show')} className="whitespace-nowrap py-1 transition-colors hover:text-amberdeep">
              {t('common.nav.short.parents')}
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2 xl:gap-3">
            <LanguageSwitcher variant="header" className="hidden lg:inline-flex" />
            {user ? (
              <>
                {user.isAdmin ? (
                  <Link
                    href={route('admin.dashboard')}
                    className="storybook-btn hidden whitespace-nowrap rounded-xl bg-dusk px-3.5 py-2 text-xs font-extrabold text-parchment hover:bg-duskdeep sm:inline-flex"
                  >
                    {t('common.site.admin_studio')}
                  </Link>
                ) : null}
                <Link
                  href={route('account.show')}
                  className="storybook-btn inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-amberlamp px-3 py-2 text-xs font-extrabold text-bark hover:bg-amberdeep sm:px-4 sm:py-2.5 sm:text-sm"
                >
                  <span>{t('common.nav.family_account')}</span>
                </Link>
              </>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openGate({
                    title: t('common.site.parent_gate_title'),
                    description: t('common.site.parent_gate_description'),
                  })
                }
                className="storybook-btn inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-amberlamp px-2.5 py-2 text-xs font-extrabold text-bark hover:bg-amberdeep sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
              >
                <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t('common.nav.login')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-controls={panelId}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? t('common.site.close_menu') : t('common.site.open_menu')}
              className="storybook-btn inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl bg-limestone p-2 text-bark lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileOpen ? (
          <nav
            id={panelId}
            aria-label={t('common.site.mobile_nav_aria')}
            className="space-y-2 border-t border-[#E3D7C3] bg-limestone/95 px-4 py-4 shadow-sm lg:hidden"
          >
            <Link
              href={route('episodes.index')}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              🎬 {t('common.site.mobile_episodes')}
            </Link>
            <Link
              href={route('play.index')}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              🐑 {t('common.site.mobile_play_learn')}
            </Link>
            <Link
              href={`${route('home')}#interactive-quiz`}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              🧩 {t('common.site.mobile_quiz')}
            </Link>
            <Link
              href={route('printables.index')}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              🖍️ {t('common.site.mobile_printables')}
            </Link>
            <Link
              href={route('bedtime-audio.show')}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              🌙 {t('common.site.mobile_bedtime')}
            </Link>
            <Link
              href={route('join.show')}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              🌿 {t('common.site.mobile_pricing')}
            </Link>
            <Link
              href={route('contact.create')}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              ✉️ {t('common.site.mobile_contact')}
            </Link>
            {user?.isAdmin ? (
              <Link
                href={route('admin.dashboard')}
                onClick={closeMobile}
                className="block rounded-xl border border-[#2A455C] bg-dusk px-3 py-2 font-extrabold text-parchment"
              >
                ⚙️ {t('common.site.mobile_admin')}
              </Link>
            ) : null}
            <LanguageSwitcher variant="drawer" />
          </nav>
        ) : null}
      </header>

      {/* Main Content */}
      {fullBleed ? (
        <main className="flex-1">{children}</main>
      ) : (
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          {children}
        </main>
      )}

      {/* Footer (Conditional Scripture Attribution + COPPA & PIPEDA Statement) */}
      <footer className="mt-auto border-t border-[#E3D7C3]/20 bg-bark pb-12 pt-14 text-parchment">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 border-b border-parchment/20 pb-10 md:grid-cols-12">
            {/* Brand Column */}
            <div className="space-y-4 md:col-span-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-parchment/40 bg-amberglow">
                  <span className="text-xl" aria-hidden="true">🪔</span>
                </div>
                <div>
                  <p className="font-story text-xl font-bold text-parchment">{t('common.brand.name')}</p>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-amberlamp">
                    {t('common.brand.tagline')}
                  </p>
                </div>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-limestone/85">
                {t('common.site.footer_description')}
              </p>
              <p className="text-xs font-bold text-amberglow">
                {t('common.site.footer_serving', { domain })}
              </p>
              <div className="pt-1">
                <LanguageSwitcher variant="footer" />
              </div>
            </div>

            {/* Navigation Links */}
            <div className="space-y-2.5 md:col-span-3">
              <h4 className="font-story text-base font-bold text-amberglow">
                {t('common.site.footer_explore_heading')}
              </h4>
              <ul className="space-y-2 text-sm font-semibold text-limestone">
                <li>
                  <Link href={route('episodes.index')} className="transition hover:text-amberlamp">
                    {t('common.site.footer_episodes')}
                  </Link>
                </li>
                <li>
                  <Link href={route('play.index')} className="transition hover:text-amberlamp">
                    {t('common.glossary.play_and_learn')}
                  </Link>
                </li>
                <li>
                  <Link href={`${route('home')}#interactive-quiz`} className="transition hover:text-amberlamp">
                    {t('common.site.footer_quiz')}
                  </Link>
                </li>
                <li>
                  <Link href={route('printables.index')} className="transition hover:text-amberlamp">
                    {t('common.site.footer_printables')}
                  </Link>
                </li>
                <li>
                  <Link href={route('bedtime-audio.show')} className="transition hover:text-amberlamp">
                    {t('common.site.footer_bedtime')}
                  </Link>
                </li>
                <li>
                  <Link href={route('join.show')} className="transition hover:text-amberlamp">
                    {t('common.site.footer_plans')}
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      openGate({
                        title: t('common.site.footer_youtube_gate_title'),
                        description: t('common.site.footer_youtube_gate_desc'),
                        externalUrl: youtubeUrl,
                        externalLabel: t('common.site.footer_youtube_gate_btn'),
                      })
                    }
                    className="text-left transition hover:text-amberlamp"
                  >
                    {t('common.site.footer_youtube')}
                  </button>
                </li>
              </ul>
            </div>

            {/* Policies & Support */}
            <div className="space-y-2.5 md:col-span-4">
              <h4 className="font-story text-base font-bold text-amberglow">
                {t('common.site.footer_trust_heading')}
              </h4>
              <ul className="space-y-2 text-sm font-semibold text-limestone">
                <li>
                  <Link href={route('privacy')} className="transition hover:text-amberlamp">
                    {t('common.site.footer_privacy')}
                  </Link>
                </li>
                <li>
                  <Link href={route('terms')} className="transition hover:text-amberlamp">
                    {t('common.site.footer_terms')}
                  </Link>
                </li>
                <li>
                  <Link href={route('contact.create')} className="transition hover:text-amberlamp">
                    {t('common.site.footer_contact')}
                  </Link>
                </li>
              </ul>
              <div className="mt-4 rounded-2xl border border-parchment/20 bg-parchment/10 p-3.5 text-xs leading-relaxed text-limestone">
                <strong className="mb-1 block text-amberglow">
                  {t('common.site.footer_coppa_heading')}
                </strong>
                {t('common.site.footer_coppa_body')}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-8 text-xs leading-relaxed text-limestone/75">
            <p data-scripture-attribution={locale === 'en' ? 'nirv' : 'paraphrase'}>
              <strong>{t('common.site.footer_scripture_label')}</strong>{' '}
              {t('common.site.footer_scripture_body')}
            </p>
            <div className="flex flex-col justify-between gap-2 pt-2 text-limestone/65 sm:flex-row sm:items-center">
              <p>{t('common.site.footer_copyright', { year: new Date().getFullYear(), domain })}</p>
              <p>{t('common.site.footer_craft')}</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Shared Parental Gate & Policy Modals */}
      <ParentalGateModal
        isOpen={Boolean(gateConfig)}
        destinationTitle={gateConfig?.destinationTitle}
        description={gateConfig?.description}
        externalUrl={gateConfig?.externalUrl}
        externalLabel={gateConfig?.externalLabel}
        preferredPlan={gateConfig?.preferredPlan}
        onClose={() => setGateConfig(null)}
      />

      <InfoPolicyModal
        type={policyType}
        onClose={() => setPolicyType(null)}
        onOpenGate={(title, description) => openGate({ title, description })}
      />
    </div>
  );
}
