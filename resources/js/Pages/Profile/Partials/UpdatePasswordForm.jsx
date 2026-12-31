import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { useForm, usePage } from '@inertiajs/react';
import { useRef } from 'react';

export default function UpdatePasswordForm({ className = '' }) {
  const { auth } = usePage().props;
  const hasPassword = auth?.user?.hasPassword !== false;
  const passwordInput = useRef();
  const currentPasswordInput = useRef();

  const {
    data,
    setData,
    errors,
    put,
    reset,
    processing,
    recentlySuccessful,
  } = useForm({
    current_password: '',
    password: '',
    password_confirmation: '',
  });

  const updatePassword = (event) => {
    event.preventDefault();

    put(route('password.update'), {
      preserveScroll: true,
      onSuccess: () => reset(),
      onError: (validationErrors) => {
        if (validationErrors.password) {
          reset('password', 'password_confirmation');
          passwordInput.current?.focus();
        }
        if (validationErrors.current_password) {
          reset('current_password');
          currentPasswordInput.current?.focus();
        }
      },
    });
  };

  return (
    <section className={className}>
      <header>
        <h2 className="font-story text-xl font-bold text-bark">
          {hasPassword ? 'Update Password' : 'Set Password'}
        </h2>
        <p className="mt-1 text-sm font-semibold text-barksoft">
          {hasPassword
            ? 'Ensure your account uses a long, random password to stay secure.'
            : 'Add a password to your account so you can also sign in with email and password or unlink Google.'}
        </p>
      </header>

      <form onSubmit={updatePassword} className="mt-6 space-y-5">
        {hasPassword ? (
          <div>
            <InputLabel htmlFor="current_password" value="Current Password" />
            <TextInput
              id="current_password"
              ref={currentPasswordInput}
              value={data.current_password}
              onChange={(event) => setData('current_password', event.target.value)}
              type="password"
              className="mt-1 block w-full"
              autoComplete="current-password"
            />
            <InputError message={errors.current_password} className="mt-1.5" />
          </div>
        ) : null}

        <div>
          <InputLabel htmlFor="password" value="New Password" />
          <TextInput
            id="password"
            ref={passwordInput}
            value={data.password}
            onChange={(event) => setData('password', event.target.value)}
            type="password"
            className="mt-1 block w-full"
            autoComplete="new-password"
          />
          <InputError message={errors.password} className="mt-1.5" />
        </div>

        <div>
          <InputLabel htmlFor="password_confirmation" value="Confirm Password" />
          <TextInput
            id="password_confirmation"
            value={data.password_confirmation}
            onChange={(event) => setData('password_confirmation', event.target.value)}
            type="password"
            className="mt-1 block w-full"
            autoComplete="new-password"
          />
          <InputError message={errors.password_confirmation} className="mt-1.5" />
        </div>

        <div className="flex items-center gap-4">
          <PrimaryButton disabled={processing}>
            {hasPassword ? 'Update password' : 'Set password'}
          </PrimaryButton>

          <Transition
            show={recentlySuccessful}
            enter="transition ease-in-out"
            enterFrom="opacity-0"
            leave="transition ease-in-out"
            leaveTo="opacity-0"
          >
            <p className="text-sm font-extrabold text-olive">Saved!</p>
          </Transition>
        </div>
      </form>
    </section>
  );
}
