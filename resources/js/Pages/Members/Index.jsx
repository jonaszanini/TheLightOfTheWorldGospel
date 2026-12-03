import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head } from '@inertiajs/react';

export default function MembersIndex({ message }) {
  return (
    <AuthStorybookLayout>
      <Head title="Members">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard className="mx-auto w-full max-w-lg p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Members area</h1>
        <p className="mt-4 text-sm font-semibold text-ink/85">{message}</p>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}