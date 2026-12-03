import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Join({ membershipOpensSoon, currency, country, subscriptionActive }) {
  const [selectedCurrency, setSelectedCurrency] = useState(currency);
  const [interval, setInterval] = useState('monthly');

  const startCheckout = () => {
    router.post(route('join.checkout'), { interval, currency: selectedCurrency });
  };

  return (
    <AuthStorybookLayout>
      <Head title="Join membership">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard className="mx-auto w-full max-w-lg p-8">
        <h1 className="font-display text-2xl font-bold text-ink">Calm Bible stories membership</h1>
        <p className="mt-2 text-sm font-semibold text-ink/85">
          For adults supporting families in the US and Canada. Member video and downloads arrive in the next release.
        </p>

        {subscriptionActive ? (
          <p className="mt-4 rounded-xl border-2 border-meadow bg-meadowLight/30 px-3 py-2 text-sm font-semibold text-ink">
            You already have an active membership.
            <Link href={route('members.index')} className="ml-1 font-bold text-sky underline">
              Go to members
            </Link>
          </p>
        ) : null}

        {membershipOpensSoon ? (
          <div className="mt-6 rounded-2xl border-2 border-ink bg-linen px-4 py-6 text-center">
            <p className="font-display text-xl font-bold text-ink">Membership opens soon</p>
            <p className="mt-2 text-sm font-semibold text-ink/80">
              We are finishing pricing in Canadian and US dollars. Stripe checkout stays in test mode until Jonas approves live
              billing.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <fieldset className="space-y-2">
              <legend className="font-display text-sm font-bold text-ink">Billing period</legend>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input type="radio" name="interval" checked={interval === 'monthly'} onChange={() => setInterval('monthly')} />
                Monthly
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input type="radio" name="interval" checked={interval === 'yearly'} onChange={() => setInterval('yearly')} />
                Yearly
              </label>
            </fieldset>

            <div>
              <label htmlFor="currency" className="block font-display text-sm font-bold text-ink">
                Currency
              </label>
              <select
                id="currency"
                className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold text-ink"
                value={selectedCurrency}
                onChange={(event) => setSelectedCurrency(event.target.value)}
              >
                <option value="usd">USD (default: {country === 'CA' ? 'also available' : 'United States'})</option>
                <option value="cad">CAD (default: Canada)</option>
              </select>
            </div>

            <StorybookButton type="button" onClick={startCheckout} className="w-full bg-gold px-6 py-3 text-ink">
              Continue to secure checkout
            </StorybookButton>
            <p className="text-xs font-semibold text-ink/70">
              Checkout opens on Stripe&apos;s secure hosted page. We do not load Stripe scripts on kids&apos; pages.
            </p>
          </div>
        )}
      </StorybookCard>
    </AuthStorybookLayout>
  );
}