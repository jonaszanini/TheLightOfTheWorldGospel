import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { formatCentsForDisplay, formatMembershipPriceLine } from '@/lib/formatMoney';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

const BENEFITS = [
  'Ad-free videos in our own calm player',
  'Every printable included, no extra charge',
  'Story audio for bedtime, with a 15, 30 or 45 minute sleep timer (coming soon)',
  'Mini-games for each story: Hidden Objects, Coloring Studio and Quiz (coming soon, one free demo for everyone)',
  'New episodes here before they reach YouTube',
  'Yearly plan bonus: Mega Deck of NIrV Flashcards and a Single-Classroom Print License for one Sunday School class',
];

const COUNTRY_PRICING_NOTE =
  'Families in Canada pay in CAD, families in the US pay in USD, based on the country you choose when you create your parent account.';

function CurrencyPriceCard({ title, accent, monthlyCents, yearlyCents, currency, trialDays }) {
  return (
    <div
      className={`rounded-2xl border-2 px-4 py-4 shadow-sm ${accent ? 'border-gold bg-goldLight/30' : 'border-ink bg-linen'}`}
    >
      <p className="font-display text-sm font-bold text-ink">{title}</p>
      <p className="mt-2 font-display text-lg font-bold leading-snug text-ink sm:text-xl">
        {formatMembershipPriceLine(monthlyCents, yearlyCents, currency)}
      </p>
      <p className="mt-2 text-xs font-semibold text-ink/75">
        Free for {trialDays} days, cancel anytime.
      </p>
    </div>
  );
}

