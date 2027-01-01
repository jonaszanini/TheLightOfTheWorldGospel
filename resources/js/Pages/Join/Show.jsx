import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import SiteLayout from '@/Layouts/SiteLayout';
import { formatCentsForDisplay } from '@/lib/formatMoney';
import { formPanelClass } from '@/lib/formControls';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

const BENEFIT_KEYS = [
  'web.join.benefit_1',
  'web.join.benefit_2',
  'web.join.benefit_3',
  'web.join.benefit_4',
  'web.join.benefit_5',
  'web.join.benefit_6',
];

export default function Join({
  subscriptionsLive,
  checkoutEnabled,
  checkoutConfigured,
  subscriptionActive,
  pricing,
  waitlistConsent,
  marketingConsentText,
  status,
}) {
  const { t } = useI18n();
  const waitlistMode = !subscriptionsLive || !checkoutEnabled;
  const [interval, setInterval] = useState('yearly');

  const monthlyCents = pricing.monthlyCad;
  const yearlyCents = pricing.yearlyCad;

  const waitlist = useForm({
    email: '',
    consent: false,
    marketing_consent: false,
  });

  const startCheckout = () => {
    router.post(route('join.checkout'), { interval, currency: 'cad' });
  };

  const submitWaitlist = (event) => {
    event.preventDefault();
    waitlist.post(route('join.waitlist'));
  };

  return (
    <SiteLayout>
      <Head title={t('web.join.head_title')} />

      <div className="mx-auto max-w-5xl space-y-10 py-4">
        <div className="mx-auto max-w-3xl space-y-3 text-center">
          <span className="inline-block rounded-full border border-[#E3D7C3] bg-olivelight px-4 py-1 text-xs font-extrabold uppercase tracking-widest text-olivedeep">
            {t('web.join.eyebrow')}
          </span>
          <h1 className="font-story text-3xl font-bold leading-tight text-bark sm:text-4xl lg:text-5xl">
            {t('web.join.title')}
          </h1>
          <p className="text-base font-semibold leading-relaxed text-barksoft sm:text-lg">
            {t('web.join.subtitle')}
          </p>
          {waitlistMode ? (
            <p className="mx-auto inline-block rounded-2xl border border-[#E3D7C3] bg-amberglow px-4 py-2 text-sm font-extrabold text-bark">
              {t('web.join.waitlist_banner')}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-[#E3D7C3] bg-limestone p-5">
            <h2 className="flex items-center gap-2 font-story text-lg font-bold text-bark">
              <span>🚫</span> <span>{t('web.join.pillar_1_title')}</span>
            </h2>
            <p className="mt-1.5 text-sm font-semibold text-barksoft">
              {t('web.join.pillar_1_body')}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E3D7C3] bg-limestone p-5">
            <h2 className="flex items-center gap-2 font-story text-lg font-bold text-bark">
              <span>🕯️</span> <span>{t('web.join.pillar_2_title')}</span>
            </h2>
            <p className="mt-1.5 text-sm font-semibold text-barksoft">
              {t('web.join.pillar_2_body')}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E3D7C3] bg-limestone p-5">
            <h2 className="flex items-center gap-2 font-story text-lg font-bold text-bark">
              <span>🔐</span> <span>{t('web.join.pillar_3_title')}</span>
            </h2>
            <p className="mt-1.5 text-sm font-semibold text-barksoft">
              {t('web.join.pillar_3_body')}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#E3D7C3] bg-limestone p-1.5 shadow-[0_3px_0_rgba(43,29,20,0.08),0_6px_14px_rgba(43,29,20,0.05)]">
            <button
              type="button"
              onClick={() => setInterval('monthly')}
              className={`min-h-[40px] rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${
                interval === 'monthly'
                  ? 'border border-[#E3D7C3] bg-parchment text-bark'
                  : 'text-barksoft hover:text-bark'
              }`}
            >
              {t('web.join.billing_monthly')}
            </button>
            <button
              type="button"
              onClick={() => setInterval('yearly')}
              className={`flex min-h-[40px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold transition ${
                interval === 'yearly'
                  ? 'border border-[#E3D7C3] bg-parchment text-bark'
                  : 'text-barksoft hover:text-bark'
              }`}
            >
              <span>{t('web.join.billing_annual')}</span>
              <span className="rounded-full bg-olivedeep px-2.5 py-0.5 text-[11px] font-extrabold text-parchment">
                {t('web.join.best_value')}
              </span>
            </button>
          </div>
          <p className="mt-2.5 text-center text-xs font-bold text-barksoft">
            {t('web.join.pricing_note')}
          </p>
        </div>

        <div className="mx-auto max-w-xl">
          <div className="storybook-card relative flex flex-col justify-between rounded-3xl bg-amberglow/55 p-7">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#C98A2E] bg-amberlamp px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-bark shadow-[0_3px_0_#B87B22]">
              {t('web.join.plan_badge')}
            </div>
            <div>
              <h2 className="mt-2 font-story text-2xl font-bold text-bark">{t('web.join.plan_title')}</h2>
              <p className="mt-1 text-sm font-semibold text-barksoft">
                {t('web.join.plan_subtitle')}
              </p>
              <div className="my-5 border-b border-[#E3D7C3]/40 pb-5">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-story text-4xl font-bold text-bark">
                    {formatCentsForDisplay(
                      interval === 'yearly' ? yearlyCents : monthlyCents,
                      'CAD',
                    )}
                  </span>
                  <span className="text-sm font-bold text-barksoft">
                    {interval === 'yearly' ? t('web.join.per_year') : t('web.join.per_month')}
                  </span>
                </div>
                <p className="mt-1 text-xs font-extrabold text-olivedeep">
                  {t('web.join.trial_line', { days: pricing.trialDays })}
                </p>
              </div>
              <ul className="space-y-2.5 text-sm font-bold text-bark">
                {BENEFIT_KEYS.map((key) => (
                  <li key={key} className="flex items-start gap-2">
                    <span className="mt-0.5 text-olivedeep">✔</span>
                    <span>{t(key)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {subscriptionActive ? (
          <StorybookCard className="bg-olivelight p-6 text-center">
            <p className="text-sm font-extrabold text-bark">
              {t('web.join.already_active')}{' '}
              <Link href={route('members.index')} className="text-dusk underline underline-offset-4">
                {t('web.join.open_members_area')}
              </Link>
            </p>
          </StorybookCard>
        ) : null}

        <div className="mx-auto max-w-2xl">
          {waitlistMode ? (
            <StorybookCard variant="form" className="p-7 pt-9 sm:p-9 sm:pt-11">
              <h2 className="font-story text-2xl font-bold text-bark">{t('web.join.waitlist_title')}</h2>
              <p className="mt-2 text-sm font-semibold text-barksoft">
                {t('web.join.waitlist_body')}
              </p>
              {status === 'waitlist-pack-sent' ? (
                <p className="mt-4 rounded-2xl border border-[#E3D7C3] bg-olivelight px-4 py-3 text-sm font-extrabold text-bark">
                  {t('web.join.waitlist_sent')}
                </p>
              ) : null}

              <form className="mt-6 space-y-4" onSubmit={submitWaitlist}>
                <StorybookField
                  id="waitlist-email"
                  label={t('web.join.waitlist_email_label')}
                  type="email"
                  value={waitlist.data.email}
                  onChange={(event) => waitlist.setData('email', event.target.value)}
                  error={waitlist.errors.email}
                />
                <label className={`${formPanelClass} cursor-pointer`}>
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 rounded border border-[#E3D7C3] accent-olive"
                    checked={waitlist.data.consent}
                    onChange={(event) => waitlist.setData('consent', event.target.checked)}
                  />
                  <span className="text-xs font-semibold sm:text-sm">
                    {waitlistConsent || t('web.join.waitlist_consent')}
                  </span>
                </label>
                <InputError message={waitlist.errors.consent} className="mt-1" />
                <label className={`${formPanelClass} cursor-pointer border-dashed bg-parchment`}>
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 rounded border border-[#E3D7C3] accent-olive"
                    checked={waitlist.data.marketing_consent}
                    onChange={(event) => waitlist.setData('marketing_consent', event.target.checked)}
                  />
                  <span className="text-xs font-semibold text-barksoft sm:text-sm">
                    {marketingConsentText || t('web.join.waitlist_marketing')}
                  </span>
                </label>
                <StorybookButton type="submit" disabled={waitlist.processing} variant="amber" className="w-full py-3.5 text-base">
                  {t('web.join.waitlist_submit')}
                </StorybookButton>
              </form>
            </StorybookCard>
          ) : (
            <StorybookCard variant="form" className="p-7 pt-9 sm:p-9 sm:pt-11">
              <h2 className="font-story text-2xl font-bold text-bark">{t('web.join.checkout_title')}</h2>
              {!checkoutConfigured ? (
                <p className="mt-2 text-sm font-semibold text-barksoft">
                  {t('web.join.checkout_unavailable')}
                </p>
              ) : (
                <div className="mt-5 space-y-5">
                  <fieldset className="space-y-3">
                    <legend className="text-xs font-extrabold uppercase tracking-wider text-barksoft">
                      {t('web.join.selected_plan_legend')}
                    </legend>
                    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#E3D7C3] bg-parchment px-4 py-3 text-sm font-bold text-bark">
                      <input
                        type="radio"
                        name="interval"
                        className="accent-olive"
                        checked={interval === 'monthly'}
                        onChange={() => setInterval('monthly')}
                      />
                      <span>
                        {t('web.join.plan_monthly_option', {
                          amount: formatCentsForDisplay(monthlyCents, 'CAD'),
                        })}
                      </span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#E3D7C3] bg-amberglow/60 px-4 py-3 text-sm font-bold text-bark">
                      <input
                        type="radio"
                        name="interval"
                        className="accent-olive"
                        checked={interval === 'yearly'}
                        onChange={() => setInterval('yearly')}
                      />
                      <span>
                        {t('web.join.plan_yearly_option', {
                          amount: formatCentsForDisplay(yearlyCents, 'CAD'),
                        })}
                      </span>
                    </label>
                  </fieldset>

                  <p className="text-xs font-bold text-olivedeep">
                    {t('web.join.cad_billing_note')}
                  </p>

                  <StorybookButton type="button" onClick={startCheckout} variant="amber" className="w-full py-4 text-base">
                    {t('web.join.checkout_cta')}
                  </StorybookButton>
                  <p className="text-center text-xs font-semibold text-barksoft">
                    {t('web.join.checkout_safety_note')}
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
