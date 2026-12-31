import InfoPolicyModal from '@/Components/InfoPolicyModal';
import LampLogo from '@/Components/LampLogo';
import ParentalGateModal from '@/Components/ParentalGateModal';
import { Link, usePage } from '@inertiajs/react';
import { Lock, Menu, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';

export default function SiteLayout({ children, fullBleed = false }) {
  const {
    auth,
    youtubeChannelUrl = '',
    siteDomain = 'thelightoftheworldgospel.com',
  } = usePage().props;

  const user = auth?.user ?? null;
  const domain =
    typeof siteDomain === 'string' && siteDomain.trim() !== ''
      ? siteDomain.trim()
      : 'thelightoftheworldgospel.com';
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
      externalLabel: config.externalLabel ?? 'Continue ↗',
      preferredPlan: config.preferredPlan ?? '',
    });
  };

  return (
    <div className="paper-texture flex min-h-screen flex-col bg-parchment text-bark selection:bg-amberglow selection:text-bark">
      {/* Top Safety & Trust Banner */}
      <div className="border-b-2 border-bark bg-dusk px-4 py-2 text-xs text-parchment sm:text-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-bark bg-olivelight px-2.5 py-0.5 text-xs font-extrabold text-bark">
              <span className="inline-block h-2 w-2 rounded-full bg-olive" aria-hidden="true" />
              Kids Safe Mode: ON
            </span>
            <span className="hidden text-dusklight sm:inline">
              Zero Ads • Low-Stimulation Pacing • COPPA &amp; PIPEDA Compliant
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold text-amberglow">
            <span>🇨🇦 🇺🇸 Built for Families, Homeschoolers &amp; Ministries</span>
          </div>
        </div>
      </div>

      {/* Header & Dual-Mode Navigation */}
      <header className="sticky top-0 z-40 border-b-2 border-bark bg-parchment/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href={route('home')} className="group flex items-center gap-3 focus:outline-none" onClick={closeMobile}>
            <LampLogo className="h-12 w-12" decorative />
            <div>
              <span className="block font-story text-lg font-bold leading-tight text-bark sm:text-xl">
                The Light of the World
              </span>
              <span className="block text-xs font-extrabold uppercase tracking-wide text-olive">
                The Gospel Animated
              </span>
            </div>
          </Link>

          <nav aria-label="Main Navigation" className="hidden items-center gap-3.5 text-xs font-bold text-bark lg:flex xl:gap-5 xl:text-sm">
            <Link href={route('episodes.index')} className="whitespace-nowrap py-1 transition-colors hover:text-amberdeep">
              Episodes
            </Link>
            <Link href={route('play.index')} className="whitespace-nowrap py-1 transition-colors hover:text-amberdeep">
              Play &amp; Learn
            </Link>
            <Link href={`${route('home')}#interactive-quiz`} className="whitespace-nowrap py-1 transition-colors hover:text-amberdeep">
              Interactive Quiz
            </Link>
            <Link href={route('printables.index')} className="whitespace-nowrap py-1 transition-colors hover:text-amberdeep">
              Printables &amp; Books
            </Link>
            <Link href={route('bedtime-audio.show')} className="whitespace-nowrap py-1 transition-colors hover:text-amberdeep">
              Bedtime Audio
            </Link>
            <Link href={route('join.show')} className="whitespace-nowrap py-1 transition-colors hover:text-amberdeep">
              For Parents &amp; Pricing
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            {user ? (
              <>
                {user.isAdmin ? (
                  <Link
                    href={route('admin.dashboard')}
                    className="storybook-btn hidden whitespace-nowrap rounded-xl bg-dusk px-3.5 py-2 text-xs font-extrabold text-parchment hover:bg-duskdeep sm:inline-flex"
                  >
                    Admin Studio
                  </Link>
                ) : null}
                <Link
                  href={route('account.show')}
                  className="storybook-btn inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-amberlamp px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-amberdeep sm:text-sm"
                >
                  <span>Family Account</span>
                </Link>
              </>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openGate({
                    title: 'Parent Login & Family Dashboard',
                    description:
                      'Sign in to manage your family profile, download weekly calm packs, or explore membership plans in CAD$.',
                  })
                }
                className="storybook-btn inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-amberlamp px-3.5 py-2.5 text-xs font-extrabold text-bark hover:bg-amberdeep sm:px-4 sm:text-sm"
              >
                <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Parent Login / Subscribe</span>
                <span className="sm:hidden">Parents</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-controls={panelId}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close menu' : 'Toggle Menu'}
              className="storybook-btn rounded-xl bg-limestone p-2.5 text-bark lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileOpen ? (
          <nav
            id={panelId}
            aria-label="Mobile Navigation"
            className="space-y-2 border-t-2 border-bark bg-limestone px-4 py-4 lg:hidden"
          >
            <Link
              href={route('episodes.index')}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              🎬 Calm Episodes
            </Link>
            <Link
              href={route('play.index')}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              🐑 Play &amp; Learn
            </Link>
            <Link
              href={`${route('home')}#interactive-quiz`}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              🧩 Interactive Bible Quiz
            </Link>
            <Link
              href={route('printables.index')}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              🖍️ Printables &amp; Storybooks
            </Link>
            <Link
              href={route('bedtime-audio.show')}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              🌙 Bedtime Audio Meditations
            </Link>
            <Link
              href={route('join.show')}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              🌿 For Parents &amp; Pricing (CAD$)
            </Link>
            <Link
              href={route('contact.create')}
              onClick={closeMobile}
              className="block rounded-xl px-3 py-2 font-extrabold text-bark hover:bg-parchment"
            >
              ✉️ Contact Parent Support
            </Link>
            {user?.isAdmin ? (
              <Link
                href={route('admin.dashboard')}
                onClick={closeMobile}
                className="block rounded-xl border-2 border-bark bg-dusk px-3 py-2 font-extrabold text-parchment"
              >
                ⚙️ Admin Studio
              </Link>
            ) : null}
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

      {/* Footer (NIrV Biblica Copyright + COPPA & PIPEDA Statement) */}
      <footer className="mt-auto border-t-2 border-bark bg-bark pb-12 pt-14 text-parchment">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 border-b border-parchment/20 pb-10 md:grid-cols-12">
            {/* Brand Column */}
            <div className="space-y-4 md:col-span-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-parchment bg-amberglow">
                  <span className="text-xl" aria-hidden="true">🪔</span>
                </div>
                <div>
                  <p className="font-story text-xl font-bold text-parchment">The Light of the World</p>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-amberlamp">
                    The Gospel Animated
                  </p>
                </div>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-limestone/85">
                Peaceful, low-stimulation 2D animated Bible stories, interactive quizzes, and printable calm packs created to help children ages 3 to 8 rest in God’s Word alongside the grown-ups who love them.
              </p>
              <p className="text-xs font-bold text-amberglow">
                {domain} • Serving Families in Canada &amp; the United States
              </p>
            </div>

            {/* Navigation Links */}
            <div className="space-y-2.5 md:col-span-3">
              <h4 className="font-story text-base font-bold text-amberglow">Explore Together</h4>
              <ul className="space-y-2 text-sm font-semibold text-limestone">
                <li>
                  <Link href={route('episodes.index')} className="transition hover:text-amberlamp">
                    Calm Episodes Theater
                  </Link>
                </li>
                <li>
                  <Link href={route('play.index')} className="transition hover:text-amberlamp">
                    Play &amp; Learn
                  </Link>
                </li>
                <li>
                  <Link href={`${route('home')}#interactive-quiz`} className="transition hover:text-amberlamp">
                    “Who Am I?” Bible Quiz
                  </Link>
                </li>
                <li>
                  <Link href={route('printables.index')} className="transition hover:text-amberlamp">
                    Printables &amp; Storybooks
                  </Link>
                </li>
                <li>
                  <Link href={route('bedtime-audio.show')} className="transition hover:text-amberlamp">
                    Bedtime &amp; Morning Audio
                  </Link>
                </li>
                <li>
                  <Link href={route('join.show')} className="transition hover:text-amberlamp">
                    Family &amp; Ministry Plans (CAD$)
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      openGate({
                        title: 'Official YouTube Channel (Adult Gate)',
                        description:
                          'You are leaving our Ad-Free Calm Sanctuary to visit our official @TheLightOfTheWorldGospel YouTube channel.',
                        externalUrl: youtubeUrl,
                        externalLabel: 'Open Official YouTube Channel ↗',
                      })
                    }
                    className="text-left transition hover:text-amberlamp"
                  >
                    Official YouTube Channel ↗
                  </button>
                </li>
              </ul>
            </div>

            {/* Policies & Support */}
            <div className="space-y-2.5 md:col-span-4">
              <h4 className="font-story text-base font-bold text-amberglow">Parent Trust &amp; Policies</h4>
              <ul className="space-y-2 text-sm font-semibold text-limestone">
                <li>
                  <Link href={route('privacy')} className="transition hover:text-amberlamp">
                    Privacy Policy (COPPA &amp; PIPEDA)
                  </Link>
                </li>
                <li>
                  <Link href={route('terms')} className="transition hover:text-amberlamp">
                    Terms of Membership &amp; Classroom Use
                  </Link>
                </li>
                <li>
                  <Link href={route('contact.create')} className="transition hover:text-amberlamp">
                    Contact Parent Support
                  </Link>
                </li>
              </ul>
              <div className="mt-4 rounded-2xl border border-parchment/20 bg-parchment/10 p-3.5 text-xs leading-relaxed text-limestone">
                <strong className="mb-1 block text-amberglow">
                  🇨🇦 🇺🇸 Child Privacy Guarantee (COPPA &amp; PIPEDA):
                </strong>
                We never collect, store, or sell personal information from children. All memberships, downloads, and support messages are strictly gated for verified parents, guardians, and educators.
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-8 text-xs leading-relaxed text-limestone/75">
            <p>
              <strong>Scripture Attribution (NIrV):</strong> Scripture references and story adaptations are based on the Holy Bible, New International Reader’s Version® (NIrV®). Copyright © 1995, 1996, 1998, 2014 by Biblica, Inc.™ Used by permission. All rights reserved worldwide.
            </p>
            <div className="flex flex-col justify-between gap-2 pt-2 text-limestone/65 sm:flex-row sm:items-center">
              <p>
                &copy; {new Date().getFullYear()} The Light of the World, The Gospel Animated (thelightoftheworldgospel.com). All rights reserved.
              </p>
              <p>Crafted with peaceful 2D storybook art • Zero Ads • Zero Tracking Pixels</p>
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
