import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link } from '@inertiajs/react';

export default function AccountShow({
  subscriptionActive,
  billingPortalAvailable,
  canManageBilling,
}) {
  return (
    <AuthStorybookLayout>
      <Head title="Your account">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard className="mx-auto w-full max-w-lg space-y-4 p-8">
        <h1 className="font-display text-2xl font-bold text-ink">Your account</h1>
        <p className="text-sm font-semibold text-ink/85">Manage your adult profile, password, and membership billing.</p>

        <div className="rounded-xl border-2 border-ink/20 bg-linen px-4 py-3 text-sm font-semibold text-ink">
          Membership:{' '}
          <strong>{subscriptionActive ? 'Active' : 'Not active yet'}</strong>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link href={route('profile.edit')}>
            <StorybookButton type="button" className="bg-sky px-5 py-2 text-white">
              Profile &amp; password
            </StorybookButton>
          </Link>

          {billingPortalAvailable ? (
            <Link href={route('join.show')}>
              <StorybookButton type="button" className="bg-gold px-5 py-2 text-ink">
                {subscriptionActive ? 'View plans' : 'Join membership'}
              </StorybookButton>
            </Link>
          ) : null}

          {canManageBilling ? (
            <a href={route('billing.portal')}>
              <StorybookButton type="button" className="bg-white px-5 py-2 text-ink">
                Stripe customer portal
              </StorybookButton>
            </a>
          ) : null}

          {subscriptionActive ? (
            <Link href={route('members.index')}>
              <StorybookButton type="button" className="bg-meadow px-5 py-2 text-white">
                Members area
              </StorybookButton>
            </Link>
          ) : null}
        </div>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}