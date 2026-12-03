import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link } from '@inertiajs/react';

export default function Unavailable({ message }) {
  return (
    <AuthStorybookLayout>
      <Head title="Membership">
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <StorybookCard className="mx-auto w-full max-w-md p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Membership opens soon</h1>
        <p className="mt-3 text-sm font-semibold text-ink/85">{message}</p>
        <Link href={route('home')} className="mt-6 inline-block font-bold text-sky underline">
          Back to home
        </Link>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}