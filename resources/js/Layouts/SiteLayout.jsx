import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

const navLinkClass =
  'rounded-2xl px-3 py-2 text-navy/80 transition hover:bg-sky/60 hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-gold';

export default function SiteLayout({ children }) {
  return (
    <div className="min-h-screen bg-cream text-navy">
      <header className="border-b border-navy/10 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <Link href={route('home')} className="flex items-center gap-3">
            <ApplicationLogo className="h-10 w-auto fill-gold" />
            <div>
              <p className="font-display text-lg font-semibold leading-tight sm:text-xl">
                The Light of the World
              </p>
              <p className="text-sm text-navy/70">The Gospel Animated</p>
            </div>
          </Link>
          <nav className="flex flex-wrap items-center gap-1 text-sm sm:text-base" aria-label="Main">
            <Link href={route('home')} className={navLinkClass}>
              Home
            </Link>
            <Link href={route('contact.create')} className={navLinkClass}>
              Contact
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:py-14">{children}</main>

      <footer className="border-t border-navy/10 bg-olive/40">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-sm text-navy/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} The Light of the World, The Gospel Animated. For families
            and teachers in the US and Canada.
          </p>
          <nav className="flex flex-wrap gap-3" aria-label="Footer">
            <Link href={route('privacy')} className="underline-offset-4 hover:text-navy hover:underline">
              Privacy
            </Link>
            <Link href={route('terms')} className="underline-offset-4 hover:text-navy hover:underline">
              Terms
            </Link>
            <Link href={route('contact.create')} className="underline-offset-4 hover:text-navy hover:underline">
              Contact
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}