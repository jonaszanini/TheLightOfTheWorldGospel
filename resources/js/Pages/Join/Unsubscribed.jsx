import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head, Link } from '@inertiajs/react';

export default function Unsubscribed({ email }) {
  return (
    <AuthStorybookLayout>
      <Head title="Unsubscribed">
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <StorybookCard className="mx-auto max-w-md p-8 text-center">
        <h1 className="font-display text-xl font-bold text-ink">You are unsubscribed</h1>
        <p className="mt-3 text-sm font-semibold text-ink/85">
          We will not email {email} again unless you opt in on the site.
        </p>
        <Link href={route('home')} className="mt-6 inline-block font-bold text-sky underline">
          Home
        </Link>
      </StorybookCard>
    </AuthStorybookLayout>
  );
}