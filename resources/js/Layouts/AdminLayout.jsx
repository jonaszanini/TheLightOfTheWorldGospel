import LampLogo from '@/Components/LampLogo';
import StorybookButton from '@/Components/StorybookButton';
import { Link, usePage } from '@inertiajs/react';

const navItems = [
  { href: 'admin.dashboard', label: 'Dashboard' },
  { href: 'admin.episodes.index', label: 'Episodes' },
  { href: 'admin.stories.index', label: 'Stories' },
  { href: 'admin.series.index', label: 'Series' },
  { href: 'admin.printables.index', label: 'Printables' },
  { href: 'admin.audio-tracks.index', label: 'Audio' },
];

export default function AdminLayout({ children, title }) {
  const { flash } = usePage().props;

  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b-[3px] border-ink bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link href={route('admin.dashboard')} className="flex items-center gap-3">
            <LampLogo className="h-10 w-10" />
            <div>
              <p className="font-display text-lg font-bold text-ink">Admin</p>
              {title ? <p className="text-sm font-semibold text-ink/70">{title}</p> : null}
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={route(item.href)}
                className="rounded-full border-2 border-ink px-3 py-1 font-display text-sm font-semibold text-ink hover:bg-sky/40"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={route('admin.logout')}
              method="post"
              as="button"
              className="storybook-btn bg-cream px-4 py-2 text-sm text-ink"
            >
              Log out
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {flash?.status ? (
          <div className="storybook-card mb-6 border-sky bg-sky/20 p-4 text-sm font-semibold text-ink" role="status">
            {flash.status}
          </div>
        ) : null}
        {children}
      </main>
    </div>
  );
}