import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

export default function AdminStoriesIndex({ stories }) {
  return (
    <AdminLayout title="Stories">
      <Head title="Admin stories">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-ink">Stories</h1>
        <Link href={route('admin.stories.create')}>
          <StorybookButton className="bg-gold px-5 py-2 text-ink">New story</StorybookButton>
        </Link>
      </div>

      <div className="mt-6 space-y-3">
        {stories.data.map((story) => (
          <StorybookCard key={story.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-display font-bold text-ink">{story.title}</p>
              <p className="text-sm font-semibold text-ink/70">
                {story.status} · {story.seriesTitle} · {story.slug}
              </p>
            </div>
            <Link href={route('admin.stories.edit', story.id)}>
              <StorybookButton className="bg-sky px-4 py-2 text-sm text-ink">Edit</StorybookButton>
            </Link>
          </StorybookCard>
        ))}
      </div>
    </AdminLayout>
  );
}