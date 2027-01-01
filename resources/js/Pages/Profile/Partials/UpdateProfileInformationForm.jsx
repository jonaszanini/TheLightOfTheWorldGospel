import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { useI18n } from '@/hooks/useI18n';
import { Transition } from '@headlessui/react';
import { Link, useForm, usePage } from '@inertiajs/react';

export default function UpdateProfileInformation({
  mustVerifyEmail,
  status,
  className = '',
}) {
  const { t } = useI18n();
  const user = usePage().props.auth.user;

  const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
    name: user.name,
    email: user.email,
  });

  const submit = (event) => {
    event.preventDefault();
    patch(route('profile.update'));
  };

  return (
    <section className={className}>
      <header>
        <h2 className="font-story text-xl font-bold text-bark">{t('auth.profile.info_title')}</h2>
        <p className="mt-1 text-sm font-semibold text-barksoft">
          {t('auth.profile.info_subtitle')}
        </p>
      </header>

      <form onSubmit={submit} className="mt-6 space-y-5">
        <div>
          <InputLabel htmlFor="name" value={t('auth.profile.name_label')} />
          <TextInput
            id="name"
            className="mt-1 block w-full"
            value={data.name}
            onChange={(event) => setData('name', event.target.value)}
            required
            isFocused
            autoComplete="name"
          />
          <InputError className="mt-1.5" message={errors.name} />
        </div>

        <div>
          <InputLabel htmlFor="email" value={t('auth.profile.email_label')} />
          <TextInput
            id="email"
            type="email"
            className="mt-1 block w-full"
            value={data.email}
            onChange={(event) => setData('email', event.target.value)}
            required
            autoComplete="username"
          />
          <InputError className="mt-1.5" message={errors.email} />
        </div>

        {mustVerifyEmail && user.email_verified_at === null ? (
          <div className="rounded-2xl border border-[#E3D7C3] bg-amberglow/60 p-4 text-sm font-semibold text-bark">
            <p>
              {t('auth.profile.unverified_notice')}{' '}
              <Link
                href={route('verification.send')}
                method="post"
                as="button"
                className="font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep"
              >
                {t('auth.profile.resend_verification')}
              </Link>
            </p>

            {status === 'verification-link-sent' ? (
              <div className="mt-2 font-extrabold text-olivedeep">
                {t('auth.profile.verification_sent')}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex items-center gap-4">
          <PrimaryButton disabled={processing}>{t('auth.profile.save_changes')}</PrimaryButton>

          <Transition
            show={recentlySuccessful}
            enter="transition ease-in-out"
            enterFrom="opacity-0"
            leave="transition ease-in-out"
            leaveTo="opacity-0"
          >
            <p className="text-sm font-extrabold text-olivedeep">{t('auth.profile.saved')}</p>
          </Transition>
        </div>
      </form>
    </section>
  );
}
