import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

export default function AdminSeriesIndex({ series }) {
  return (
    <AdminLayout title="Series">
      <Head title="Admin series">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-ink">Bible books (series)</h1>
        <Link href={route('admin.series.create')}>
          <StorybookButton className="bg-gold px-5 py-2 text-ink">New series</StorybookButton>
        </Link>
      </div>

      <div className="mt-6 space-y-3">
        {series.data.map((item) => (
          <StorybookCard key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-display font-bold text-ink">{item.title}</p>
              <p className="text-sm font-semibold text-ink/70">
                {item.testament} · sort {item.sort} · {item.slug}
              </p>
            </div>
            <Link href={route('admin.series.edit', item.id)}>
              <StorybookButton className="bg-sky px-4 py-2 text-sm text-ink">Edit</StorybookButton>
            </Link>
          </StorybookCard>
        ))}
      </div>
    </AdminLayout>
  );
}