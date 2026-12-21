import AdminStatusBadge from '@/Components/Admin/AdminStatusBadge';
import TextField from '@/Components/Admin/TextField';
import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Eye } from 'lucide-react';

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

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={route('admin.episodes.index')}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-dusk hover:text-amberdeep"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to list</span>
          </Link>
          <h1 className="font-story text-3xl font-bold text-bark">
            {isEdit ? episode.title : 'New episode'}
          </h1>
        </div>
      </div>

      {/* Publishing & Preview Action Bar */}
      {isEdit ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-bark bg-limestone p-4 shadow-[0_3px_0_#2B1D14]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-barksoft">Status:</span>
            <AdminStatusBadge value={episode.status} />
            <AdminStatusBadge value={episode.video_type} />
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href={route('admin.preview.episodes', episode.id)}
              className="storybook-btn inline-flex items-center gap-1.5 rounded-xl bg-parchment px-4 py-2 text-xs font-extrabold text-bark hover:bg-amberglow sm:text-sm"
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              Preview
            </a>
            {episode.status === 'draft' ? (
              <Link
                href={route('admin.episodes.publish', episode.id)}
                method="post"
                as="button"
                className="storybook-btn rounded-xl bg-olive px-5 py-2 text-xs font-extrabold text-parchment hover:bg-[#5B6E4A] sm:text-sm"
              >
                Publish Live
              </Link>
            ) : (
              <Link
                href={route('admin.episodes.unpublish', episode.id)}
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

      {/* Pending Ingest Revisions Diff Review */}
      {isEdit && pendingRevisions.length > 0 ? (
        <StorybookCard className="mb-7 overflow-hidden rounded-3xl bg-white">
          <div className="border-b-2 border-bark bg-amberglow px-6 py-4">
            <h2 className="font-story text-xl font-bold text-bark">Pending ingest revisions</h2>
            <p className="mt-0.5 text-xs font-bold text-barksoft">
              Review proposed changes. Applying updates live fields while keeping this episode published.
            </p>
          </div>
          <div className="space-y-5 p-6">
            {pendingRevisions.map((revision) => (
              <div key={revision.id} className="overflow-hidden rounded-2xl border-2 border-bark bg-parchment">
                <div className="border-b border-sanddark bg-limestone px-4 py-2 text-xs font-bold text-barksoft">
                  Received {revision.createdAt}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-sanddark bg-limestone/60 text-xs font-extrabold uppercase tracking-wider text-bark">
                        <th className="px-4 py-2.5">Field</th>
                        <th className="px-4 py-2.5">Live</th>
                        <th className="px-4 py-2.5">Proposed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sanddark">
                      {revision.diff.map((row) => (
                        <tr key={row.field} className="align-top">
                          <td className="px-4 py-2.5 font-extrabold text-bark">{row.field}</td>
                          <td className="max-w-xs px-4 py-2.5 text-barksoft">{String(row.current ?? '')}</td>
                          <td className="max-w-xs px-4 py-2.5 font-semibold text-bark">{String(row.proposed ?? '')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex flex-wrap gap-2.5 border-t border-sanddark bg-limestone/50 px-4 py-3">
                  <Link
                    href={route('admin.revisions.apply', revision.id)}
                    method="post"
                    as="button"
                    className="storybook-btn rounded-xl bg-olive px-4 py-2 text-xs font-extrabold text-parchment hover:bg-[#5B6E4A]"
                  >
                    Apply changes
                  </Link>
                  <Link
                    href={route('admin.revisions.discard', revision.id)}
                    method="post"
                    as="button"
                    className="storybook-btn rounded-xl bg-parchment px-4 py-2 text-xs font-extrabold text-bark hover:bg-sanddark"
                  >
                    Discard
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </StorybookCard>
      ) : null}

      <StorybookCard className="bg-white p-6 sm:p-8">
        <form className="space-y-6" onSubmit={submit}>
          <div className="grid gap-5 md:grid-cols-2">
            {[
              ['title', 'Title'],
              ['slug', 'Slug'],
              ['youtube_id', 'YouTube ID'],
              ['bible_reference', 'Bible reference'],
              ['age_range', 'Age range'],
            ].map(([key, label]) => (
              <TextField
                key={key}
                label={label}
                id={key}
                value={data[key]}
                onChange={(value) => setData(key, value)}
                error={errors[key]}
                className={key === 'title' ? 'md:col-span-2' : ''}
              />
            ))}

            <div>
              <label htmlFor="video_type" className="admin-label">
                Video type
              </label>
              <select
                id="video_type"
                className="admin-control"
                value={data.video_type}
                onChange={(event) => setData('video_type', event.target.value)}
              >
                <option value="episode">Episode (Full Calm Story)</option>
                <option value="short">Short (Quick Moment)</option>
              </select>
              <InputError message={errors.video_type} className="mt-1" />
            </div>
          </div>

          <div>
            <label htmlFor="summary" className="admin-label">
              Summary
            </label>
            <textarea
              id="summary"
              rows={4}
              className="admin-control min-h-[7rem] resize-y leading-relaxed"
              value={data.summary}
              onChange={(event) => setData('summary', event.target.value)}
            />
            <InputError message={errors.summary} className="mt-1" />
          </div>

          {isEdit ? (
            <div className="rounded-2xl border-2 border-bark/20 bg-limestone/60 p-5">
              <p className="mb-3 font-story text-base font-bold text-bark">Release Schedule</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="published_for_members_at" className="admin-label">
                    Visible to members at
                  </label>
                  <input
                    id="published_for_members_at"
                    type="datetime-local"
                    className="admin-control"
                    value={data.published_for_members_at ?? ''}
                    onChange={(event) => setData('published_for_members_at', event.target.value)}
                  />
                  <InputError message={errors.published_for_members_at} className="mt-1" />
                </div>
                <div>
                  <label htmlFor="published_public_at" className="admin-label">
                    Visible on public site at
                  </label>
                  <input
                    id="published_public_at"
                    type="datetime-local"
                    className="admin-control"
                    value={data.published_public_at ?? ''}
                    onChange={(event) => setData('published_public_at', event.target.value)}
                  />
                  <InputError message={errors.published_public_at} className="mt-1" />
                </div>
              </div>
            </div>
          ) : null}

          <div className="rounded-2xl border-2 border-bark/20 bg-parchment p-5">
            <label htmlFor="thumbnail" className="admin-label">
              Episode Thumbnail (First-Party)
            </label>
            {episode?.thumbnail_url ? (
              <img
                src={episode.thumbnail_url}
                alt=""
                className="mt-3 h-28 w-auto rounded-xl border-2 border-bark object-cover"
              />
            ) : null}
            <input
              id="thumbnail"
              type="file"
              accept="image/*"
              className="mt-3 block w-full text-sm font-bold text-bark file:mr-3 file:rounded-xl file:border-2 file:border-bark file:bg-limestone file:px-4 file:py-2 file:text-xs file:font-extrabold file:text-bark hover:file:bg-amberglow"
              onChange={(event) => setData('thumbnail', event.target.files[0])}
            />
            <InputError message={errors.thumbnail} className="mt-1" />
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t-2 border-sanddark pt-5">
            <StorybookButton type="submit" disabled={processing} variant="amber" className="rounded-xl px-7 py-3">
              {isEdit ? 'Save changes' : 'Save draft'}
            </StorybookButton>
            <Link
              href={route('admin.episodes.index')}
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
