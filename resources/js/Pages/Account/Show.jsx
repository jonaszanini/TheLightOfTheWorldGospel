import GoogleAuthButton from '@/Components/GoogleAuthButton';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

function authMethodLabel(provider, t) {
  if (provider === 'local_and_google') {
    return t('auth.account.method_local_and_google');
  }
  if (provider === 'google') {
    return t('auth.account.method_google');
  }
  return t('auth.account.method_local');
}

export default function AccountShow({
  subscriptionActive,
  billingPortalAvailable,
  canManageBilling,
}) {
  const { t } = useI18n();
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
        setGoogleNotice(data?.message || t('auth.account.google_unlink_error'));
        return;
      }
      setGoogleNotice(data?.message || t('auth.account.google_unlinked'));
      router.reload({ preserveScroll: true });
    } catch {
      setGoogleNotice(t('auth.account.google_unlink_error'));
    } finally {
      setUnlinkBusy(false);
    }
  };

  return (
    <AuthStorybookLayout wide>
      <Head title={t('auth.account.head_title')}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard className="mx-auto w-full max-w-2xl space-y-6 bg-white p-7 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <StorybookBadge tone={subscriptionActive ? 'olive' : 'amber'}>
              {subscriptionActive ? t('auth.account.badge_active') : t('auth.account.badge_free')}
            </StorybookBadge>
            <h1 className="mt-3 font-story text-3xl font-bold text-bark">{t('auth.account.title')}</h1>
            <p className="mt-1 text-sm font-semibold text-barksoft">
              {t('auth.account.subtitle')}
            </p>
          </div>
          <Link
            href={route('logout')}
            method="post"
            as="button"
            className="storybook-btn rounded-xl bg-limestone px-4 py-2 text-xs font-extrabold text-bark hover:bg-sanddark"
          >
            {t('auth.account.log_out')}
          </Link>
        </div>

        <div className="rounded-2xl border border-[#E3D7C3] bg-limestone p-4 text-sm font-bold text-bark">
          <p>
            {t('auth.account.signed_in_as')} <span className="text-dusk">{user?.email}</span>
          </p>
          <p className="mt-1">
            {t('auth.account.sign_in_method')}{' '}
            <strong className="text-bark">{authMethodLabel(user?.authProvider, t)}</strong>
          </p>
          <p className="mt-1">
            {t('auth.account.membership_status')}{' '}
            <strong className={subscriptionActive ? 'text-olivedeep' : 'text-amberdeep'}>
              {subscriptionActive ? t('auth.account.status_active') : t('auth.account.status_inactive')}
            </strong>
          </p>
        </div>

        {googleAuth?.enabled && googleAuth?.webClientId && !user?.isAdmin ? (
          <div className="space-y-3 rounded-2xl border border-[#E3D7C3]/20 bg-parchment p-4">
            <h2 className="font-story text-lg font-bold text-bark">{t('auth.account.google_title')}</h2>
            {user?.hasGoogleLinked ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-barksoft">
                  {user?.hasPassword
                    ? t('auth.account.google_linked_with_password')
                    : t('auth.account.google_linked_only')}
                </p>
                <button
                  type="button"
                  disabled={!user?.hasPassword || unlinkBusy}
                  onClick={handleUnlinkGoogle}
                  className="storybook-btn rounded-xl bg-limestone px-4 py-2 text-xs font-extrabold text-bark hover:bg-sanddark disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {unlinkBusy ? t('auth.account.unlinking') : t('auth.account.unlink_google')}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-barksoft">
                  {t('auth.account.google_link_hint')}
                </p>
                <div className="max-w-xs">
                  <GoogleAuthButton
                    mode="link"
                    label={t('auth.account.link_google')}
                    onLinked={(data) => {
                      setGoogleNotice(data?.message || t('auth.account.google_linked_notice'));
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
            {t('auth.account.profile_and_password')}
          </StorybookButton>

          {billingPortalAvailable ? (
            <StorybookButton href={route('join.show')} variant="amber" className="px-5 py-2.5 text-sm">
              {subscriptionActive ? t('auth.account.view_plans') : t('auth.account.join_membership')}
            </StorybookButton>
          ) : null}

          {canManageBilling ? (
            <a
              href={route('billing.portal')}
              className="storybook-btn inline-flex items-center rounded-2xl bg-parchment px-5 py-2.5 text-sm font-extrabold text-bark hover:bg-amberglow"
            >
              {t('auth.account.stripe_portal')}
            </a>
          ) : null}

          {subscriptionActive ? (
            <StorybookButton href={route('members.index')} variant="olive" className="px-5 py-2.5 text-sm">
              {t('auth.account.members_area')}
            </StorybookButton>
          ) : null}

          {user?.isAdmin ? (
            <StorybookButton href={route('admin.dashboard')} variant="limestone" className="px-5 py-2.5 text-sm">
              {t('auth.account.open_admin_studio')}
            </StorybookButton>
          ) : null}
        </div>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
