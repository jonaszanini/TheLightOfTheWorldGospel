import GoogleAuthButton from '@/Components/GoogleAuthButton';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

function authMethodLabel(provider) {
  if (provider === 'local_and_google') {
    return 'Email & Password + Google';
  }
  if (provider === 'google') {
    return 'Google';
  }
  return 'Email & Password';
}

export default function AccountShow({
  subscriptionActive,
  billingPortalAvailable,
  canManageBilling,
}) {
  const { auth, googleAuth } = usePage().props;
  const user = auth?.user;
  const [unlinkBusy, setUnlinkBusy] = useState(false);
  const [googleNotice, setGoogleNotice] = useState('');

  const handleUnlinkGoogle = async () => {
    setUnlinkBusy(true);
    setGoogleNotice('');
    try {
      const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
      const response = await fetch(route('account.google.unlink'), {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrf,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setGoogleNotice(data?.message || 'Could not unlink Google sign-in right now.');
        return;
      }
      setGoogleNotice(data?.message || 'Google sign-in unlinked.');
      router.reload({ preserveScroll: true });
    } catch {
      setGoogleNotice('Could not unlink Google sign-in right now.');
    } finally {
      setUnlinkBusy(false);
    }
  };

  return (
    <AuthStorybookLayout wide>
      <Head title="Your account">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard className="mx-auto w-full max-w-2xl space-y-6 bg-white p-7 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <StorybookBadge tone={subscriptionActive ? 'olive' : 'amber'}>
              {subscriptionActive ? 'Active Membership' : 'Free Family Account'}
            </StorybookBadge>
            <h1 className="mt-3 font-story text-3xl font-bold text-bark">Your family account</h1>
            <p className="mt-1 text-sm font-semibold text-barksoft">
              Manage your adult profile, password, and CAD$ membership billing.
            </p>
          </div>
          <Link
            href={route('logout')}
            method="post"
            as="button"
            className="storybook-btn rounded-xl bg-limestone px-4 py-2 text-xs font-extrabold text-bark hover:bg-sanddark"
          >
            Log out
          </Link>
        </div>

        <div className="rounded-2xl border-2 border-bark bg-limestone p-4 text-sm font-bold text-bark">
          <p>
            Signed in as <span className="text-dusk">{user?.email}</span>
          </p>
          <p className="mt-1">
            Sign-in method:{' '}
            <strong className="text-bark">{authMethodLabel(user?.authProvider)}</strong>
          </p>
          <p className="mt-1">
            Membership status:{' '}
            <strong className={subscriptionActive ? 'text-olive' : 'text-amberdeep'}>
              {subscriptionActive ? 'Active' : 'Not active yet'}
            </strong>
          </p>
        </div>

        {googleAuth?.enabled && googleAuth?.webClientId && !user?.isAdmin ? (
          <div className="space-y-3 rounded-2xl border-2 border-bark/20 bg-parchment p-4">
            <h2 className="font-story text-lg font-bold text-bark">Google Sign-In</h2>
            {user?.hasGoogleLinked ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-barksoft">
                  {user?.hasPassword
                    ? 'Your Google account is linked. You can sign in with either method.'
                    : 'Your account currently uses Google only. Please set a password in Profile before unlinking Google.'}
                </p>
                <button
                  type="button"
                  disabled={!user?.hasPassword || unlinkBusy}
                  onClick={handleUnlinkGoogle}
                  className="storybook-btn rounded-xl bg-limestone px-4 py-2 text-xs font-extrabold text-bark hover:bg-sanddark disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {unlinkBusy ? 'Unlinking…' : 'Unlink Google'}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-barksoft">
                  Optionally link your Google account for faster adult sign-in.
                </p>
                <div className="max-w-xs">
                  <GoogleAuthButton
                    mode="link"
                    label="Link Google Account"
                    onLinked={(data) => {
                      setGoogleNotice(data?.message || 'Google account linked.');
                      router.reload({ preserveScroll: true });
                    }}
                  />
                </div>
              </div>
            )}
            {googleNotice ? (
              <p className="text-xs font-bold text-dusk">{googleNotice}</p>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <StorybookButton href={route('profile.edit')} variant="dusk" className="px-5 py-2.5 text-sm">
            Profile &amp; password
          </StorybookButton>

          {billingPortalAvailable ? (
            <StorybookButton href={route('join.show')} variant="amber" className="px-5 py-2.5 text-sm">
              {subscriptionActive ? 'View plans (CAD$)' : 'Join membership (CAD$)'}
            </StorybookButton>
          ) : null}

          {canManageBilling ? (
            <a
              href={route('billing.portal')}
              className="storybook-btn inline-flex items-center rounded-2xl bg-parchment px-5 py-2.5 text-sm font-extrabold text-bark hover:bg-amberglow"
            >
              Stripe customer portal
            </a>
          ) : null}

          {subscriptionActive ? (
            <StorybookButton href={route('members.index')} variant="olive" className="px-5 py-2.5 text-sm">
              Members area
            </StorybookButton>
          ) : null}

          {user?.isAdmin ? (
            <StorybookButton href={route('admin.dashboard')} variant="limestone" className="px-5 py-2.5 text-sm">
              Open Admin Studio →
            </StorybookButton>
          ) : null}
        </div>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
