import AdminStatusBadge from '@/Components/Admin/AdminStatusBadge';
import TextField from '@/Components/Admin/TextField';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Headphones } from 'lucide-react';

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
    <AdminLayout title={isEdit ? track.title : 'New audio track'}>
      <Head title="Audio track">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="mb-5">
        <Link
          href={route('admin.audio-tracks.index')}
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-dusk hover:text-amberdeep"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to audio tracks</span>
        </Link>
        <h1 className="font-story text-3xl font-bold text-bark">
          {isEdit ? track.title : 'New audio track'}
        </h1>
      </div>

      {isEdit ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-bark bg-limestone p-4 shadow-[0_3px_0_#2B1D14]">
          <div className="flex flex-wrap items-center gap-2.5">
            <AdminStatusBadge value={track.status} />
            <AdminStatusBadge value={track.category} />
            {track.hasAsset ? (
              <span className="rounded-full bg-parchment px-2.5 py-0.5 text-xs font-bold text-olive">
                ✓ MP3 on private disk
              </span>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href={route('members.bedtime')}
              className="storybook-btn inline-flex items-center gap-1.5 rounded-xl bg-dusk px-4 py-2 text-xs font-extrabold text-parchment hover:bg-duskdeep sm:text-sm"
            >
              <Headphones className="h-4 w-4" aria-hidden="true" />
              Preview in player
            </Link>
            {track.status === 'draft' ? (
              <Link
                href={route('admin.audio-tracks.publish', track.id)}
                method="post"
                as="button"
                className="storybook-btn rounded-xl bg-olive px-5 py-2 text-xs font-extrabold text-parchment hover:bg-[#5B6E4A] sm:text-sm"
              >
                Publish Live
              </Link>
            ) : (
              <Link
                href={route('admin.audio-tracks.unpublish', track.id)}
                method="post"
                as="button"
                className="storybook-btn rounded-xl bg-coral px-5 py-2 text-xs font-extrabold text-parchment hover:bg-coralLight sm:text-sm"
              >
                Unpublish
              </Link>
            )}
          </div>
        </div>
      ) : null}

      <StorybookCard className="bg-white p-6 sm:p-8">
        <form onSubmit={submit} className="space-y-6">
          <div className="grid gap-5 md:grid-cols-2">
            <TextField
              label="Title"
              id="track_title"
              value={data.title}
              onChange={(value) => setData('title', value)}
              error={errors.title}
            />
            <TextField
              label="Slug"
              id="track_slug"
              value={data.slug}
              onChange={(value) => setData('slug', value)}
              error={errors.slug}
            />
            <TextField
              label="Duration (seconds)"
              id="track_duration"
              value={data.duration_seconds}
              onChange={(value) => setData('duration_seconds', value)}
              error={errors.duration_seconds}
            />
            <TextField
              label="Sort order"
              id="track_sort"
              value={data.sort}
              onChange={(value) => setData('sort', value)}
              error={errors.sort}
            />
            <div>
              <label htmlFor="track_category" className="admin-label">
                Playlist Category
              </label>
              <select
                id="track_category"
                className="admin-control"
                value={data.category}
                onChange={(event) => setData('category', event.target.value)}
              >
                <option value="bedtime">🌙 Bedtime (Sleep timer enabled)</option>
                <option value="morning">☀️ Morning (No sleep timer)</option>
              </select>
              {errors.category ? <p className="mt-1 text-xs font-extrabold text-coral">{errors.category}</p> : null}
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border-2 border-bark/20 bg-parchment p-5">
            <div>
              <label className="admin-label">MP3 audio file (private disk)</label>
              <input
                type="file"
                accept="audio/mpeg,audio/mp3"
                className="mt-2 block w-full text-xs font-bold text-bark file:mr-3 file:rounded-xl file:border-2 file:border-bark file:bg-limestone file:px-4 file:py-2 file:text-xs file:font-extrabold hover:file:bg-amberglow"
                onChange={(event) => setData('file', event.target.files?.[0] ?? null)}
              />
            </div>

            <div className="grid gap-5 border-t border-sanddark pt-4 sm:grid-cols-2">
              <div>
                <label className="admin-label">Background desktop (16:9 WebP, public)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="mt-2 block w-full text-xs font-bold text-bark file:mr-3 file:rounded-xl file:border-2 file:border-bark file:bg-limestone file:px-3 file:py-1.5 file:text-xs file:font-extrabold"
                  onChange={(event) => setData('background_desktop', event.target.files?.[0] ?? null)}
                />
                {track?.backgroundDesktopUrl ? (
                  <img
                    src={track.backgroundDesktopUrl}
                    alt=""
                    className="mt-3 max-h-32 rounded-xl border-2 border-bark object-cover"
                  />
                ) : null}
              </div>

              <div>
                <label className="admin-label">Background phone (9:16 WebP, optional)</label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="mt-2 block w-full text-xs font-bold text-bark file:mr-3 file:rounded-xl file:border-2 file:border-bark file:bg-limestone file:px-3 file:py-1.5 file:text-xs file:font-extrabold"
                  onChange={(event) => setData('background_mobile', event.target.files?.[0] ?? null)}
                />
                {track?.backgroundMobileUrl ? (
                  <img
                    src={track.backgroundMobileUrl}
                    alt=""
                    className="mt-3 max-h-40 rounded-xl border-2 border-bark object-cover"
                  />
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t-2 border-sanddark pt-5">
            <StorybookButton type="submit" variant="amber" disabled={processing} className="rounded-xl px-7 py-3">
              Save track
            </StorybookButton>
            <Link
              href={route('admin.audio-tracks.index')}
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
