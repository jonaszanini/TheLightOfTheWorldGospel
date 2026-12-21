import AdminPagination from '@/Components/Admin/AdminPagination';
import AdminStatusBadge from '@/Components/Admin/AdminStatusBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { Pencil, Plus } from 'lucide-react';

export default function AdminSeriesIndex({ series }) {
  const rows = Array.isArray(series?.data) ? series.data : [];

  return (
    <AdminLayout title="Bible Series">
      <Head title="Admin series">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-story text-3xl font-bold text-bark">Bible books (series)</h1>
          <p className="mt-0.5 text-sm font-semibold text-barksoft">
            Organize episodes and written stories by Bible book and testament order.
          </p>
        </div>
        <StorybookButton href={route('admin.series.create')} variant="amber" className="gap-2 rounded-xl px-5 py-2.5 text-sm">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New series
        </StorybookButton>
      </div>

      <StorybookCard className="overflow-hidden rounded-3xl bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-bark bg-limestone text-xs font-extrabold uppercase tracking-wider text-bark">
                <th className="px-5 py-3.5">Bible Book</th>
                <th className="px-4 py-3.5">Testament</th>
                <th className="px-4 py-3.5">Sort Order</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sanddark">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-sm font-semibold text-barksoft">
                    No Bible series added yet.
                  </td>
                </tr>
              ) : (
                rows.map((item) => (
                  <tr key={item.id} className="transition hover:bg-parchment/70">
                    <td className="px-5 py-4">
                      <p className="font-story text-base font-bold text-bark">{item.title}</p>
                      <p className="text-xs font-semibold text-barksoft">{item.slug}</p>
                    </td>
                    <td className="px-4 py-4">
                      <AdminStatusBadge
                        value={item.testament}
                        label={item.testament === 'old' ? 'Old Testament' : 'New Testament'}
                      />
                    </td>
                    <td className="px-4 py-4 font-extrabold text-bark">{item.sort}</td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={route('admin.series.edit', item.id)}
                        className="storybook-btn inline-flex items-center gap-1 rounded-xl bg-dusk px-3.5 py-1.5 text-xs font-extrabold text-parchment hover:bg-duskdeep"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </StorybookCard>

      <AdminPagination links={series?.links} />
    </AdminLayout>
  );
}
