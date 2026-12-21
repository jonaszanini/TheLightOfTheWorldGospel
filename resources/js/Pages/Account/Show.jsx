import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function AccountShow({
  subscriptionActive,
  billingPortalAvailable,
  canManageBilling,
}) {
  const { auth } = usePage().props;
  const user = auth?.user;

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
            Membership status:{' '}
            <strong className={subscriptionActive ? 'text-olive' : 'text-amberdeep'}>
              {subscriptionActive ? 'Active' : 'Not active yet'}
            </strong>
          </p>
        </div>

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
