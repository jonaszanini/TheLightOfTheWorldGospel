import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, useForm } from '@inertiajs/react';

export default function AdminSeriesEdit({ seriesItem }) {
  const isEdit = Boolean(seriesItem?.id);

  const { data, setData, post, put, processing, errors } = useForm({
    slug: seriesItem?.slug ?? '',
    title: seriesItem?.title ?? '',
    testament: seriesItem?.testament ?? 'old',
    sort: seriesItem?.sort ?? 1,
    description: seriesItem?.description ?? '',
  });

  const submit = (event) => {
    event.preventDefault();
    if (isEdit) {
      put(route('admin.series.update', seriesItem.id));
      return;
    }
    post(route('admin.series.store'));
  };

  return (
    <AdminLayout title={isEdit ? 'Edit series' : 'New series'}>
      <Head title={isEdit ? `Edit ${seriesItem.title}` : 'New series'}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <StorybookCard className="p-6">
        <form className="space-y-4" onSubmit={submit}>
          {[
            ['slug', 'Slug'],
            ['title', 'Title'],
            ['sort', 'Sort order'],
          ].map(([key, label]) => (
            <div key={key}>
              <label htmlFor={key} className="font-display text-sm font-semibold text-ink">
                {label}
              </label>
              <input
                id={key}
                type={key === 'sort' ? 'number' : 'text'}
                className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold"
                value={data[key]}
                onChange={(event) => setData(key, key === 'sort' ? Number(event.target.value) : event.target.value)}
              />
              <InputError message={errors[key]} />
            </div>
          ))}

          <div>
            <label htmlFor="testament" className="font-display text-sm font-semibold text-ink">
              Testament
            </label>
            <select
              id="testament"
              className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold"
              value={data.testament}
              onChange={(event) => setData('testament', event.target.value)}
            >
              <option value="old">Old Testament</option>
              <option value="new">New Testament</option>
            </select>
            <InputError message={errors.testament} />
          </div>

          <div>
            <label htmlFor="description" className="font-display text-sm font-semibold text-ink">
              Description
            </label>
            <textarea
              id="description"
              rows={4}
              className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold"
              value={data.description}
              onChange={(event) => setData('description', event.target.value)}
            />
            <InputError message={errors.description} />
          </div>

          <StorybookButton type="submit" disabled={processing} className="bg-gold px-6 py-3 text-ink">
            Save
          </StorybookButton>
        </form>
      </StorybookCard>
    </AdminLayout>
  );
}