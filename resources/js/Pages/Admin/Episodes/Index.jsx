import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

export default function AdminEpisodesIndex({ episodes }) {
  return (
    <AdminLayout title="Episodes">
      <Head title="Admin episodes">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-ink">Episodes</h1>
        <Link href={route('admin.episodes.create')}>
          <StorybookButton className="bg-gold px-5 py-2 text-ink">New episode</StorybookButton>
        </Link>
      </div>

      <div className="mt-6 space-y-3">
        {episodes.data.map((episode) => (
          <StorybookCard key={episode.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-display font-bold text-ink">{episode.title}</p>
              <p className="text-sm font-semibold text-ink/70">
                {episode.status} · {episode.videoType} · {episode.slug}
              </p>
              {episode.source === 'ingest' ? (
                <StorybookBadge tone="coral" className="mt-2">
                  From ingest
                </StorybookBadge>
              ) : null}
            </div>
            <Link href={route('admin.episodes.edit', episode.id)}>
              <StorybookButton className="bg-sky px-4 py-2 text-sm text-ink">Edit</StorybookButton>
            </Link>
          </StorybookCard>
        ))}
      </div>
    </AdminLayout>
  );
}