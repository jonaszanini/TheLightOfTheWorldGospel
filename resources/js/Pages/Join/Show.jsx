import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import SiteLayout from '@/Layouts/SiteLayout';
import { formatCentsForDisplay } from '@/lib/formatMoney';
import { formControlClass, formPanelClass } from '@/lib/formControls';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

const BENEFITS = [
  'Ad-free videos in our own calm player',
  'Every printable included, no extra charge',
  'Story audio for bedtime, with a 15, 30 or 45 minute sleep timer',
  'Mini-games for each story: Hidden Objects, Coloring Studio and Quiz',
  'New episodes here before they reach YouTube',
  'Yearly plan bonus: Mega Deck of NIrV Flashcards and a Single-Classroom Print License for one Sunday School class',
];

const COUNTRY_PRICING_NOTE =
  'Families in Canada pay in CAD$, and families in the US can pay in USD based on the country selected for your parent account.';

export default function Join({
  subscriptionsLive,
  checkoutEnabled,
  checkoutConfigured,
  currency,
  availableCurrencies = ['cad'],
  subscriptionActive,
  pricing,
  waitlistConsent,
  marketingConsentText,
  status,
}) {
  const waitlistMode = !subscriptionsLive || !checkoutEnabled;
  const [interval, setInterval] = useState('yearly');
  const [selectedCurrency, setSelectedCurrency] = useState(currency || 'cad');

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

      <div className="mx-auto max-w-5xl space-y-10 py-4">
        {/* Heading */}
        <div className="mx-auto max-w-3xl space-y-3 text-center">
          <span className="inline-block rounded-full border-2 border-bark bg-olivelight px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-olive">
            For Parents, Grandparents, Homeschoolers &amp; Teachers
          </span>
          <h1 className="font-story text-3xl font-bold leading-tight text-bark sm:text-4xl lg:text-5xl">
            Membership for calm Bible storytime
          </h1>
          <p className="text-base font-semibold leading-relaxed text-barksoft sm:text-lg">
            A calm, ad-free digital sanctuary for children ages 3 to 8—free of algorithm rabbit holes and unpredictable ads.
          </p>
          {waitlistMode ? (
            <p className="mx-auto inline-block rounded-2xl border-2 border-bark bg-amberglow px-4 py-2 text-sm font-extrabold text-bark">
              Membership opens soon. Join the waitlist below and receive a free 5-page coloring pack!
            </p>
          ) : null}
        </div>

        {/* 3 Sanctuary Pillars */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border-2 border-bark bg-limestone p-5">
            <h2 className="flex items-center gap-2 font-story text-lg font-bold text-bark">
              <span>🚫</span> <span>No Algorithm Rabbit Holes</span>
            </h2>
            <p className="mt-1.5 text-sm font-semibold text-barksoft">
              When an episode ends, it peacefully stops—never auto-playing noisy third-party channels.
            </p>
          </div>
          <div className="rounded-2xl border-2 border-bark bg-limestone p-5">
            <h2 className="flex items-center gap-2 font-story text-lg font-bold text-bark">
              <span>🕯️</span> <span>Nervous-System Friendly</span>
            </h2>
            <p className="mt-1.5 text-sm font-semibold text-barksoft">
              Warm parchment palettes, gentle voices, and calm frame pacing safe right before bedtime.
            </p>
          </div>
          <div className="rounded-2xl border-2 border-bark bg-limestone p-5">
            <h2 className="flex items-center gap-2 font-story text-lg font-bold text-bark">
              <span>🔐</span> <span>Verified Adult Accounts</span>
            </h2>
            <p className="mt-1.5 text-sm font-semibold text-barksoft">
              Protected by our COPPA &amp; PIPEDA Parental Gate. Kids watch without creating personal profiles.
            </p>
          </div>
        </div>

        {/* Billing Cycle Toggle */}
        <div className="flex flex-col items-center justify-center">
          <div className="inline-flex items-center rounded-2xl border-2 border-bark bg-limestone p-1.5 shadow-[0_3px_0_#2B1D14]">
            <button
              type="button"
              onClick={() => setInterval('monthly')}
              className={`rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${
                interval === 'monthly'
                  ? 'border-2 border-bark bg-parchment text-bark'
                  : 'text-barksoft hover:text-bark'
              }`}
            >
              Monthly Billing (CAD$)
            </button>
            <button
              type="button"
              onClick={() => setInterval('yearly')}
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${
                interval === 'yearly'
                  ? 'border-2 border-bark bg-parchment text-bark'
                  : 'text-barksoft hover:text-bark'
              }`}
            >
              <span>Annual Billing</span>
              <span className="rounded-full bg-olive px-2.5 py-0.5 text-[11px] font-extrabold text-parchment">
                Best Value
              </span>
            </button>
          </div>
          <p className="mt-2.5 text-xs font-bold text-barksoft">{COUNTRY_PRICING_NOTE}</p>
        </div>

        {/* Pricing Comparison Cards */}
        <div className="grid grid-cols-1 items-stretch gap-7 md:grid-cols-2">
          <div className="storybook-card relative flex flex-col justify-between rounded-3xl bg-amberglow/55 p-7">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-bark bg-amberlamp px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-bark shadow-[0_2px_0_#2B1D14]">
              🇨🇦 Canada (CAD$)
            </div>
            <div>
              <h2 className="mt-2 font-story text-2xl font-bold text-bark">Family Calm Membership</h2>
              <p className="mt-1 text-sm font-semibold text-barksoft">
                For Canadian families, grandparents, and homeschoolers.
              </p>
              <div className="my-5 border-b-2 border-bark/20 pb-5">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-story text-4xl font-bold text-bark">
                    {formatCentsForDisplay(
                      interval === 'yearly' ? pricing.yearlyCad : pricing.monthlyCad,
                      'CAD',
                    )}
                  </span>
                  <span className="text-sm font-bold text-barksoft">
                    / {interval === 'yearly' ? 'year' : 'month'}
                  </span>
                </div>
                <p className="mt-1 text-xs font-extrabold text-olive">
                  {pricing.trialDays}-day free trial • Cancel anytime
                </p>
              </div>
              <ul className="space-y-2.5 text-sm font-bold text-bark">
                {BENEFITS.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="storybook-card relative flex flex-col justify-between rounded-3xl bg-parchment p-7">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-bark bg-dusk px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-parchment shadow-[0_2px_0_#2B1D14]">
              🇺🇸 United States (USD)
            </div>
            <div>
              <h2 className="mt-2 font-story text-2xl font-bold text-bark">Family Calm Membership</h2>
              <p className="mt-1 text-sm font-semibold text-barksoft">
                For US parents, grandparents, homeschoolers, and Sunday School classrooms.
              </p>
              <div className="my-5 border-b-2 border-sanddark pb-5">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-story text-4xl font-bold text-bark">
                    {formatCentsForDisplay(
                      interval === 'yearly' ? pricing.yearlyUsd : pricing.monthlyUsd,
                      'USD',
                    )}
                  </span>
                  <span className="text-sm font-bold text-barksoft">
                    / {interval === 'yearly' ? 'year' : 'month'}
                  </span>
                </div>
                <p className="mt-1 text-xs font-extrabold text-olive">
                  {pricing.trialDays}-day free trial • Cancel anytime
                </p>
              </div>
              <ul className="space-y-2.5 text-sm font-bold text-bark">
                {BENEFITS.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 text-olive">✔</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {subscriptionActive ? (
          <StorybookCard className="bg-olivelight p-6 text-center">
            <p className="text-sm font-extrabold text-bark">
              You already have active membership access.{' '}
              <Link href={route('members.index')} className="text-dusk underline underline-offset-4">
                Open members area →
              </Link>
            </p>
          </StorybookCard>
        ) : null}

        {/* Action Panel: Waitlist OR Hosted Checkout */}
        <div className="mx-auto max-w-2xl">
          {waitlistMode ? (
            <StorybookCard variant="form" className="p-7 pt-9 sm:p-9 sm:pt-11">
              <h2 className="font-story text-2xl font-bold text-bark">Join the waitlist</h2>
              <p className="mt-2 text-sm font-semibold text-barksoft">
                We will email you our free 5-page coloring pack and let you know when membership opens.
              </p>
              {status === 'waitlist-pack-sent' ? (
                <p className="mt-4 rounded-2xl border-2 border-bark bg-olivelight px-4 py-3 text-sm font-extrabold text-bark">
                  Check your inbox for a download link (valid for 7 days).
                </p>
              ) : null}

              <form className="mt-6 space-y-4" onSubmit={submitWaitlist}>
                <StorybookField
                  id="waitlist-email"
                  label="Your email (adults only)"
                  type="email"
                  value={waitlist.data.email}
                  onChange={(event) => waitlist.setData('email', event.target.value)}
                  error={waitlist.errors.email}
                />
                <label className={`${formPanelClass} cursor-pointer`}>
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 rounded border-2 border-bark accent-olive"
                    checked={waitlist.data.consent}
                    onChange={(event) => waitlist.setData('consent', event.target.checked)}
                  />
                  <span className="text-xs font-semibold sm:text-sm">{waitlistConsent}</span>
                </label>
                <InputError message={waitlist.errors.consent} className="mt-1" />
                <label className={`${formPanelClass} cursor-pointer border-dashed bg-parchment`}>
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 rounded border-2 border-bark accent-olive"
                    checked={waitlist.data.marketing_consent}
                    onChange={(event) => waitlist.setData('marketing_consent', event.target.checked)}
                  />
                  <span className="text-xs font-semibold text-barksoft sm:text-sm">{marketingConsentText}</span>
                </label>
                <StorybookButton type="submit" disabled={waitlist.processing} variant="amber" className="w-full py-3.5 text-base">
                  Email me the free pack
                </StorybookButton>
              </form>
            </StorybookCard>
          ) : (
            <StorybookCard variant="form" className="p-7 pt-9 sm:p-9 sm:pt-11">
              <h2 className="font-story text-2xl font-bold text-bark">Start membership</h2>
              {!checkoutConfigured ? (
                <p className="mt-2 text-sm font-semibold text-barksoft">
                  Checkout is not available on this environment yet.
                </p>
              ) : (
                <div className="mt-5 space-y-5">
                  <fieldset className="space-y-3">
                    <legend className="text-xs font-extrabold uppercase tracking-wider text-barksoft">
                      Selected Billing Plan
                    </legend>
                    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-bark bg-parchment px-4 py-3 text-sm font-bold text-bark">
                      <input
                        type="radio"
                        name="interval"
                        className="accent-olive"
                        checked={interval === 'monthly'}
                        onChange={() => setInterval('monthly')}
                      />
                      <span>
                        Monthly ({formatCentsForDisplay(monthlyCents, selectedCurrencyLabel)} / month)
                      </span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-bark bg-amberglow/60 px-4 py-3 text-sm font-bold text-bark">
                      <input
                        type="radio"
                        name="interval"
                        className="accent-olive"
                        checked={interval === 'yearly'}
                        onChange={() => setInterval('yearly')}
                      />
                      <span>
                        Yearly ({formatCentsForDisplay(yearlyCents, selectedCurrencyLabel)} / year)
                      </span>
                    </label>
                  </fieldset>

                  {availableCurrencies.length > 1 ? (
                    <div>
                      <label htmlFor="currency" className="block text-xs font-extrabold uppercase tracking-wider text-barksoft">
                        Currency
                      </label>
                      <select
                        id="currency"
                        className={formControlClass}
                        value={selectedCurrency}
                        onChange={(event) => setSelectedCurrency(event.target.value)}
                      >
                        {availableCurrencies.includes('cad') ? <option value="cad">CAD$ (Canadian Dollars)</option> : null}
                        {availableCurrencies.includes('usd') ? <option value="usd">USD (US Dollars)</option> : null}
                      </select>
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-olive">
                      Checkout is billed in Canadian dollars (CAD$).
                    </p>
                  )}

                  <StorybookButton type="button" onClick={startCheckout} variant="amber" className="w-full py-4 text-base">
                    🔒 Continue to secure checkout ({selectedCurrencyLabel})
                  </StorybookButton>
                  <p className="text-center text-xs font-semibold text-barksoft">
                    Checkout opens on a secure hosted payment page protected by our adult Parental Gate. No payment scripts ever load on children&apos;s pages.
                  </p>
                </div>
              )}
            </StorybookCard>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}
