import GoogleAuthButton from '@/Components/GoogleAuthButton';
import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { formControlClass, formLabelClass, formPanelClass } from '@/lib/formControls';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

export default function Register() {
  const { googleAuth } = usePage().props;
  const { data, setData, post, processing, errors, reset } = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    country: 'US',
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
          Already registered?{' '}
          <Link href={route('login')} className="font-extrabold text-dusk underline underline-offset-4 hover:text-amberdeep">
            Log in
          </Link>
        </p>
      }
    >
      <Head title="Create adult account">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard variant="form" className="mx-auto w-full max-w-md p-7 pt-9 sm:p-8 sm:pt-10">
        <h1 className="font-story text-2xl font-bold text-bark sm:text-3xl">
          Create your adult account
        </h1>
        <p className="mt-2 text-sm font-semibold text-barksoft">
          For parents, guardians, and teachers in the US and Canada. We never collect information about a child here.
        </p>

        <form className="mt-6 space-y-4" onSubmit={submit}>
          <StorybookField
            id="name"
            label="Your name"
            autoComplete="name"
            value={data.name}
            onChange={(event) => setData('name', event.target.value)}
            error={errors.name}
          />

          <StorybookField
            id="email"
            label="Email"
            type="email"
            autoComplete="username"
            value={data.email}
            onChange={(event) => setData('email', event.target.value)}
            error={errors.email}
          />

          <div>
            <label htmlFor="country" className={formLabelClass}>
              Country
            </label>
            <select
              id="country"
              className={formControlClass}
              value={data.country}
              onChange={(event) => setData('country', event.target.value)}
            >
              <option value="CA">🇨🇦 Canada (CAD$)</option>
              <option value="US">🇺🇸 United States</option>
            </select>
          </div>

          <StorybookField
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            value={data.password}
            onChange={(event) => setData('password', event.target.value)}
            error={errors.password}
          />

          <StorybookField
            id="password_confirmation"
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            value={data.password_confirmation}
            onChange={(event) => setData('password_confirmation', event.target.value)}
            error={errors.password_confirmation}
          />

          <label className={`${formPanelClass} cursor-pointer`}>
            <input
              type="checkbox"
              className="mt-1 h-4 w-4 rounded border-2 border-bark accent-olive"
              checked={data.adult_acknowledgement}
              onChange={(event) => setData('adult_acknowledgement', event.target.checked)}
            />
            <span className="text-xs font-semibold sm:text-sm">
              I am 18 or older and I am creating this account for myself as an adult.
            </span>
          </label>
          <InputError message={errors.adult_acknowledgement} />

          <StorybookButton type="submit" disabled={processing} variant="amber" className="w-full py-3.5 text-base">
            Create account
          </StorybookButton>
        </form>

        {googleAuth?.enabled && googleAuth?.webClientId ? (
          <div className="mt-5 space-y-3 border-t-2 border-sanddark pt-5">
            <p className="text-center text-xs font-extrabold uppercase tracking-wider text-barksoft">
              Or sign up with
            </p>
            <GoogleAuthButton
              label="Continue with Google"
              parentConfirmation={data.adult_acknowledgement}
            />
          </div>
        ) : null}
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
