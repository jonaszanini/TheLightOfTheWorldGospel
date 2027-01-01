import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link, usePage } from '@inertiajs/react';

export default function DeleteInstructions() {
  const { t } = useI18n();
  const { auth } = usePage().props;

  return (
    <SiteLayout>
      <Head title={t('auth.delete_instructions.head_title')} />

      <div className="mx-auto max-w-3xl space-y-6">
        <StorybookCard as="article" className="space-y-6 bg-white p-6 text-barksoft sm:p-10">
          <header className="space-y-3 border-b border-[#E3D7C3] pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <StorybookBadge tone="olive">{t('auth.delete_instructions.badge_self_service')}</StorybookBadge>
              <StorybookBadge tone="amber">{t('auth.delete_instructions.badge_compliance')}</StorybookBadge>
            </div>
            <h1 className="font-story text-3xl font-bold text-bark sm:text-4xl">
              {t('auth.delete_instructions.title')}
            </h1>
            <p className="text-base font-semibold leading-relaxed text-bark">
              {t('auth.delete_instructions.intro')}
            </p>
          </header>

          <section className="space-y-3 rounded-2xl border border-[#E3D7C3]/15 bg-limestone p-5">
            <h2 className="font-story text-xl font-bold text-bark">{t('auth.delete_instructions.option_1_title')}</h2>
            <ol className="ml-5 list-decimal space-y-2 font-semibold leading-relaxed">
              <li>{t('auth.delete_instructions.option_1_step_1')}</li>
              <li>{t('auth.delete_instructions.option_1_step_2')}</li>
              <li>
                {t('auth.delete_instructions.option_1_step_3_prefix')}{' '}
                <code className="rounded bg-parchment px-1.5 py-0.5 text-bark">DELETE</code>{' '}
                {t('auth.delete_instructions.option_1_step_3_suffix')}
              </li>
            </ol>
            <div className="pt-2">
              {auth?.user ? (
                <StorybookButton href={route('profile.edit')} variant="amber" className="px-5 py-2.5 text-sm">
                  {t('auth.delete_instructions.go_to_profile')}
                </StorybookButton>
              ) : (
                <StorybookButton href={route('login')} variant="dusk" className="px-5 py-2.5 text-sm">
                  {t('auth.delete_instructions.parent_sign_in')}
                </StorybookButton>
              )}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-story text-xl font-bold text-dusk">{t('auth.delete_instructions.option_2_title')}</h2>
            <p className="font-semibold leading-relaxed">
              {t('auth.delete_instructions.option_2_prefix')}{' '}
              <a
                href="mailto:Jonaszanini@gmail.com?subject=Account%20Deletion%20Request"
                className="font-extrabold text-dusk underline decoration-amberlamp decoration-2 underline-offset-2 hover:text-amberdeep"
              >
                Jonaszanini@gmail.com
              </a>{' '}
              {t('auth.delete_instructions.option_2_suffix')}
            </p>
          </section>

          <section className="space-y-2 rounded-2xl border-2 border-olive/30 bg-olivelight p-5">
            <h2 className="font-story text-lg font-bold text-bark">{t('auth.delete_instructions.what_deleted_title')}</h2>
            <ul className="ml-5 list-disc space-y-1.5 text-sm font-semibold text-bark">
              <li>{t('auth.delete_instructions.what_deleted_1')}</li>
              <li>{t('auth.delete_instructions.what_deleted_2')}</li>
              <li>{t('auth.delete_instructions.what_deleted_3')}</li>
              <li>{t('auth.delete_instructions.what_deleted_4')}</li>
            </ul>
          </section>

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E3D7C3] pt-4 text-xs font-bold text-barksoft">
            <Link href={route('privacy')} className="text-dusk underline underline-offset-2 hover:text-amberdeep">
              {t('auth.delete_instructions.privacy_link')}
            </Link>
            <span>The Light of the World (com.thelightoftheworldgospel.app)</span>
          </footer>
        </StorybookCard>
      </div>
    </SiteLayout>
  );
}
