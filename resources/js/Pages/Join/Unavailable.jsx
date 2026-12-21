import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head } from '@inertiajs/react';

export default function Unavailable({ message }) {
  return (
    <AuthStorybookLayout>
      <Head title="Membership">
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <StorybookCard className="mx-auto w-full max-w-md bg-white p-8 text-center">
        <span className="text-3xl" aria-hidden="true">🪔</span>
        <h1 className="mt-3 font-story text-2xl font-bold text-bark">Membership opens soon</h1>
        <p className="mt-3 text-sm font-semibold text-barksoft">{message}</p>
        <StorybookButton href={route('home')} variant="amber" className="mt-6 w-full">
          Back to home
        </StorybookButton>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}
