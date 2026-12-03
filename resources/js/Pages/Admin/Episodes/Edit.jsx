import TextField from '@/Components/Admin/TextField';
import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';

const blankEpisode = {
  title: '',
  slug: '',
  video_type: 'episode',
  youtube_id: '',
  bible_reference: '',
  age_range: 'Ages 3 to 8',
  summary: '',
  series_id: '',
  story_id: '',
  verse_text: '',
  story_text: '',
  prayer: '',
  seo_title: '',
  seo_description: '',
};

export default function AdminEpisodesEdit({ episode, seriesOptions, storyOptions, pendingRevisions = [] }) {
  const isEdit = Boolean(episode?.id);

  const { data, setData, post, processing, errors, transform } = useForm({
    ...blankEpisode,
    ...(episode ?? {}),
    thumbnail: null,
  });

  if (isEdit) {
    transform((formData) => {
      const payload = { ...formData, _method: 'put' };
      if (!payload.thumbnail) {
        delete payload.thumbnail;
      }

      return payload;
    });
  }

  const submit = (event) => {
    event.preventDefault();
    const url = isEdit ? route('admin.episodes.update', episode.id) : route('admin.episodes.store');
    post(url, { forceFormData: true });
  };

  return (
    <AdminLayout title={isEdit ? 'Edit episode' : 'New episode'}>
      <Head title={isEdit ? `Edit ${episode.title}` : 'New episode'}>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-ink">{isEdit ? episode.title : 'New episode'}</h1>
        <Link href={route('admin.episodes.index')} className="text-sm font-semibold text-ink underline">
          Back to list
        </Link>
      </div>

      {isEdit ? (
        <div className="mt-4 flex flex-wrap gap-3">
          <span className="storybook-badge bg-linen px-3 py-1 text-sm text-ink">Status: {episode.status}</span>
          <a href={route('admin.preview.episodes', episode.id)}>
            <StorybookButton className="bg-cream px-4 py-2 text-sm text-ink">Preview</StorybookButton>
          </a>
          {episode.status === 'draft' ? (
            <Link
              href={route('admin.episodes.publish', episode.id)}
              method="post"
              as="button"
              className="storybook-btn bg-meadow px-4 py-2 text-sm font-display font-semibold text-ink"
            >
              Publish
            </Link>
          ) : (
            <Link
              href={route('admin.episodes.unpublish', episode.id)}
              method="post"
              as="button"
              className="storybook-btn bg-cream px-4 py-2 text-sm font-display font-semibold text-ink"
            >
              Unpublish
            </Link>
          )}
        </div>
      ) : null}

      {isEdit && pendingRevisions.length > 0 ? (
        <StorybookCard className="mt-6 p-6">
          <h2 className="font-display text-xl font-bold text-ink">Pending ingest revisions</h2>
          <p className="mt-2 text-sm font-semibold text-ink/70">
            Review changes from Distribution Coordinator. Applying updates live fields but keeps this episode published.
          </p>
          <ul className="mt-4 space-y-6">
            {pendingRevisions.map((revision) => (
              <li key={revision.id} className="rounded-xl border-2 border-ink bg-linen p-4">
                <p className="text-xs font-semibold text-ink/70">Received {revision.createdAt}</p>
                <table className="mt-3 w-full text-left text-sm">
                  <thead>
                    <tr>
                      <th className="pb-2 font-display font-bold text-ink">Field</th>
                      <th className="pb-2 font-display font-bold text-ink">Live</th>
                      <th className="pb-2 font-display font-bold text-ink">Proposed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {revision.diff.map((row) => (
                      <tr key={row.field} className="border-t border-ink/20 align-top">
                        <td className="py-2 font-semibold text-ink">{row.field}</td>
                        <td className="max-w-xs py-2 text-ink/80">{String(row.current ?? '')}</td>
                        <td className="max-w-xs py-2 text-ink">{String(row.proposed ?? '')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={route('admin.revisions.apply', revision.id)}
                    method="post"
                    as="button"
                    className="storybook-btn bg-meadow px-4 py-2 text-sm font-display font-semibold text-ink"
                  >
                    Apply
                  </Link>
                  <Link
                    href={route('admin.revisions.discard', revision.id)}
                    method="post"
                    as="button"
                    className="storybook-btn bg-cream px-4 py-2 text-sm font-display font-semibold text-ink"
                  >
                    Discard
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </StorybookCard>
      ) : null}

      <StorybookCard className="mt-6 p-6">
        <form className="space-y-4" onSubmit={submit}>
          {[
            ['title', 'Title'],
            ['slug', 'Slug'],
            ['youtube_id', 'YouTube ID'],
            ['bible_reference', 'Bible reference'],
            ['age_range', 'Age range'],
          ].map(([key, label]) => (
            <TextField key={key} label={label} id={key} value={data[key]} onChange={(value) => setData(key, value)} error={errors[key]} />
          ))}

          <div>
            <label htmlFor="video_type" className="font-display text-sm font-semibold text-ink">
              Video type
            </label>
            <select
              id="video_type"
              className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold"
              value={data.video_type}
              onChange={(event) => setData('video_type', event.target.value)}
            >
              <option value="episode">Episode</option>
              <option value="short">Short</option>
            </select>
            <InputError message={errors.video_type} />
          </div>

          <div>
            <label htmlFor="summary" className="font-display text-sm font-semibold text-ink">
              Summary
            </label>
            <textarea
              id="summary"
              rows={4}
              className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold"
              value={data.summary}
              onChange={(event) => setData('summary', event.target.value)}
            />
            <InputError message={errors.summary} />
          </div>

          {isEdit ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="published_for_members_at" className="font-display text-sm font-semibold text-ink">
                  Visible to members at
                </label>
                <input
                  id="published_for_members_at"
                  type="datetime-local"
                  className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold"
                  value={data.published_for_members_at ?? ''}
                  onChange={(event) => setData('published_for_members_at', event.target.value)}
                />
                <InputError message={errors.published_for_members_at} />
              </div>
              <div>
                <label htmlFor="published_public_at" className="font-display text-sm font-semibold text-ink">
                  Visible on public site at
                </label>
                <input
                  id="published_public_at"
                  type="datetime-local"
                  className="mt-1 w-full rounded-xl border-2 border-ink bg-white px-3 py-2 font-semibold"
                  value={data.published_public_at ?? ''}
                  onChange={(event) => setData('published_public_at', event.target.value)}
                />
                <InputError message={errors.published_public_at} />
              </div>
            </div>
          ) : null}

          <div>
            <label htmlFor="thumbnail" className="font-display text-sm font-semibold text-ink">
              Thumbnail
            </label>
            {episode?.thumbnail_url ? (
              <img src={episode.thumbnail_url} alt="" className="mt-2 h-24 w-auto rounded-lg border-2 border-ink" />
            ) : null}
            <input
              id="thumbnail"
              type="file"
              accept="image/*"
              className="mt-2 block w-full text-sm font-semibold"
              onChange={(event) => setData('thumbnail', event.target.files[0])}
            />
            <InputError message={errors.thumbnail} />
          </div>

          <StorybookButton type="submit" disabled={processing} className="bg-gold px-6 py-3 text-ink">
            Save draft
          </StorybookButton>
        </form>
      </StorybookCard>
    </AdminLayout>
  );
}