import AdminPagination from '@/Components/Admin/AdminPagination';
import AdminStatusBadge from '@/Components/Admin/AdminStatusBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { Pencil, Plus } from 'lucide-react';

export default function AdminAudioTracksIndex({ tracks }) {
  const rows = Array.isArray(tracks?.data) ? tracks.data : [];

  return (
    <AdminLayout title="Bedtime & Morning Audio">
      <Head title="Audio tracks">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-story text-3xl font-bold text-bark">Bedtime &amp; Morning Audio</h1>
          <p className="mt-0.5 text-sm font-semibold text-barksoft">
            Guided meditations served privately to verified adult members.
          </p>
        </div>
        <StorybookButton href={route('admin.audio-tracks.create')} variant="amber" className="gap-2 rounded-xl px-5 py-2.5 text-sm">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New track
        </StorybookButton>
      </div>

      <StorybookCard className="overflow-hidden rounded-3xl bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-bark bg-limestone text-xs font-extrabold uppercase tracking-wider text-bark">
                <th className="px-5 py-3.5">Audio Track</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Sort</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sanddark">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-sm font-semibold text-barksoft">
                    No audio tracks uploaded yet.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="transition hover:bg-parchment/70">
                    <td className="px-5 py-4">
                      <p className="font-story text-base font-bold text-bark">{row.title}</p>
                      <p className="text-xs font-semibold text-barksoft">{row.slug}</p>
                    </td>
                    <td className="px-4 py-4">
                      <AdminStatusBadge value={row.status} />
                    </td>
                    <td className="px-4 py-4 font-extrabold text-bark">{row.sort}</td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={route('admin.audio-tracks.edit', row.id)}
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

      <AdminPagination links={tracks?.links} />
    </AdminLayout>
  );
}
