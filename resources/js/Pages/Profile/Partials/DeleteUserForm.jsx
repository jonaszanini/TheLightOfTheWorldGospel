import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { useI18n } from '@/hooks/useI18n';
import { useForm, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';

export default function DeleteUserForm({ className = '' }) {
  const { t } = useI18n();
  const { auth } = usePage().props;
  const hasPassword = auth?.user?.hasPassword !== false;
  const [confirmingUserDeletion, setConfirmingUserDeletion] = useState(false);
  const passwordInput = useRef();

  const {
    data,
    setData,
    post,
    processing,
    reset,
    errors,
    clearErrors,
  } = useForm({
    password: '',
    confirm_text: '',
  });

  const confirmUserDeletion = () => {
    setConfirmingUserDeletion(true);
  };

  const deleteUser = (event) => {
    event.preventDefault();

    post(route('account.delete.destroy'), {
      preserveScroll: true,
      onSuccess: () => closeModal(),
      onError: () => passwordInput.current?.focus(),
      onFinish: () => reset(),
    });
  };

  const closeModal = () => {
    setConfirmingUserDeletion(false);
    clearErrors();
    reset();
  };

  return (
    <section className={`space-y-5 ${className}`}>
      <header>
        <h2 className="font-story text-xl font-bold text-bark">{t('auth.profile.delete_title')}</h2>
        <p className="mt-1 text-sm font-semibold text-barksoft">
          {t('auth.profile.delete_subtitle')}
        </p>
      </header>

      <DangerButton onClick={confirmUserDeletion}>{t('auth.profile.delete_btn')}</DangerButton>

      <Modal show={confirmingUserDeletion} onClose={closeModal}>
        <form onSubmit={deleteUser} className="space-y-5 p-6 sm:p-8">
          <div>
            <h2 className="font-story text-2xl font-bold text-bark">
              {t('auth.profile.delete_modal_title')}
            </h2>
            <p className="mt-2 text-sm font-semibold text-barksoft">
              {hasPassword
                ? t('auth.profile.delete_modal_password_desc')
                : t('auth.profile.delete_modal_keyword_desc')}
            </p>
          </div>

          {hasPassword ? (
            <div>
              <InputLabel htmlFor="delete_password" value={t('auth.profile.delete_password_label')} className="sr-only" />
              <TextInput
                id="delete_password"
                type="password"
                name="password"
                ref={passwordInput}
                value={data.password}
                onChange={(event) => setData('password', event.target.value)}
                className="block w-full"
                isFocused
                placeholder={t('auth.profile.delete_password_placeholder')}
              />
              <InputError message={errors.password} className="mt-1.5" />
            </div>
          ) : (
            <div>
              <InputLabel htmlFor="delete_confirm_text" value={t('auth.profile.delete_keyword_label')} className="sr-only" />
              <TextInput
                id="delete_confirm_text"
                type="text"
                name="confirm_text"
                ref={passwordInput}
                value={data.confirm_text}
                onChange={(event) => setData('confirm_text', event.target.value)}
                className="block w-full"
                isFocused
                placeholder={t('auth.profile.delete_keyword_placeholder')}
              />
              <InputError message={errors.confirm_text} className="mt-1.5" />
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3">
            <SecondaryButton onClick={closeModal}>{t('auth.profile.cancel')}</SecondaryButton>
            <DangerButton disabled={processing}>{t('auth.profile.delete_btn')}</DangerButton>
          </div>
        </form>
      </Modal>
    </section>
  );
}
