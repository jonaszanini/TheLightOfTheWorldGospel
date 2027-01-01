import GoogleAuthButton from '@/Components/GoogleAuthButton';
import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { formControlClass, formLabelClass, formPanelClass } from '@/lib/formControls';
import { useI18n } from '@/hooks/useI18n';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

export default function Register() {
  const { t } = useI18n();
  const { googleAuth } = usePage().props;
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    country: 'CA',
    adult_acknowledgement: false,
  });

  const submit = (event) => {
    event.preventDefault();
    post(route('register'), {
      onFinish: () => reset('password', 'password_confirmation'),
    });
  };

  return (
    <AuthStorybookLayout
      footer={
        <p>
          {t('auth.register.footer_prefix')}{' '}
          <Link href={route('login')} className="font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep">
            {t('auth.register.footer_link')}
          </Link>
        </p>
      }
    >
      <Head title={t('auth.register.head_title')}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard variant="form" className="mx-auto w-full max-w-md p-7 pt-9 sm:p-8 sm:pt-10">
        <h1 className="font-story text-2xl font-bold text-bark sm:text-3xl">
          {t('auth.register.title')}
        </h1>
        <p className="mt-2 text-sm font-semibold text-barksoft">
          {t('auth.register.subtitle')}
        </p>

        <form className="mt-6 space-y-4" onSubmit={submit}>
          <StorybookField
            id="name"
            label={t('auth.register.name_label')}
            autoComplete="name"
            value={data.name}
            onChange={(event) => setData('name', event.target.value)}
            error={errors.name}
          />

          <StorybookField
            id="email"
            label={t('auth.register.email_label')}
            type="email"
            autoComplete="username"
            value={data.email}
            onChange={(event) => setData('email', event.target.value)}
            error={errors.email}
          />

          <div>
            <label htmlFor="country" className={formLabelClass}>
              {t('auth.register.country_label')}
            </label>
            <select
              id="country"
              className={formControlClass}
              value={data.country}
              onChange={(event) => setData('country', event.target.value)}
            >
              <option value="CA">{t('auth.register.country_ca')}</option>
              <option value="US">{t('auth.register.country_us')}</option>
            </select>
          </div>

          <StorybookField
            id="password"
            label={t('auth.register.password_label')}
            type="password"
            autoComplete="new-password"
            value={data.password}
            onChange={(event) => setData('password', event.target.value)}
            error={errors.password}
          />

          <StorybookField
            id="password_confirmation"
            label={t('auth.register.confirm_password_label')}
            type="password"
            autoComplete="new-password"
            value={data.password_confirmation}
            onChange={(event) => setData('password_confirmation', event.target.value)}
            error={errors.password_confirmation}
          />

          <label className={`${formPanelClass} cursor-pointer`}>
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded border border-[#E3D7C3] accent-olive"
              checked={data.adult_acknowledgement}
              onChange={(event) => setData('adult_acknowledgement', event.target.checked)}
            />
            <span className="text-xs font-semibold sm:text-sm">
              {t('auth.register.adult_ack')}
            </span>
          </label>
          <InputError message={errors.adult_acknowledgement} />

          <StorybookButton type="submit" disabled={processing} variant="amber" className="w-full py-3.5 text-base">
            {t('auth.register.submit')}
          </StorybookButton>
        </form>

        {googleAuth?.enabled && googleAuth?.webClientId ? (
          <div className="mt-5 space-y-3 border-t border-[#E3D7C3] pt-5">
            <p className="text-center text-xs font-extrabold uppercase tracking-wider text-barksoft">
              {t('auth.register.or_sign_up_with')}
            </p>
            <GoogleAuthButton
              label={t('auth.register.google_button')}
              parentConfirmation={data.adult_acknowledgement}
            />
          </div>
        ) : null}
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
