import Dropdown from '@/Components/Dropdown';
import LampLogo from '@/Components/LampLogo';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function AuthenticatedLayout({ header, children }) {
  const user = usePage().props.auth.user;
  const [showingNavigationDropdown, setShowingNavigationDropdown] = useState(false);

  return (
    <div className="paper-texture min-h-screen bg-parchment text-bark">
      <nav className="sticky top-0 z-40 border-b-2 border-bark bg-parchment/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between">
            <div className="flex items-center gap-6">
              <Link href={route('home')} className="flex shrink-0 items-center gap-2.5">
                <LampLogo className="h-10 w-10" decorative />
                <span className="hidden font-story text-base font-bold text-bark sm:inline">
                  The Light of the World
                </span>
              </Link>

              <div className="hidden items-center gap-2 sm:flex">
                <NavLink href={route('account.show')} active={route().current('account.show')}>
                  Account
                </NavLink>
                <NavLink href={route('profile.edit')} active={route().current('profile.edit')}>
                  Profile
                </NavLink>
              </div>
            </div>

            <div className="hidden sm:flex sm:items-center">
              <Dropdown>
                <Dropdown.Trigger>
                  <button
                    type="button"
                    className="storybook-btn inline-flex items-center gap-2 rounded-xl bg-limestone px-4 py-2 text-xs font-extrabold text-bark hover:bg-amberglow"
                  >
                    <span>{user.name}</span>
                    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path
                        fillRule="evenodd"
                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </Dropdown.Trigger>

                <Dropdown.Content>
                  <Dropdown.Link href={route('account.show')}>Account</Dropdown.Link>
                  <Dropdown.Link href={route('profile.edit')}>Profile</Dropdown.Link>
                  <Dropdown.Link href={route('logout')} method="post" as="button">
                    Log Out
                  </Dropdown.Link>
                </Dropdown.Content>
              </Dropdown>
            </div>

            <div className="flex items-center sm:hidden">
              <button
                type="button"
                onClick={() => setShowingNavigationDropdown((prev) => !prev)}
                className="storybook-btn rounded-xl bg-limestone p-2 text-bark"
                aria-label="Toggle navigation"
              >
                {showingNavigationDropdown ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>

        {showingNavigationDropdown ? (
          <div className="space-y-3 border-t-2 border-bark bg-limestone px-4 py-4 sm:hidden">
            <div className="space-y-1">
              <ResponsiveNavLink href={route('account.show')} active={route().current('account.show')}>
                Account
              </ResponsiveNavLink>
              <ResponsiveNavLink href={route('profile.edit')} active={route().current('profile.edit')}>
                Profile
              </ResponsiveNavLink>
            </div>
            <div className="border-t border-sanddark pt-3">
              <div className="px-2 pb-2">
                <p className="font-story text-base font-bold text-bark">{user.name}</p>
                <p className="text-xs font-semibold text-barksoft">{user.email}</p>
              </div>
              <ResponsiveNavLink method="post" href={route('logout')} as="button">
                Log Out
              </ResponsiveNavLink>
            </div>
          </div>
        ) : null}
      </nav>

      {header ? (
        <header className="border-b-2 border-sanddark bg-limestone/60">
          <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">{header}</div>
        </header>
      ) : null}

      <main>{children}</main>
    </div>
  );
}
