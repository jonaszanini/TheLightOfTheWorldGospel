import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { Link, useForm, usePage } from '@inertiajs/react';

export default function UpdateProfileInformation({
  mustVerifyEmail,
  status,
  className = '',
}) {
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
        <h2 className="font-story text-xl font-bold text-bark">Profile Information</h2>
        <p className="mt-1 text-sm font-semibold text-barksoft">
          Update your adult account&apos;s name and email address.
        </p>
      </header>

      <form onSubmit={submit} className="mt-6 space-y-5">
        <div>
          <InputLabel htmlFor="name" value="Name" />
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
          <InputLabel htmlFor="email" value="Email" />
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
          <div className="rounded-2xl border-2 border-bark bg-amberglow/60 p-4 text-sm font-semibold text-bark">
            <p>
              Your email address is unverified.{' '}
              <Link
                href={route('verification.send')}
                method="post"
                as="button"
                className="font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep"
              >
                Click here to re-send the verification email.
              </Link>
            </p>

            {status === 'verification-link-sent' ? (
              <div className="mt-2 font-extrabold text-olive">
                A new verification link has been sent to your email address.
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex items-center gap-4">
          <PrimaryButton disabled={processing}>Save changes</PrimaryButton>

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
