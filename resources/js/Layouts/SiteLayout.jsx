import LampLogo from '@/Components/LampLogo';
import StorybookButton from '@/Components/StorybookButton';
import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';

const navLinkClass =
  'rounded-full px-3 py-2 font-display font-semibold text-ink transition hover:bg-linen focus:outline-none focus-visible:ring-2 focus-visible:ring-sky focus-visible:ring-offset-2 focus-visible:ring-offset-cream';

export default function SiteLayout({ children }) {
  const { youtubeChannelUrl = '', siteDomain = 'thelightoftheworldgospel.com' } = usePage().props;
  const domain =
    typeof siteDomain === 'string' && siteDomain.trim() !== '' ? siteDomain.trim() : 'thelightoftheworldgospel.com';
  const youtubeUrl = typeof youtubeChannelUrl === 'string' ? youtubeChannelUrl.trim() : '';
  const showYouTube = youtubeUrl !== '';

  const [mobileOpen, setMobileOpen] = useState(false);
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

  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink selection:bg-gold selection:text-ink">
      <header className="sticky top-0 z-40 border-b-[3px] border-ink bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href={route('home')} className="flex items-center gap-3" onClick={closeMobile}>
            <LampLogo className="h-14 w-14 shrink-0" />
            <div>
              <p className="font-display text-lg font-bold leading-none text-ink sm:text-xl">The Light of the World</p>
              <p className="mt-0.5 font-display text-xs font-extrabold uppercase tracking-wide text-ink/80">
                The Gospel Animated
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-2 lg:flex" aria-label="Main">
            <Link href={route('home')} className={navLinkClass}>
              Home
            </Link>
            <Link href={route('episodes.index')} className={navLinkClass}>
              Episodes
            </Link>
            <Link href={route('printables.index')} className={navLinkClass}>
              Printables
            </Link>
            <Link href={route('contact.create')} className={navLinkClass}>
              Contact
            </Link>
            {showYouTube ? (
              <a href={youtubeUrl} className={navLinkClass} rel="noopener noreferrer" target="_blank">
                YouTube
              </a>
            ) : null}
          </nav>

          <button
            type="button"
            className="storybook-btn bg-white px-3 py-2 text-ink lg:hidden"
            aria-controls={panelId}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>

        {mobileOpen ? (
          <nav
            id={panelId}
            className="border-t-2 border-ink bg-linen px-4 py-4 lg:hidden"
            aria-label="Mobile"
          >
            <ul className="flex flex-col gap-2">
              <li>
                <Link href={route('home')} className={`${navLinkClass} block`} onClick={closeMobile}>
                  Home
                </Link>
              </li>
              <li>
                <Link href={route('episodes.index')} className={`${navLinkClass} block`} onClick={closeMobile}>
                  Episodes
                </Link>
              </li>
              <li>
                <Link href={route('printables.index')} className={`${navLinkClass} block`} onClick={closeMobile}>
                  Printables
                </Link>
              </li>
              <li>
                <Link href={route('contact.create')} className={`${navLinkClass} block`} onClick={closeMobile}>
                  Contact
                </Link>
              </li>
              {showYouTube ? (
                <li>
                  <a
                    href={youtubeUrl}
                    className={`${navLinkClass} block`}
                    rel="noopener noreferrer"
                    target="_blank"
                    onClick={closeMobile}
                  >
                    YouTube
                  </a>
                </li>
              ) : null}
            </ul>
          </nav>
        ) : null}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>

      <footer className="mt-auto border-t-[3px] border-ink bg-starry px-4 py-10 text-cream sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-3">
            <LampLogo className="h-10 w-10 shrink-0" />
            <div>
              <p className="font-display text-lg font-bold text-white">{domain}</p>
              <p className="mt-1 text-sm font-semibold text-goldLight">
                The Light of the World, The Gospel Animated. Calm Bible stories for families and teachers.
              </p>
            </div>
          </div>

          <nav className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center" aria-label="Footer">
            <Link
              href={route('privacy')}
              className="font-display font-semibold text-goldLight underline-offset-4 hover:text-gold hover:underline"
            >
              Privacy
            </Link>
            <Link
              href={route('terms')}
              className="font-display font-semibold text-goldLight underline-offset-4 hover:text-gold hover:underline"
            >
              Terms
            </Link>
            <Link
              href={route('contact.create')}
              className="font-display font-semibold text-goldLight underline-offset-4 hover:text-gold hover:underline"
            >
              Contact
            </Link>
            {showYouTube ? (
              <StorybookButton href={youtubeUrl} external variant="coral" className="text-sm">
                YouTube Channel
              </StorybookButton>
            ) : null}
          </nav>
        </div>

        <div className="mx-auto mt-8 max-w-7xl space-y-3 text-center text-sm text-goldLight/90 sm:text-left">
          <p>
            &copy; {new Date().getFullYear()} The Light of the World, The Gospel Animated. For families and teachers in
            the US and Canada.
          </p>
          <p className="text-xs font-semibold leading-relaxed text-goldLight/80">
            Scripture on our episode and story pages uses the NIrV. Copyright Biblica, Inc. Used by permission.
          </p>
        </div>
      </footer>
    </div>
  );
}