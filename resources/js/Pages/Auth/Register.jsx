import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import StorybookField from '@/Components/StorybookField';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Register() {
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
          <Link href={route('login')} className="font-bold text-sky underline">
            Log in
          </Link>
        </p>
      }
    >
      <Head title="Create adult account">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard className="mx-auto w-full max-w-md p-8">
        <h1 className="font-display text-2xl font-bold text-ink">Create your adult account</h1>
        <p className="mt-2 text-sm font-semibold text-ink/80">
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
            <label htmlFor="country" className="block font-display text-sm font-semibold text-ink">
              Country
            </label>
            <select
              id="country"
              className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold text-ink"
              value={data.country}
              onChange={(event) => setData('country', event.target.value)}
            >
              <option value="US">United States</option>
              <option value="CA">Canada</option>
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

          <label className="flex gap-3 rounded-xl border-2 border-ink/20 bg-linen px-3 py-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              className="mt-1"
              checked={data.adult_acknowledgement}
              onChange={(event) => setData('adult_acknowledgement', event.target.checked)}
            />
            <span>I am 18 or older and I am creating this account for myself as an adult.</span>
          </label>
          {errors.adult_acknowledgement ? (
            <p className="text-sm font-semibold text-coral">{errors.adult_acknowledgement}</p>
          ) : null}

          <StorybookButton type="submit" disabled={processing} className="w-full bg-gold px-6 py-3 text-ink">
            Create account
          </StorybookButton>
        </form>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}