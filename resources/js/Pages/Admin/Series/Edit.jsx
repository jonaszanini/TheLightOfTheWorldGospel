import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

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

      <div className="mb-5">
        <Link
          href={route('admin.series.index')}
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-dusk hover:text-amberdeep"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to series</span>
        </Link>
        <h1 className="font-story text-3xl font-bold text-bark">
          {isEdit ? seriesItem.title : 'New Bible series'}
        </h1>
      </div>

      <StorybookCard className="bg-white p-6 sm:p-8">
        <form className="space-y-5" onSubmit={submit}>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="title" className="admin-label">
                Title
              </label>
              <input
                id="title"
                className="admin-control"
                value={data.title}
                onChange={(event) => setData('title', event.target.value)}
              />
              <InputError message={errors.title} className="mt-1" />
            </div>

            <div>
              <label htmlFor="slug" className="admin-label">
                Slug
              </label>
              <input
                id="slug"
                className="admin-control"
                value={data.slug}
                onChange={(event) => setData('slug', event.target.value)}
              />
              <InputError message={errors.slug} className="mt-1" />
            </div>

            <div>
              <label htmlFor="testament" className="admin-label">
                Testament
              </label>
              <select
                id="testament"
                className="admin-control"
                value={data.testament}
                onChange={(event) => setData('testament', event.target.value)}
              >
                <option value="old">Old Testament</option>
                <option value="new">New Testament</option>
              </select>
              <InputError message={errors.testament} className="mt-1" />
            </div>

            <div>
              <label htmlFor="sort" className="admin-label">
                Sort order
              </label>
              <input
                id="sort"
                type="number"
                className="admin-control"
                value={data.sort}
                onChange={(event) => setData('sort', Number(event.target.value))}
              />
              <InputError message={errors.sort} className="mt-1" />
            </div>
          </div>

          <div>
            <label htmlFor="description" className="admin-label">
              Description
            </label>
            <textarea
              id="description"
              rows={4}
              className="admin-control min-h-[7rem] resize-y leading-relaxed"
              value={data.description}
              onChange={(event) => setData('description', event.target.value)}
            />
            <InputError message={errors.description} className="mt-1" />
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t-2 border-sanddark pt-5">
            <StorybookButton type="submit" disabled={processing} variant="amber" className="rounded-xl px-7 py-3">
              Save series
            </StorybookButton>
            <Link
              href={route('admin.series.index')}
              className="storybook-btn rounded-xl bg-limestone px-5 py-3 text-sm font-extrabold text-bark hover:bg-sanddark"
            >
              Cancel
            </Link>
          </div>
        </form>
      </StorybookCard>
    </AdminLayout>
  );
}
