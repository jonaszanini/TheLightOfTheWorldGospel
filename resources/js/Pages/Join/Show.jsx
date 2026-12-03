import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

function formatCad(cents) {
  return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(cents / 100);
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
  const [interval, setInterval] = useState('yearly');
  const [selectedCurrency, setSelectedCurrency] = useState(currency);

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

  const monthlyLabel = formatCad(pricing.monthlyCad);
  const yearlyLabel = formatCad(pricing.yearlyCad);

  return (
    <AuthStorybookLayout>
      <Head title="Membership" />

      <div className="mx-auto w-full max-w-2xl space-y-6">
        <StorybookCard className="p-8">
          <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">Membership for calm Bible storytime</h1>
          <p className="mt-3 text-sm font-semibold text-ink/85 sm:text-base">
            For adults supporting children ages 3 to 8 in the US and Canada. Member video, downloads, and parent tools
            arrive in upcoming releases.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border-2 border-ink bg-linen px-4 py-4">
              <p className="font-display text-sm font-bold text-ink">Monthly</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">{monthlyLabel}</p>
              <p className="mt-1 text-xs font-semibold text-ink/75">
                {pricing.trialDays > 0 ? `${pricing.trialDays}-day free trial, then billed monthly in CAD.` : 'Billed monthly in CAD.'}
              </p>
            </div>
            <div className="rounded-2xl border-2 border-gold bg-goldLight/30 px-4 py-4">
              <p className="font-display text-sm font-bold text-ink">Yearly</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">{yearlyLabel}</p>
              <p className="mt-1 text-xs font-semibold text-ink/75">
                {pricing.trialDays > 0 ? `${pricing.trialDays}-day free trial, then billed yearly in CAD.` : 'Billed yearly in CAD.'}
              </p>
              <p className="mt-2 text-xs font-semibold text-ink/80">Includes Mega Deck of NIrV Flashcards and a Single-Classroom Print License.</p>
            </div>
          </div>
        </StorybookCard>

        <StorybookCard className="p-8">
          <h2 className="font-display text-xl font-bold text-ink">What members get</h2>
          <ul className="mt-4 space-y-3 text-sm font-semibold text-ink/90">
            <li>Ad-free member video on Bunny Stream (Sprint 6).</li>
            <li>Every printable marked member or paid included at no extra charge.</li>
            <li>Mini-games per story: Hidden Objects, Coloring Studio, and Quiz (one free demo for guests).</li>
            <li>Bedtime Audio player with 15, 30, and 45 minute sleep timers (Sprint 6).</li>
            <li>Yearly bonus: Mega Deck of NIrV Flashcards and Single-Classroom Print License.</li>
          </ul>
          <p className="mt-4 text-xs font-semibold text-ink/70">
            Games and the bedtime player are listed now. Sprint 6 ships the bedtime player. Games ship in a sprint after Sprint 7.
          </p>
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

        {!subscriptionsLive || !checkoutEnabled ? (
          <StorybookCard className="p-8">
            <h2 className="font-display text-xl font-bold text-ink">Join the waitlist</h2>
            <p className="mt-2 text-sm font-semibold text-ink/85">
              Checkout opens soon. Leave your email behind the parental gate and we will send the free 5-page coloring pack.
            </p>
            {status === 'waitlist-pack-sent' ? (
              <p className="mt-4 rounded-xl border-2 border-meadow bg-meadowLight/40 px-3 py-2 text-sm font-semibold text-ink">
                Check your inbox for a download link (expires in 30 minutes).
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
              <p className="mt-2 text-sm font-semibold text-ink/85">Stripe test checkout is not configured on this environment.</p>
            ) : (
              <div className="mt-4 space-y-4">
                <fieldset className="space-y-2">
                  <legend className="font-display text-sm font-bold text-ink">Plan</legend>
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input type="radio" name="interval" checked={interval === 'monthly'} onChange={() => setInterval('monthly')} />
                    Monthly ({monthlyLabel})
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input type="radio" name="interval" checked={interval === 'yearly'} onChange={() => setInterval('yearly')} />
                    Yearly ({yearlyLabel})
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
                  <p className="text-xs font-semibold text-ink/70">Checkout is available in CAD.</p>
                )}
                <StorybookButton type="button" onClick={startCheckout} className="w-full bg-gold px-6 py-3 text-ink">
                  Continue to secure checkout
                </StorybookButton>
                <p className="text-xs font-semibold text-ink/70">Checkout opens on Stripe hosted pages. We do not load Stripe scripts on kids pages.</p>
              </div>
            )}
          </StorybookCard>
        )}
      </div>
    </AuthStorybookLayout>
  );
}