export default function Join({
  subscriptionsLive,
  checkoutEnabled,
  checkoutConfigured,
  currency,
  availableCurrencies,
  subscriptionActive,
  pricing,
  waitlistConsent,
  marketingConsentText,
  status,
}) {
  const waitlistMode = !subscriptionsLive || !checkoutEnabled;
  const [interval, setInterval] = useState('yearly');
  const [selectedCurrency, setSelectedCurrency] = useState(currency);

  const monthlyCents = selectedCurrency === 'usd' ? pricing.monthlyUsd : pricing.monthlyCad;
  const yearlyCents = selectedCurrency === 'usd' ? pricing.yearlyUsd : pricing.yearlyCad;
  const selectedCurrencyLabel = selectedCurrency === 'usd' ? 'USD' : 'CAD';

  const waitlist = useForm({
    email: '',
    consent: false,
    marketing_consent: false,
  });

  const startCheckout = () => {
    router.post(route('join.checkout'), { interval, currency: selectedCurrency });
  };

  const submitWaitlist = (event) => {
    event.preventDefault();
    waitlist.post(route('join.waitlist'));
  };

  return (
    <SiteLayout>
      <Head title="Membership" />

      <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <StorybookCard className="p-8">
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Membership for calm Bible storytime</h1>
          <p className="mt-3 text-sm font-semibold text-ink/85 sm:text-base">
            For parents, grandparents and teachers of children ages 3 to 8.
          </p>
          {waitlistMode ? (
            <p className="mt-3 rounded-xl border-2 border-gold bg-goldLight/40 px-3 py-2 text-sm font-semibold text-ink">
              Membership opens soon. Join the waitlist and get a free 5-page coloring pack.
            </p>
          ) : null}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <CurrencyPriceCard
              title="Canada"
              accent={false}
              monthlyCents={pricing.monthlyCad}
              yearlyCents={pricing.yearlyCad}
              currency="CAD"
              trialDays={pricing.trialDays}
            />
            <CurrencyPriceCard
              title="United States"
              accent
              monthlyCents={pricing.monthlyUsd}
              yearlyCents={pricing.yearlyUsd}
              currency="USD"
              trialDays={pricing.trialDays}
            />
          </div>
          <p className="mt-4 text-sm font-semibold text-ink/85">{COUNTRY_PRICING_NOTE}</p>
        </StorybookCard>

        <StorybookCard className="p-8">
          <h2 className="font-display text-xl font-bold text-ink">What members get</h2>
          <ul className="mt-4 list-disc space-y-3 pl-5 text-sm font-semibold text-ink/90">
            {BENEFITS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </StorybookCard>

        {subscriptionActive ? (
          <StorybookCard className="p-6 text-center">
            <p className="text-sm font-semibold text-ink">
              You already have membership access.
              <Link href={route('members.index')} className="ml-1 font-bold text-sky underline">
                Open members area
              </Link>
            </p>
          </StorybookCard>
        ) : null}

        {waitlistMode ? (
          <StorybookCard className="p-8">
            <h2 className="font-display text-xl font-bold text-ink">Join the waitlist</h2>
            <p className="mt-2 text-sm font-semibold text-ink/85">
              We will email you the free 5-page coloring pack.
            </p>
            {status === 'waitlist-pack-sent' ? (
              <p className="mt-4 rounded-xl border-2 border-meadow bg-meadowLight/40 px-3 py-2 text-sm font-semibold text-ink">
                Check your inbox for a download link (valid for 7 days).
              </p>
            ) : null}

            <form className="mt-6 space-y-4" onSubmit={submitWaitlist}>
              <div>
                <label htmlFor="waitlist-email" className="block font-display text-sm font-semibold text-ink">
                  Your email (adults only)
                </label>
                <input
                  id="waitlist-email"
                  type="email"
                  className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold text-ink"
                  value={waitlist.data.email}
                  onChange={(event) => waitlist.setData('email', event.target.value)}
                />
                <InputError message={waitlist.errors.email} className="mt-1" />
              </div>
              <label className="flex gap-3 rounded-xl border-2 border-ink/20 bg-linen px-3 py-3 text-sm font-semibold text-ink">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={waitlist.data.consent}
                  onChange={(event) => waitlist.setData('consent', event.target.checked)}
                />
                <span>{waitlistConsent}</span>
              </label>
              <InputError message={waitlist.errors.consent} className="mt-1" />
              <label className="flex gap-3 rounded-xl border-2 border-dashed border-ink/20 bg-white px-3 py-3 text-sm font-semibold text-ink/90">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={waitlist.data.marketing_consent}
                  onChange={(event) => waitlist.setData('marketing_consent', event.target.checked)}
                />
                <span>{marketingConsentText}</span>
              </label>
              <StorybookButton type="submit" disabled={waitlist.processing} className="w-full bg-gold px-6 py-3 text-ink">
                Email me the free pack
              </StorybookButton>
            </form>
          </StorybookCard>
        ) : (
          <StorybookCard className="p-8">
            <h2 className="font-display text-xl font-bold text-ink">Start membership</h2>
            {!checkoutConfigured ? (
              <p className="mt-2 text-sm font-semibold text-ink/85">Checkout is not available on this environment yet.</p>
            ) : (
              <div className="mt-4 space-y-4">
                <fieldset className="space-y-2">
                  <legend className="font-display text-sm font-bold text-ink">Plan</legend>
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input type="radio" name="interval" checked={interval === 'monthly'} onChange={() => setInterval('monthly')} />
                    Monthly ({formatCentsForDisplay(monthlyCents, selectedCurrencyLabel)} / month)
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input type="radio" name="interval" checked={interval === 'yearly'} onChange={() => setInterval('yearly')} />
                    Yearly ({formatCentsForDisplay(yearlyCents, selectedCurrencyLabel)} / year)
                  </label>
                </fieldset>
                {availableCurrencies.length > 1 ? (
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
                      {availableCurrencies.includes('cad') ? <option value="cad">CAD</option> : null}
                      {availableCurrencies.includes('usd') ? <option value="usd">USD</option> : null}
                    </select>
                  </div>
                ) : (
                  <p className="text-xs font-semibold text-ink/70">Checkout is available in Canadian dollars.</p>
                )}
                <StorybookButton type="button" onClick={startCheckout} className="w-full bg-gold px-6 py-3 text-ink">
                  Continue to secure checkout
                </StorybookButton>
                <p className="text-xs font-semibold text-ink/70">
                  Checkout opens on a secure hosted payment page. We do not load payment scripts on children&apos;s pages.
                </p>
              </div>
            )}
          </StorybookCard>
        )}
      </div>
    </SiteLayout>
  );
}