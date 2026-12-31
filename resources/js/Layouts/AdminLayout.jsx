import LampLogo from '@/Components/LampLogo';
import { Link, usePage } from '@inertiajs/react';
import {
  BookOpen,
  ExternalLink,
  FileText,
  Headphones,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  PlaySquare,
  UserCircle2,
  Users,
  X,
  Youtube,
} from 'lucide-react';
import { useState } from 'react';

const primaryNav = [
  { routeName: 'admin.dashboard', match: 'admin.dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { routeName: 'admin.youtube.index', match: 'admin.youtube.*', label: 'YouTube Channel', icon: Youtube },
  { routeName: 'admin.episodes.index', match: 'admin.episodes.*', label: 'Episodes & Shorts', icon: PlaySquare },
  { routeName: 'admin.stories.index', match: 'admin.stories.*', label: 'Written Stories', icon: BookOpen },
  { routeName: 'admin.series.index', match: 'admin.series.*', label: 'Bible Series', icon: Library },
  { routeName: 'admin.printables.index', match: 'admin.printables.*', label: 'Printable Packs', icon: FileText },
  { routeName: 'admin.audio-tracks.index', match: 'admin.audio-tracks.*', label: 'Bedtime Audio', icon: Headphones },
];

export default function AdminLayout({ children, title }) {
  const { auth, flash } = usePage().props;
  const user = auth?.user;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (pattern) => {
    try {
      return route().current(pattern);
    } catch {
      return false;
    }
  };

  const renderSidebarLinks = (onNavigate) => (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <Link
          href={route('admin.dashboard')}
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-2xl border-2 border-bark bg-parchment p-3 shadow-[0_3px_0_#2B1D14]"
        >
          <LampLogo className="h-10 w-10" decorative />
          <div className="min-w-0">
            <p className="truncate font-story text-base font-bold leading-tight text-bark">
              Admin Studio
            </p>
            <p className="truncate text-[11px] font-extrabold uppercase tracking-wider text-olive">
              Light of the World
            </p>
          </div>
        </Link>

        {/* Content Navigation */}
        <div className="space-y-1.5">
          <p className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-barksoft">
            Content &amp; Publishing
          </p>
          <nav className="space-y-1" aria-label="Admin navigation">
            {primaryNav.map(({ routeName, match, label, icon: Icon }) => {
              const active = isActive(match);
              return (
                <Link
                  key={routeName}
                  href={route(routeName)}
                  onClick={onNavigate}
                  className={`flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-sm font-extrabold transition ${
                    active
                      ? 'border-bark bg-dusk text-parchment shadow-[0_3px_0_#2B1D14]'
                      : 'border-transparent text-bark hover:border-bark/20 hover:bg-parchment'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Workspace Links */}
        <div className="space-y-1.5 border-t-2 border-sanddark pt-5">
          <p className="px-3 text-[10px] font-extrabold uppercase tracking-widest text-barksoft">
            Workspace &amp; Site
          </p>
          <div className="space-y-1">
            <Link
              href={route('admin.users.index')}
              onClick={onNavigate}
              className={`flex items-center gap-2.5 rounded-xl border-2 px-3.5 py-2 text-sm font-extrabold transition ${
                isActive('admin.users.*')
                  ? 'border-bark bg-dusk text-parchment shadow-[0_3px_0_#2B1D14]'
                  : 'border-transparent text-bark hover:border-bark/20 hover:bg-parchment'
              }`}
            >
              <Users
                className={`h-4 w-4 shrink-0 ${isActive('admin.users.*') ? 'text-amberglow' : 'text-dusk'}`}
                aria-hidden="true"
              />
              <span>Family Accounts</span>
            </Link>
            <Link
              href={route('account.show')}
              onClick={onNavigate}
              className="flex items-center gap-2.5 rounded-xl border-2 border-transparent px-3.5 py-2 text-sm font-bold text-bark hover:bg-parchment"
            >
              <UserCircle2 className="h-4 w-4 shrink-0 text-dusk" aria-hidden="true" />
              <span>Account &amp; Profile</span>
            </Link>
            <a
              href={route('home')}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-xl border-2 border-transparent px-3.5 py-2 text-sm font-bold text-bark hover:bg-parchment"
            >
              <span>Public Sanctuary</span>
              <ExternalLink className="h-3.5 w-3.5 text-dusk" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Sidebar Bottom Identity */}
      <div className="mt-8 rounded-2xl border-2 border-bark bg-parchment p-3">
        <p className="truncate text-xs font-extrabold text-bark">{user?.name || 'Admin Owner'}</p>
        <p className="truncate text-[11px] font-semibold text-barksoft">{user?.email}</p>
        <Link
          href={route('admin.logout')}
          method="post"
          as="button"
          className="storybook-btn mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-limestone px-3 py-2 text-xs font-extrabold text-bark hover:bg-amberglow"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Log out</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="paper-texture flex min-h-screen bg-parchment text-bark">
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r-2 border-bark bg-limestone lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto calm-scroll">
          {renderSidebarLinks(() => {})}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-bark/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] overflow-y-auto border-r-2 border-bark bg-limestone shadow-2xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close admin menu"
              className="absolute right-3 top-3 rounded-xl border-2 border-bark bg-parchment p-1.5 text-bark"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            {renderSidebarLinks(() => setSidebarOpen(false))}
          </aside>
        </div>
      ) : null}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 border-b-2 border-bark bg-parchment/95 backdrop-blur-md">
          <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin menu"
                className="storybook-btn rounded-xl bg-limestone p-2 text-bark lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-widest text-dusk">
                  The Light of the World • Admin
                </p>
                <p className="truncate font-story text-xl font-bold leading-tight text-bark">
                  {title || 'Studio Dashboard'}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <span className="hidden rounded-full border-2 border-bark bg-olivelight px-3 py-1 text-xs font-extrabold text-bark sm:inline-flex">
                COPPA / PIPEDA Safe
              </span>
              <Link
                href={route('admin.logout')}
                method="post"
                as="button"
                className="storybook-btn inline-flex items-center gap-1.5 rounded-xl bg-limestone px-3.5 py-2 text-xs font-extrabold text-bark hover:bg-amberglow"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Log out</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Page Workspace */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
          {flash?.status ? (
            <div
              className="storybook-card mb-6 flex items-center gap-3 rounded-2xl border-bark bg-olivelight px-5 py-3.5 text-sm font-extrabold text-bark"
              role="status"
            >
              <span aria-hidden="true">✅</span>
              <span>{flash.status}</span>
            </div>
          ) : null}

          {children}
        </main>
      </div>
    </div>
  );
}
