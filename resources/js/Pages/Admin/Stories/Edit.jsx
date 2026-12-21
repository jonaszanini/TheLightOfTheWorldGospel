import AdminStatusBadge from '@/Components/Admin/AdminStatusBadge';
import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Eye } from 'lucide-react';

export default function AdminStoriesEdit({ story, seriesOptions = [] }) {
  const isEdit = Boolean(story?.id);

  const { data, setData, post, put, processing, errors } = useForm({
    series_id: story?.series_id ?? seriesOptions[0]?.id ?? '',
    title: story?.title ?? '',
    slug: story?.slug ?? '',
    bible_reference: story?.bible_reference ?? '',
    verse_text: story?.verse_text ?? '',
    body: story?.body ?? '',
    seo_title: story?.seo_title ?? '',
    seo_description: story?.seo_description ?? '',
  });

  const submit = (event) => {
    event.preventDefault();
    if (isEdit) {
      put(route('admin.stories.update', story.id));
      return;
    }
    post(route('admin.stories.store'));
  };

  return (
    <AdminLayout title={isEdit ? 'Edit story' : 'New story'}>
      <Head title={isEdit ? `Edit ${story.title}` : 'New story'}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="mb-5">
        <Link
          href={route('admin.stories.index')}
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-dusk hover:text-amberdeep"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to stories</span>
        </Link>
        <h1 className="font-story text-3xl font-bold text-bark">
          {isEdit ? story.title : 'New written story'}
        </h1>
      </div>

      {isEdit ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-bark bg-limestone p-4 shadow-[0_3px_0_#2B1D14]">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-barksoft">Status:</span>
            <AdminStatusBadge value={story.status} />
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={route('admin.preview.stories', story.id)}
              className="storybook-btn inline-flex items-center gap-1.5 rounded-xl bg-parchment px-4 py-2 text-xs font-extrabold text-bark hover:bg-amberglow sm:text-sm"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              Preview
            </a>
            {story.status === 'draft' ? (
              <Link
                href={route('admin.stories.publish', story.id)}
                method="post"
                as="button"
                className="storybook-btn rounded-xl bg-olive px-5 py-2 text-xs font-extrabold text-parchment hover:bg-[#5B6E4A] sm:text-sm"
              >
                Publish Live
              </Link>
            ) : (
              <Link
                href={route('admin.stories.unpublish', story.id)}
                method="post"
                as="button"
                className="storybook-btn rounded-xl bg-parchment px-5 py-2 text-xs font-extrabold text-bark hover:bg-amberglow sm:text-sm"
              >
                Unpublish
              </Link>
            )}
          </div>
        </div>
      ) : null}

      <StorybookCard className="bg-white p-6 sm:p-8">
        <form className="space-y-5" onSubmit={submit}>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="series_id" className="admin-label">
                Bible book (series)
              </label>
              <select
                id="series_id"
                className="admin-control"
                value={data.series_id}
                onChange={(event) => setData('series_id', event.target.value)}
              >
                {seriesOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.title}
                  </option>
                ))}
              </select>
              <InputError message={errors.series_id} className="mt-1" />
            </div>

            <div>
              <label htmlFor="bible_reference" className="admin-label">
                Bible reference (NIrV)
              </label>
              <input
                id="bible_reference"
                className="admin-control"
                value={data.bible_reference}
                onChange={(event) => setData('bible_reference', event.target.value)}
              />
              <InputError message={errors.bible_reference} className="mt-1" />
            </div>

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
          </div>

          <div>
            <label htmlFor="body" className="admin-label">
              Read-Along Story Body
            </label>
            <textarea
              id="body"
              rows={12}
              className="admin-control min-h-[16rem] resize-y font-story text-base leading-relaxed"
              value={data.body}
              onChange={(event) => setData('body', event.target.value)}
            />
            <InputError message={errors.body} className="mt-1" />
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t-2 border-sanddark pt-5">
            <StorybookButton type="submit" disabled={processing} variant="amber" className="rounded-xl px-7 py-3">
              {isEdit ? 'Save changes' : 'Save draft'}
            </StorybookButton>
            <Link
              href={route('admin.stories.index')}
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
