import AdminPagination from '@/Components/Admin/AdminPagination';
import AdminStatusBadge from '@/Components/Admin/AdminStatusBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { Eye, Pencil, Plus, Search, Youtube } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function AdminEpisodesIndex({ episodes }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const rows = useMemo(() => {
    const list = Array.isArray(episodes?.data) ? episodes.data : [];
    const q = query.trim().toLowerCase();

    return list.filter((ep) => {
      if (statusFilter !== 'all' && ep.status !== statusFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return `${ep.title ?? ''} ${ep.slug ?? ''} ${ep.videoType ?? ''}`.toLowerCase().includes(q);
    });
  }, [episodes?.data, query, statusFilter]);

  return (
    <AdminLayout title="Episodes & Shorts">
      <Head title="Admin episodes">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-story text-3xl font-bold text-bark">Episodes &amp; Shorts</h1>
          <p className="mt-0.5 text-sm font-semibold text-barksoft">
            {episodes?.total ?? rows.length} total items in the Calm Theater catalog.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <StorybookButton href={route('admin.youtube.index')} variant="dusk" className="gap-2 rounded-xl px-4 py-2.5 text-sm">
            <Youtube className="h-4 w-4" aria-hidden="true" />
            YouTube Manager
          </StorybookButton>
          <StorybookButton href={route('admin.episodes.create')} variant="amber" className="gap-2 rounded-xl px-5 py-2.5 text-sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New episode
          </StorybookButton>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border-2 border-bark bg-limestone/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-barksoft" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by title or slug..."
            className="w-full rounded-xl border-2 border-bark bg-white py-2 pl-9 pr-3 text-sm font-bold text-bark placeholder:text-barksoft/60 focus:outline-none focus:ring-2 focus:ring-amberlamp"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {['all', 'published', 'draft'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold capitalize transition ${
                statusFilter === status
                  ? 'border-bark bg-dusk text-parchment'
                  : 'border-bark/30 bg-parchment text-bark hover:bg-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <StorybookCard className="overflow-hidden rounded-3xl bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-bark bg-limestone text-xs font-extrabold uppercase tracking-wider text-bark">
                <th className="px-5 py-3.5">Episode</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Source</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sanddark">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-sm font-semibold text-barksoft">
                    No episodes match your current filter.
                  </td>
                </tr>
              ) : (
                rows.map((episode) => (
                  <tr key={episode.id} className="transition hover:bg-parchment/70">
                    <td className="px-5 py-4">
                      <p className="font-story text-base font-bold text-bark">{episode.title}</p>
                      <p className="text-xs font-semibold text-barksoft">{episode.slug}</p>
                    </td>
                    <td className="px-4 py-4">
                      <AdminStatusBadge value={episode.videoType} />
                    </td>
                    <td className="px-4 py-4">
                      <AdminStatusBadge value={episode.status} />
                    </td>
                    <td className="px-4 py-4">
                      {episode.source === 'ingest' ? (
                        <AdminStatusBadge value="ingest" label="Ingest" />
                      ) : (
                        <span className="text-xs font-bold text-barksoft">Admin</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={route('admin.preview.episodes', episode.id)}
                          className="storybook-btn inline-flex items-center gap-1 rounded-xl bg-parchment px-3 py-1.5 text-xs font-extrabold text-bark hover:bg-limestone"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="hidden sm:inline">Preview</span>
                        </a>
                        <Link
                          href={route('admin.episodes.edit', episode.id)}
                          className="storybook-btn inline-flex items-center gap-1 rounded-xl bg-dusk px-3 py-1.5 text-xs font-extrabold text-parchment hover:bg-duskdeep"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </StorybookCard>

      <AdminPagination links={episodes?.links} />
    </AdminLayout>
  );
}
