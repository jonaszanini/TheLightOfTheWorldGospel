import StorybookBadge from '@/Components/StorybookBadge';
import StorybookCard from '@/Components/StorybookCard';
import { useI18n } from '@/hooks/useI18n';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head } from '@inertiajs/react';

const prose =
  'space-y-5 text-barksoft font-semibold leading-relaxed [&_h1]:font-story [&_h1]:text-3xl sm:[&_h1]:text-4xl [&_h1]:font-bold [&_h1]:text-bark [&_h2]:font-story [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-bark [&_h2]:pt-2 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2 [&_strong]:text-bark';

export default function Terms() {
  const { locale, t } = useI18n();
  const showLegalNotice = locale !== 'en';

  return (
    <SiteLayout>
      <Head title={t('legal.terms.head_title')} />

      <div className="mx-auto max-w-4xl space-y-6">
        <StorybookCard as="article" className={`bg-white p-7 sm:p-10 ${prose}`}>
          {showLegalNotice && (
            <div
              role="note"
              className="rounded-2xl border border-amberlamp/40 bg-[#FFF8E8] px-4 py-3 text-sm font-semibold leading-relaxed text-bark"
            >
              <span className="mr-2 inline-block rounded-full bg-amberlamp/20 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-bark">
                {t('legal.translation_notice.badge')}
              </span>
              {t('legal.translation_notice.body')}
            </div>
          )}

          <StorybookBadge tone="amber" allowWrap>{t('legal.terms.badge')}</StorybookBadge>
          <h1>{t('legal.terms.title')}</h1>
          <p className="text-base text-bark sm:text-lg">{t('legal.terms.intro')}</p>

          <h2>{t('legal.terms.sections.who.heading')}</h2>
          <p>{t('legal.terms.sections.who.body')}</p>

          <h2>{t('legal.terms.sections.content.heading')}</h2>
          <p>{t('legal.terms.sections.content.body')}</p>

          <h2>{t('legal.terms.sections.acceptable.heading')}</h2>
          <p>{t('legal.terms.sections.acceptable.body')}</p>

          <h2>{t('legal.terms.sections.subscriptions.heading')}</h2>
          <p>{t('legal.terms.sections.subscriptions.body')}</p>

          <h2>{t('legal.terms.sections.disclaimer.heading')}</h2>
          <p>{t('legal.terms.sections.disclaimer.body')}</p>

          <h2>{t('legal.terms.sections.contact.heading')}</h2>
          <p>{t('legal.terms.sections.contact.body')}</p>

          <p className="border-t border-sanddark pt-4 text-xs font-bold text-barksoft">
            {t('legal.terms.effective')}
          </p>
        </StorybookCard>
      </div>
    </SiteLayout>
  );
}
