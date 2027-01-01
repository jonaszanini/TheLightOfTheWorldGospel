import InputError from '@/Components/InputError';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import SiteLayout from '@/Layouts/SiteLayout';
import { formPanelClass } from '@/lib/formControls';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Download, Heart, Sparkles } from 'lucide-react';

const THEMES = [
  { code: 'L01', labelKey: 'web.heart_peace.theme_l01' },
  { code: 'L02', labelKey: 'web.heart_peace.theme_l02' },
  { code: 'L03', labelKey: 'web.heart_peace.theme_l03' },
  { code: 'L04', labelKey: 'web.heart_peace.theme_l04' },
  { code: 'L05', labelKey: 'web.heart_peace.theme_l05' },
];

export default function Bonus({
  pdfReady,
  downloadUrl,
  newsletterConsent,
  newsletterMarketingText,
}) {
  const { t } = useI18n();
  const { flash } = usePage().props;
  const status = flash?.status;

  const newsletter = useForm({
    email: '',
    consent: false,
    marketing_consent: false,
  });

  const submitNewsletter = (event) => {
    event.preventDefault();
    newsletter.post(route('heart-peace-k4r.newsletter'));
  };

  return (
    <SiteLayout>
      <Head title={t('web.heart_peace.head_title')} />

      <div className="mx-auto w-full max-w-xl space-y-6 py-4">
        <div className="text-center">
          <StorybookBadge tone="amber" className="gap-1.5">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            {t('web.heart_peace.badge')}
          </StorybookBadge>
          <h1 className="mt-4 font-story text-3xl font-bold leading-tight text-bark sm:text-4xl">
            {t('web.heart_peace.title')}
          </h1>
          <p className="mt-3 text-sm font-semibold leading-relaxed text-barksoft sm:text-base">
            {t('web.heart_peace.subtitle')}
          </p>
        </div>

        <StorybookCard className="bg-white p-6 sm:p-8">
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E3D7C3] bg-olivelight">
              <Heart className="h-5 w-5 text-olive" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-story text-xl font-bold text-bark">{t('web.heart_peace.inside_title')}</h2>
              <p className="mt-1.5 text-sm font-semibold text-barksoft">
                {t('web.heart_peace.inside_body')}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {THEMES.map((theme) => (
                  <li
                    key={theme.code}
                    className="rounded-full border border-[#E3D7C3] bg-limestone px-3 py-1 text-xs font-extrabold text-bark"
                  >
                    {theme.code}: {t(theme.labelKey)}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {pdfReady ? (
            <div className="mt-8">
              <a
                href={downloadUrl}
                className="storybook-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-amberlamp px-6 py-4 text-base font-extrabold text-bark hover:bg-amberdeep"
              >
                <Download className="h-5 w-5" aria-hidden="true" />
                {t('web.heart_peace.download_pdf')}
              </a>
              <p className="mt-3 text-center text-xs font-bold text-barksoft">
                {t('web.heart_peace.file_label')}
              </p>
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border-2 border-dashed border-amberdeep bg-limestone px-4 py-6 text-center">
              <p className="font-story text-lg font-bold text-bark">{t('web.heart_peace.preparing_title')}</p>
              <p className="mt-2 text-sm font-semibold text-barksoft">
                {t('web.heart_peace.preparing_body')}
              </p>
            </div>
          )}
        </StorybookCard>

        <StorybookCard variant="form" className="p-6 pt-8 sm:p-8 sm:pt-10">
          <h2 className="font-story text-xl font-bold text-bark">{t('web.heart_peace.newsletter_title')}</h2>
          <p className="mt-2 text-sm font-semibold text-barksoft">
            {t('web.heart_peace.newsletter_body')}
          </p>

          {status === 'newsletter-saved' ? (
            <p className="mt-4 rounded-2xl border border-[#E3D7C3] bg-olivelight px-4 py-3 text-sm font-extrabold text-bark">
              {t('web.heart_peace.newsletter_saved')}
            </p>
          ) : null}

          <form className="mt-6 space-y-4" onSubmit={submitNewsletter}>
            <StorybookField
              id="heart-peace-email"
              label={t('web.heart_peace.newsletter_email_label')}
              type="email"
              value={newsletter.data.email}
              onChange={(event) => newsletter.setData('email', event.target.value)}
              error={newsletter.errors.email}
              autoComplete="email"
            />
            <label className={`${formPanelClass} cursor-pointer`}>
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border border-[#E3D7C3] accent-olive"
                checked={newsletter.data.consent}
                onChange={(event) => newsletter.setData('consent', event.target.checked)}
              />
              <span className="text-xs font-semibold sm:text-sm">
                {newsletterConsent || t('web.heart_peace.newsletter_consent')}
              </span>
            </label>
            <InputError message={newsletter.errors.consent} className="mt-1" />
            <label className={`${formPanelClass} cursor-pointer border-dashed bg-parchment`}>
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 rounded border border-[#E3D7C3] accent-olive"
                checked={newsletter.data.marketing_consent}
                onChange={(event) => newsletter.setData('marketing_consent', event.target.checked)}
              />
              <span className="text-xs font-semibold text-barksoft sm:text-sm">
                {newsletterMarketingText || t('web.heart_peace.newsletter_marketing')}
              </span>
            </label>
            <StorybookButton type="submit" disabled={newsletter.processing} variant="dusk" className="w-full py-3">
              {t('web.heart_peace.newsletter_submit')}
            </StorybookButton>
          </form>
        </StorybookCard>

        <p className="text-center text-xs font-semibold text-barksoft">
          <Link href={route('privacy')} className="text-dusk underline underline-offset-2">
            {t('web.heart_peace.privacy_link')}
          </Link>
          {' · '}
          {t('web.heart_peace.footer_note')}
        </p>
      </div>
    </SiteLayout>
  );
}
