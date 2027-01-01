import StorybookBadge from '@/Components/StorybookBadge';
import StorybookCard from '@/Components/StorybookCard';
import { useI18n } from '@/hooks/useI18n';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, Link } from '@inertiajs/react';

function renderWithToken(template, token, node) {
  const marker = `{${token}}`;
  const idx = template.indexOf(marker);
  if (idx === -1) {
    return template;
  }

  return (
    <>
      {template.slice(0, idx)}
      {node}
      {template.slice(idx + marker.length)}
    </>
  );
}

export default function Privacy() {
  const { locale, t } = useI18n();
  const showLegalNotice = locale !== 'en';

  return (
    <SiteLayout>
      <Head title={t('legal.privacy.head_title')} />

      <div className="mx-auto max-w-4xl space-y-6">
        <StorybookCard as="article" className="space-y-6 bg-white p-6 text-barksoft sm:p-10">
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

          <header className="space-y-3 border-b border-[#E3D7C3] pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <StorybookBadge tone="olive">{t('legal.privacy.badges.compliance')}</StorybookBadge>
              <StorybookBadge tone="amber" allowWrap>{t('legal.privacy.badges.effective')}</StorybookBadge>
            </div>
            <h1 className="font-story text-3xl font-bold text-bark sm:text-4xl">
              {t('legal.privacy.title')}
            </h1>
            <p className="text-base font-semibold leading-relaxed text-bark sm:text-lg">
              {t('legal.privacy.intro.before_brand')}
              <strong>The Light of the World</strong>
              {t('legal.privacy.intro.after_brand_before_site')}
              <a
                href="https://thelightoftheworldgospel.com/"
                className="font-bold text-dusk underline decoration-amberlamp decoration-2 underline-offset-2 hover:text-amberdeep"
              >
                https://thelightoftheworldgospel.com/
              </a>
              {t('legal.privacy.intro.after_site_before_package')}
              <code className="rounded bg-limestone px-1.5 py-0.5 text-sm font-bold text-bark">
                com.thelightoftheworldgospel.app
              </code>
              {t('legal.privacy.intro.after_package')}
            </p>
          </header>

          <section className="space-y-3 rounded-2xl border border-[#E3D7C3]/15 bg-limestone p-5">
            <h2 className="font-story text-xl font-bold text-bark">
              {t('legal.privacy.sections.overview.heading')}
            </h2>
            <p className="font-semibold leading-relaxed">
              {t('legal.privacy.sections.overview.body')}
            </p>
            <div className="grid grid-cols-1 gap-3 pt-1 text-sm font-bold text-bark sm:grid-cols-2">
              <div className="rounded-xl border border-bark/15 bg-parchment px-3.5 py-2.5">
                <span className="block text-[11px] uppercase tracking-wider text-barksoft">
                  {t('legal.privacy.sections.overview.card_app_label')}
                </span>
                The Light of the World
              </div>
              <div className="rounded-xl border border-bark/15 bg-parchment px-3.5 py-2.5">
                <span className="block text-[11px] uppercase tracking-wider text-barksoft">
                  {t('legal.privacy.sections.overview.card_contact_label')}
                </span>
                <a
                  href="mailto:Jonaszanini@gmail.com"
                  className="text-dusk underline decoration-amberlamp underline-offset-2 hover:text-amberdeep"
                >
                  Jonaszanini@gmail.com
                </a>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">
              {t('legal.privacy.sections.children.heading')}
            </h2>
            <p className="font-semibold leading-relaxed">
              {t('legal.privacy.sections.children.body_before_pipeda')}
              <strong>{t('legal.privacy.sections.children.pipeda_name')}</strong>
              {t('legal.privacy.sections.children.body_between')}
              <strong>{t('legal.privacy.sections.children.coppa_name')}</strong>
              {t('legal.privacy.sections.children.body_after')}
            </p>
            <ul className="ml-5 list-disc space-y-2 font-semibold leading-relaxed">
              <li>
                {renderWithToken(
                  t('legal.privacy.sections.children.bullet_no_ads'),
                  'not',
                  <strong>{t('legal.privacy.sections.children.not_word')}</strong>,
                )}
              </li>
              <li>
                {renderWithToken(
                  t('legal.privacy.sections.children.bullet_no_collect'),
                  'not',
                  <strong>{t('legal.privacy.sections.children.not_word')}</strong>,
                )}
              </li>
              <li>
                {renderWithToken(
                  t('legal.privacy.sections.children.bullet_no_accounts'),
                  'not',
                  <strong>{t('legal.privacy.sections.children.not_word')}</strong>,
                )}
              </li>
              <li>
                {t('legal.privacy.sections.children.bullet_gate_before')}
                <strong>{t('legal.privacy.sections.children.bullet_gate_strong')}</strong>
                {t('legal.privacy.sections.children.bullet_gate_after')}
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">
              {t('legal.privacy.sections.collect.heading')}
            </h2>
            <p className="font-semibold leading-relaxed">
              {t('legal.privacy.sections.collect.intro')}
            </p>
            <ul className="ml-5 list-disc space-y-2 font-semibold leading-relaxed">
              <li>
                <strong className="text-bark">
                  {t('legal.privacy.sections.collect.adult_label')}
                </strong>
                {t('legal.privacy.sections.collect.adult_before_google')}
                <strong>{t('legal.privacy.sections.collect.adult_google_strong')}</strong>
                {t('legal.privacy.sections.collect.adult_before_scopes')}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">openid</code>,{' '}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">email</code>
                {t('legal.privacy.sections.collect.adult_scopes_and')}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">profile</code>
                {t('legal.privacy.sections.collect.adult_after_scopes_before_not1')}
                <strong>{t('legal.privacy.sections.collect.adult_not_strong')}</strong>
                {t('legal.privacy.sections.collect.adult_after_not1_before_not2')}
                <strong>{t('legal.privacy.sections.collect.adult_not_strong')}</strong>
                {t('legal.privacy.sections.collect.adult_after_not2')}
              </li>
              <li>
                <strong className="text-bark">
                  {t('legal.privacy.sections.collect.subscription_label')}
                </strong>
                {t('legal.privacy.sections.collect.subscription_before_stripe')}
                <strong>{t('legal.privacy.sections.collect.subscription_stripe_strong')}</strong>
                {t('legal.privacy.sections.collect.subscription_after_stripe')}
              </li>
              <li>
                <strong className="text-bark">
                  {t('legal.privacy.sections.collect.local_label')}
                </strong>
                {t('legal.privacy.sections.collect.local_before_code')}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">localStorage</code>
                {t('legal.privacy.sections.collect.local_after_code')}
              </li>
              <li>
                <strong className="text-bark">
                  {t('legal.privacy.sections.collect.locale_label')}
                </strong>
                {t('legal.privacy.sections.collect.locale_body_before_cookie')}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">lotw_locale</code>
                {t('legal.privacy.sections.collect.locale_body_between')}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">localStorage</code>
                {t('legal.privacy.sections.collect.locale_body_after')}
              </li>
              <li>
                <strong className="text-bark">
                  {t('legal.privacy.sections.collect.contact_label')}
                </strong>
                {t('legal.privacy.sections.collect.contact_body')}
              </li>
              <li>
                <strong className="text-bark">
                  {t('legal.privacy.sections.collect.cookies_label')}
                </strong>
                {t('legal.privacy.sections.collect.cookies_before_not')}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">lotw_locale</code>
                {t('legal.privacy.sections.collect.cookies_mid_not')}
                <strong>{t('legal.privacy.sections.collect.cookies_not_strong')}</strong>
                {t('legal.privacy.sections.collect.cookies_after_not')}
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">
              {t('legal.privacy.sections.use.heading')}
            </h2>
            <ul className="ml-5 list-disc space-y-2 font-semibold leading-relaxed">
              <li>{t('legal.privacy.sections.use.bullet_1')}</li>
              <li>{t('legal.privacy.sections.use.bullet_2')}</li>
              <li>{t('legal.privacy.sections.use.bullet_3')}</li>
              <li>{t('legal.privacy.sections.use.bullet_4')}</li>
              <li>{t('legal.privacy.sections.use.bullet_5')}</li>
              <li>{t('legal.privacy.sections.use.bullet_6')}</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">
              {t('legal.privacy.sections.sharing.heading')}
            </h2>
            <p className="font-semibold leading-relaxed">
              {renderWithToken(
                t('legal.privacy.sections.sharing.intro'),
                'not',
                <strong>{t('legal.privacy.sections.sharing.intro_not_strong')}</strong>,
              )}
            </p>
            <ul className="ml-5 list-disc space-y-2 font-semibold leading-relaxed">
              <li>
                <strong className="text-bark">
                  {t('legal.privacy.sections.sharing.hostinger_label')}
                </strong>
                {t('legal.privacy.sections.sharing.hostinger_body')}
              </li>
              <li>
                <strong className="text-bark">
                  {t('legal.privacy.sections.sharing.stripe_label')}
                </strong>
                {t('legal.privacy.sections.sharing.stripe_body')}
              </li>
              <li>
                <strong className="text-bark">
                  {t('legal.privacy.sections.sharing.resend_label')}
                </strong>
                {t('legal.privacy.sections.sharing.resend_body')}
              </li>
              <li>
                <strong className="text-bark">
                  {t('legal.privacy.sections.sharing.google_label')}
                </strong>
                {t('legal.privacy.sections.sharing.google_before_scopes')}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">openid</code>,{' '}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">email</code>
                {t('legal.privacy.sections.sharing.google_scopes_and')}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">profile</code>
                {t('legal.privacy.sections.sharing.google_after_scopes')}
              </li>
              <li>
                <strong className="text-bark">
                  {t('legal.privacy.sections.sharing.youtube_label')}
                </strong>
                {t('legal.privacy.sections.sharing.youtube_before_facade')}
                <strong>{t('legal.privacy.sections.sharing.youtube_facade_strong')}</strong>
                {t('legal.privacy.sections.sharing.youtube_between_facade_domain')}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">
                  youtube-nocookie.com
                </code>
                {t('legal.privacy.sections.sharing.youtube_between_domain_rel')}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">rel=0</code>
                {t('legal.privacy.sections.sharing.youtube_between_rel_adid')}
                <code className="rounded bg-limestone px-1.5 py-0.5 text-bark">AD_ID</code>
                {t('legal.privacy.sections.sharing.youtube_after_adid')}
              </li>
            </ul>
            <p className="rounded-xl border border-olive/30 bg-olivelight px-4 py-3 text-sm font-bold text-bark">
              {t('legal.privacy.sections.sharing.callout')}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">
              {t('legal.privacy.sections.security.heading')}
            </h2>
            <p className="font-semibold leading-relaxed">
              {t('legal.privacy.sections.security.body_1')}
            </p>
            <p className="font-semibold leading-relaxed">
              {t('legal.privacy.sections.security.body_2')}
            </p>
          </section>

          <section className="space-y-3 rounded-2xl border-2 border-olive/30 bg-olivelight p-5">
            <h2 className="font-story text-xl font-bold text-bark">
              {t('legal.privacy.sections.rights.heading')}
            </h2>
            <p className="font-semibold leading-relaxed text-bark">
              {t('legal.privacy.sections.rights.body_1')}
            </p>
            <p className="font-semibold leading-relaxed text-bark">
              {t('legal.privacy.sections.rights.body_2_before_link')}
              <Link
                href={route('account.delete.show')}
                className="font-extrabold text-dusk underline decoration-amberlamp decoration-2 underline-offset-2 hover:text-amberdeep"
              >
                {t('legal.privacy.sections.rights.body_2_link')}
              </Link>
              {t('legal.privacy.sections.rights.body_2_between')}
              <strong>{t('legal.privacy.sections.rights.body_2_parents_strong')}</strong>
              {t('legal.privacy.sections.rights.body_2_after')}
            </p>
            <p className="font-semibold leading-relaxed text-bark">
              {t('legal.privacy.sections.rights.body_3_before_email')}
              <a
                href="mailto:Jonaszanini@gmail.com?subject=Privacy%20%2F%20Data%20Deletion%20Request"
                className="font-extrabold text-dusk underline decoration-amberlamp decoration-2 underline-offset-2 hover:text-amberdeep"
              >
                Jonaszanini@gmail.com
              </a>
              {t('legal.privacy.sections.rights.body_3_between')}
              <strong>{t('legal.privacy.sections.rights.body_3_days_strong')}</strong>
              {t('legal.privacy.sections.rights.body_3_after')}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">
              {t('legal.privacy.sections.changes.heading')}
            </h2>
            <p className="font-semibold leading-relaxed">
              {t('legal.privacy.sections.changes.body')}
            </p>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E3D7C3] pt-5 text-xs font-bold text-barksoft">
            <span>{t('legal.privacy.footer.effective')}</span>
            <Link
              href={route('contact.create')}
              className="text-dusk underline decoration-amberlamp underline-offset-2 hover:text-amberdeep"
            >
              {t('legal.privacy.footer.contact_link')}
            </Link>
          </footer>
        </StorybookCard>
      </div>
    </SiteLayout>
  );
}
