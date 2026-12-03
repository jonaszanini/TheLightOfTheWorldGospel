import StorybookButton from '@/Components/StorybookButton';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

export default function AdminPrintablesIndex({ printables }) {
  return (
    <AdminLayout title="Printables">
      <Head title="Printables">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-ink">Printables</h1>
        <Link href={route('admin.printables.create')}>
          <StorybookButton variant="sky">New printable</StorybookButton>
        </Link>
      </div>

      <ul className="mt-6 space-y-2">
        {printables.data.map((row) => (
          <li key={row.id} className="storybook-card flex flex-wrap items-center justify-between gap-3 bg-white p-4">
            <div>
              <p className="font-display font-bold text-ink">{row.title}</p>
              <p className="text-xs font-semibold text-ink/70">
                {row.slug} · {row.status} · {row.access}
              </p>
            </div>
            <Link href={route('admin.printables.edit', row.slug)} className="text-sm font-semibold underline">
              Edit
            </Link>
          </li>
        ))}
      </ul>
    </AdminLayout>
  );
}