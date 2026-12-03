import TextField from '@/Components/Admin/TextField';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function AdminAudioTracksEdit({ track, episodeOptions = [] }) {
  const isEdit = Boolean(track?.id);

  const { data, setData, post, processing, errors, transform } = useForm({
    title: track?.title ?? '',
    slug: track?.slug ?? '',
    duration_seconds: track?.duration_seconds ?? '',
    sort: track?.sort ?? 0,
    category: track?.category ?? 'bedtime',
    episode_id: track?.episode_id ?? '',
    file: null,
    background_desktop: null,
    background_mobile: null,
  });

  const needsMultipart =
    Boolean(data.file) || Boolean(data.background_desktop) || Boolean(data.background_mobile);

  if (isEdit) {
    transform((formData) => {
      const payload = { ...formData, _method: 'put' };
      if (!payload.file) {
        delete payload.file;
      }
      if (!payload.background_desktop) {
        delete payload.background_desktop;
      }
      if (!payload.background_mobile) {
        delete payload.background_mobile;
      }

      return payload;
    });
  }

  const submit = (event) => {
    event.preventDefault();
    const url = isEdit ? route('admin.audio-tracks.update', track.id) : route('admin.audio-tracks.store');
    post(url, { forceFormData: needsMultipart });
  };

  return (
    <AdminLayout title={isEdit ? track.title : 'New track'}>
      <Head title="Audio track">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <EditHeader isEdit={isEdit} track={track} />

      <form onSubmit={submit} className="mt-8 space-y-6">
        <StorybookCard className="bg-white p-6 space-y-4">
          <TextField label="Title" value={data.title} onChange={(e) => setData('title', e.target.value)} error={errors.title} />
          <TextField label="Slug" value={data.slug} onChange={(e) => setData('slug', e.target.value)} error={errors.slug} />
          <TextField
            label="Duration (seconds)"
            value={data.duration_seconds}
            onChange={(e) => setData('duration_seconds', e.target.value)}
            error={errors.duration_seconds}
          />
          <TextField label="Sort" value={data.sort} onChange={(e) => setData('sort', e.target.value)} error={errors.sort} />
          <label className="block text-sm font-semibold text-ink">
            Category
            <select
              className="mt-1 block w-full rounded-lg border-2 border-ink px-3 py-2"
              value={data.category}
              onChange={(e) => setData('category', e.target.value)}
            >
              <option value="bedtime">Bedtime</option>
              <option value="morning">Morning</option>
            </select>
            {errors.category ? <p className="mt-1 text-sm text-coral">{errors.category}</p> : null}
          </label>
          <label className="block text-sm font-semibold text-ink">
            MP3 file (private disk)
            <input type="file" accept="audio/mpeg,audio/mp3" className="mt-1 block text-sm" onChange={(e) => setData('file', e.target.files?.[0] ?? null)} />
          </label>
          <label className="block text-sm font-semibold text-ink">
            Background desktop (16:9 WebP, public)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="mt-1 block text-sm"
              onChange={(e) => setData('background_desktop', e.target.files?.[0] ?? null)}
            />
          </label>
          {track?.backgroundDesktopUrl ? (
            <img src={track.backgroundDesktopUrl} alt="" className="max-h-32 rounded-lg border-2 border-ink" />
          ) : null}
          <label className="block text-sm font-semibold text-ink">
            Background phone (9:16 WebP, optional)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="mt-1 block text-sm"
              onChange={(e) => setData('background_mobile', e.target.files?.[0] ?? null)}
            />
          </label>
          {track?.backgroundMobileUrl ? (
            <img src={track.backgroundMobileUrl} alt="" className="max-h-40 rounded-lg border-2 border-ink" />
          ) : null}
        </StorybookCard>

        <StorybookButton type="submit" variant="sky" disabled={processing}>
          Save track
        </StorybookButton>
      </form>
    </AdminLayout>
  );
}

function EditHeader({ isEdit, track }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-ink">{isEdit ? track.title : 'New audio track'}</h1>
        <Link href={route('admin.audio-tracks.index')} className="text-sm font-semibold underline">
          Back to list
        </Link>
      </div>
      {isEdit ? (
        <div className="mt-4 flex flex-wrap gap-3">
          <span className="storybook-badge bg-linen px-3 py-1 text-sm text-ink">Status: {track.status}</span>
          <span className="storybook-badge bg-linen px-3 py-1 text-sm text-ink">Category: {track.category}</span>
          {track.hasAsset ? <span className="text-sm font-semibold text-ink/70">MP3 on private disk</span> : null}
          <Link
            href={route('members.bedtime')}
            className="storybook-btn bg-sky px-4 py-2 text-sm font-display font-semibold text-ink"
          >
            Preview in player
          </Link>
          {track.status === 'draft' ? (
            <Link
              href={route('admin.audio-tracks.publish', track.id)}
              method="post"
              as="button"
              className="storybook-btn bg-meadow px-4 py-2 text-sm font-display font-semibold text-ink"
            >
              Publish
            </Link>
          ) : (
            <Link
              href={route('admin.audio-tracks.unpublish', track.id)}
              method="post"
              as="button"
              className="storybook-btn bg-coral px-4 py-2 text-sm font-display font-semibold text-white"
            >
              Unpublish
            </Link>
          )}
        </div>
      ) : null}
    </>
  );
}