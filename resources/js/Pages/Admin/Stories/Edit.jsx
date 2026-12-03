import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function AdminStoriesEdit({ story, seriesOptions }) {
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

      {isEdit ? (
        <div className="mb-4 flex flex-wrap gap-3">
          <span className="storybook-badge bg-linen px-3 py-1 text-sm">Status: {story.status}</span>
          <a href={route('admin.preview.stories', story.id)}>
            <StorybookButton className="bg-cream px-4 py-2 text-sm text-ink">Preview</StorybookButton>
          </a>
          {story.status === 'draft' ? (
            <Link
              href={route('admin.stories.publish', story.id)}
              method="post"
              as="button"
              className="storybook-btn bg-meadow px-4 py-2 text-sm font-display font-semibold text-ink"
            >
              Publish
            </Link>
          ) : (
            <Link
              href={route('admin.stories.unpublish', story.id)}
              method="post"
              as="button"
              className="storybook-btn bg-cream px-4 py-2 text-sm font-display font-semibold text-ink"
            >
              Unpublish
            </Link>
          )}
        </div>
      ) : null}

      <StorybookCard className="p-6">
        <form className="space-y-4" onSubmit={submit}>
          <div>
            <label htmlFor="series_id" className="font-display text-sm font-semibold text-ink">
              Bible book (series)
            </label>
            <select
              id="series_id"
              className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold"
              value={data.series_id}
              onChange={(event) => setData('series_id', event.target.value)}
            >
              {seriesOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.title}
                </option>
              ))}
            </select>
            <InputError message={errors.series_id} />
          </div>

          {[
            ['title', 'Title'],
            ['slug', 'Slug'],
            ['bible_reference', 'Bible reference'],
          ].map(([key, label]) => (
            <div key={key}>
              <label htmlFor={key} className="font-display text-sm font-semibold text-ink">
                {label}
              </label>
              <input
                id={key}
                className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold"
                value={data[key]}
                onChange={(event) => setData(key, event.target.value)}
              />
              <InputError message={errors[key]} />
            </div>
          ))}

          <div>
            <label htmlFor="body" className="font-display text-sm font-semibold text-ink">
              Body
            </label>
            <textarea
              id="body"
              rows={10}
              className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold"
              value={data.body}
              onChange={(event) => setData('body', event.target.value)}
            />
            <InputError message={errors.body} />
          </div>

          <StorybookButton type="submit" disabled={processing} className="bg-gold px-6 py-3 text-ink">
            Save draft
          </StorybookButton>
        </form>
      </StorybookCard>
    </AdminLayout>
  );
}