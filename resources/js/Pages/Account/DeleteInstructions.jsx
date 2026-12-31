import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function DeleteInstructions() {
  const { auth } = usePage().props;

  return (
    <SiteLayout>
      <Head title="Delete Account" />

      <div className="mx-auto max-w-3xl space-y-6">
        <StorybookCard as="article" className="space-y-6 bg-white p-6 text-barksoft sm:p-10">
          <header className="space-y-3 border-b-2 border-sanddark pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <StorybookBadge tone="olive">Self-Service Deletion</StorybookBadge>
              <StorybookBadge tone="amber">COPPA &amp; PIPEDA</StorybookBadge>
            </div>
            <h1 className="font-story text-3xl font-bold text-bark sm:text-4xl">
              Delete Your Account
            </h1>
            <p className="text-base font-semibold leading-relaxed text-bark">
              Parents, guardians, and adult users can permanently delete their{' '}
              <strong>The Light of the World</strong> account and associated personal data at any time.
            </p>
          </header>

          <section className="space-y-3 rounded-2xl border-2 border-bark/15 bg-limestone p-5">
            <h2 className="font-story text-xl font-bold text-bark">Option 1: Delete Immediately Online or In-App</h2>
            <ol className="ml-5 list-decimal space-y-2 font-semibold leading-relaxed">
              <li>Sign in to your parent account on the website or in the Android app (behind the Parental Gate).</li>
              <li>Open <strong>Profile &amp; password</strong> (website) or the <strong>Parents</strong> tab (Android app).</li>
              <li>Select <strong>Delete Account</strong> and confirm with your password (or type <code className="rounded bg-parchment px-1.5 py-0.5 text-bark">DELETE</code> for Google-only accounts).</li>
            </ol>
            <div className="pt-2">
              {auth?.user ? (
                <StorybookButton href={route('profile.edit')} variant="amber" className="px-5 py-2.5 text-sm">
                  Go to Profile to Delete Account
                </StorybookButton>
              ) : (
                <StorybookButton href={route('login')} variant="dusk" className="px-5 py-2.5 text-sm">
                  Parent Sign In
                </StorybookButton>
              )}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">Option 2: Request Deletion by Email</h2>
            <p className="font-semibold leading-relaxed">
              If you can no longer access your account, email{' '}
              <a
                href="mailto:Jonaszanini@gmail.com?subject=Account%20Deletion%20Request"
                className="font-extrabold text-dusk underline decoration-amberlamp decoration-2 underline-offset-2 hover:text-amberdeep"
              >
                Jonaszanini@gmail.com
              </a>{' '}
              from the email address associated with your account. We respond within <strong>5 business days</strong> and confirm permanent deletion within 30 days.
            </p>
          </section>

          <section className="space-y-2 rounded-2xl border-2 border-olive/30 bg-olivelight p-5">
            <h2 className="font-story text-lg font-bold text-bark">What Gets Deleted</h2>
            <ul className="ml-5 list-disc space-y-1.5 text-sm font-semibold text-bark">
              <li>Your parent account profile, email address, and linked Google identifier (if connected).</li>
              <li>All active web sessions and mobile app authentication tokens (revoked immediately).</li>
              <li>Synced family game progress and sticker book backup stored on our servers.</li>
              <li>Active website subscriptions are cancelled immediately (limited payment/tax records may be retained by Stripe where required by law).</li>
            </ul>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-sanddark pt-4 text-xs font-bold text-barksoft">
            <Link href={route('privacy')} className="text-dusk underline underline-offset-2 hover:text-amberdeep">
              Read our Privacy Policy
            </Link>
            <span>The Light of the World (com.thelightoftheworldgospel.app)</span>
          </footer>
        </StorybookCard>
      </div>
    </SiteLayout>
  );
}
