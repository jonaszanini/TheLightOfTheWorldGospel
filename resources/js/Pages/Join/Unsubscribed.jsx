import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head } from '@inertiajs/react';

export default function Unsubscribed({ email }) {
  return (
    <AuthStorybookLayout>
      <Head title="Unsubscribed">
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <StorybookCard className="mx-auto w-full max-w-md bg-white p-8 text-center">
        <span className="text-3xl" aria-hidden="true">🌿</span>
        <h1 className="mt-3 font-story text-2xl font-bold text-bark">You are unsubscribed</h1>
        <p className="mt-3 text-sm font-semibold text-barksoft">
          We will not email <strong className="text-bark">{email}</strong> again unless you opt in on the site.
        </p>
        <StorybookButton href={route('home')} variant="limestone" className="mt-6 w-full">
          Return home
        </StorybookButton>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
