import AdminPagination from '@/Components/Admin/AdminPagination';
import AdminStatusBadge from '@/Components/Admin/AdminStatusBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { Eye, Pencil, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

export default function AdminPrintablesIndex({ printables }) {
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const list = Array.isArray(printables?.data) ? printables.data : [];
    const q = query.trim().toLowerCase();
    if (!q) {
      return list;
    }
    return list.filter((row) =>
      `${row.title ?? ''} ${row.slug ?? ''} ${row.access ?? ''}`.toLowerCase().includes(q),
    );
  }, [printables?.data, query]);

  return (
    <AdminLayout title="Printable Packs">
      <Head title="Printables">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-story text-3xl font-bold text-bark">Printable Calm Packs</h1>
          <p className="mt-0.5 text-sm font-semibold text-barksoft">
            Coloring sheets, hidden-object pages, prayer cards, and private PDF downloads.
          </p>
        </div>
        <StorybookButton href={route('admin.printables.create')} variant="amber" className="gap-2 rounded-xl px-5 py-2.5 text-sm">
          <Plus className="h-4 w-4" aria-hidden="true" />
          New printable
        </StorybookButton>
      </div>

      <div className="mb-5 rounded-2xl border-2 border-bark bg-limestone/70 p-3.5">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-barksoft" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter printables..."
            className="w-full rounded-xl border-2 border-bark bg-white py-2 pl-9 pr-3 text-sm font-bold text-bark placeholder:text-barksoft/60 focus:outline-none focus:ring-2 focus:ring-amberlamp"
          />
        </div>
      </div>

      <StorybookCard className="overflow-hidden rounded-3xl bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-bark bg-limestone text-xs font-extrabold uppercase tracking-wider text-bark">
                <th className="px-5 py-3.5">Printable Pack</th>
                <th className="px-4 py-3.5">Access</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sanddark">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-sm font-semibold text-barksoft">
                    No printable packs found.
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
                      <AdminStatusBadge value={row.access} />
                    </td>
                    <td className="px-4 py-4">
                      <AdminStatusBadge value={row.status} />
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <a
                          href={route('admin.preview.printables', row.slug)}
                          className="storybook-btn inline-flex items-center gap-1 rounded-xl bg-parchment px-3 py-1.5 text-xs font-extrabold text-bark hover:bg-limestone"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="hidden sm:inline">Preview</span>
                        </a>
                        <Link
                          href={route('admin.printables.edit', row.slug)}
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

      <AdminPagination links={printables?.links} />
    </AdminLayout>
  );
}
