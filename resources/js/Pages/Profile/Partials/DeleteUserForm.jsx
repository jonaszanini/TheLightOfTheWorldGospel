import DangerButton from '@/Components/DangerButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { useForm, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';

export default function DeleteUserForm({ className = '' }) {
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
        <h2 className="font-story text-xl font-bold text-bark">Delete Account</h2>
        <p className="mt-1 text-sm font-semibold text-barksoft">
          Once your account is deleted, all of its resources and data will be permanently deleted. Before deleting your account, please download any printables or information you wish to retain.
        </p>
      </header>

      <DangerButton onClick={confirmUserDeletion}>Delete Account</DangerButton>

      <Modal show={confirmingUserDeletion} onClose={closeModal}>
        <form onSubmit={deleteUser} className="space-y-5 p-6 sm:p-8">
          <div>
            <h2 className="font-story text-2xl font-bold text-bark">
              Are you sure you want to delete your account?
            </h2>
            <p className="mt-2 text-sm font-semibold text-barksoft">
              {hasPassword
                ? 'Please enter your password to confirm you would like to permanently delete your adult account and revoke all active sessions.'
                : 'Type DELETE below to permanently delete your Google-linked adult account and revoke all active sessions.'}
            </p>
          </div>

          {hasPassword ? (
            <div>
              <InputLabel htmlFor="delete_password" value="Password" className="sr-only" />
              <TextInput
                id="delete_password"
                type="password"
                name="password"
                ref={passwordInput}
                value={data.password}
                onChange={(event) => setData('password', event.target.value)}
                className="block w-full"
                isFocused
                placeholder="Enter your password"
              />
              <InputError message={errors.password} className="mt-1.5" />
            </div>
          ) : (
            <div>
              <InputLabel htmlFor="delete_confirm_text" value="Type DELETE to confirm" className="sr-only" />
              <TextInput
                id="delete_confirm_text"
                type="text"
                name="confirm_text"
                ref={passwordInput}
                value={data.confirm_text}
                onChange={(event) => setData('confirm_text', event.target.value)}
                className="block w-full"
                isFocused
                placeholder="Type DELETE"
              />
              <InputError message={errors.confirm_text} className="mt-1.5" />
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3">
            <SecondaryButton onClick={closeModal}>Cancel</SecondaryButton>
            <DangerButton disabled={processing}>Delete Account</DangerButton>
          </div>
        </form>
      </Modal>
    </section>
  );
}
