import StorybookCard from '@/Components/StorybookCard';
import AuthStorybookLayout from '@/Layouts/AuthStorybookLayout';
import { Head } from '@inertiajs/react';

export default function MembersIndex({ message, episodes = [] }) {
  return (
    <AuthStorybookLayout>
      <Head title="Members">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard className="mx-auto w-full max-w-lg p-8">
        <h1 className="font-display text-2xl font-bold text-ink">Members area</h1>
        <p className="mt-4 text-sm font-semibold text-ink/85">{message}</p>

        {episodes.length > 0 ? (
          <ul className="mt-6 space-y-3">
            {episodes.map((episode) => (
              <li key={episode.slug} className="rounded-xl border-2 border-ink/20 bg-linen px-3 py-2 text-sm font-semibold text-ink">
                {episode.title}
              </li>
            ))}
          </ul>
        ) : null}
      </StorybookCard>
    </AuthStorybookLayout>
  );
}