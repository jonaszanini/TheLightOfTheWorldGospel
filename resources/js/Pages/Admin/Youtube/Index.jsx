import AdminPagination from '@/Components/Admin/AdminPagination';
import AdminStatusBadge from '@/Components/Admin/AdminStatusBadge';
import InputError from '@/Components/InputError';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { formatDurationLabel } from '@/data/storybookCatalog';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
  ExternalLink,
  Eye,
  ImageDown,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Youtube,
} from 'lucide-react';
import { useMemo, useState } from 'react';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'episode', label: 'Episodes' },
  { key: 'short', label: 'Shorts' },
  { key: 'published', label: 'Published' },
  { key: 'draft', label: 'Drafts' },
];

export default function AdminYoutubeIndex({
  channelUrl = '',
  channelId = '',
  stats = {},
  episodes,
}) {
  const { errors: pageErrors } = usePage().props;
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [syncing, setSyncing] = useState(false);
  const [fetchingThumbs, setFetchingThumbs] = useState(false);
  const [publishNewOnSync, setPublishNewOnSync] = useState(true);

  const importForm = useForm({
    youtube_url: '',
    video_type: 'auto',
    publish_now: true,
  });

  const submitImport = (event) => {
    event.preventDefault();
    importForm.post(route('admin.youtube.import-url'), {
      preserveScroll: true,
      onSuccess: () => importForm.reset('youtube_url'),
    });
  };

  const handleSyncFeed = () => {
    setSyncing(true);
    router.post(
      route('admin.youtube.sync-feed'),
      { publish_new: publishNewOnSync },
      {
        preserveScroll: true,
        onFinish: () => setSyncing(false),
      },
    );
  };

  const handleFetchThumbnails = () => {
    setFetchingThumbs(true);
    router.post(
      route('admin.youtube.fetch-thumbnails'),
      {},
      {
        preserveScroll: true,
        onFinish: () => setFetchingThumbs(false),
      },
    );
  };

  const handleDelete = (episode) => {
    if (!window.confirm(`Delete "${episode.title}" from the site? YouTube itself is not affected.`)) {
      return;
    }

    router.delete(route('admin.episodes.destroy', episode.id), {
      preserveScroll: true,
    });
  };

  const rows = useMemo(() => {
    const list = Array.isArray(episodes?.data) ? episodes.data : [];
    const q = query.trim().toLowerCase();

    return list.filter((ep) => {
      if (activeFilter === 'episode' && ep.videoType !== 'episode') {
        return false;
      }
      if (activeFilter === 'short' && ep.videoType !== 'short') {
        return false;
      }
      if (activeFilter === 'published' && ep.status !== 'published') {
        return false;
      }
      if (activeFilter === 'draft' && ep.status !== 'draft') {
        return false;
      }
      if (!q) {
        return true;
      }
      return `${ep.title ?? ''} ${ep.youtubeId ?? ''} ${ep.bibleReference ?? ''} ${ep.slug ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [episodes?.data, query, activeFilter]);

  return (
    <AdminLayout title="YouTube Channel Manager">
      <Head title="YouTube Channel Manager">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      {/* Page Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-block rounded-full border border-bark bg-amberglow px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-widest text-bark">
            Channel Sync &amp; Importer
          </span>
          <h1 className="mt-2 font-story text-3xl font-bold text-bark">YouTube Channel Videos</h1>
          <p className="mt-0.5 text-sm font-semibold text-barksoft">
            Add new videos from your channel by URL or sync the RSS feed — thumbnails are saved locally (first-party).
          </p>
        </div>

        {channelUrl ? (
          <a
            href={channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="storybook-btn inline-flex shrink-0 items-center gap-2 rounded-xl bg-parchment px-4 py-2.5 text-xs font-extrabold text-bark hover:bg-amberglow sm:text-sm"
          >
            <Youtube className="h-4 w-4 text-coral" aria-hidden="true" />
            <span>Open Channel</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        ) : null}
      </div>

      {/* Top 2-Column Action Cards */}
      <div className="mb-7 grid gap-6 lg:grid-cols-12">
        {/* Add Single Video by URL */}
        <StorybookCard className="overflow-hidden rounded-3xl bg-white lg:col-span-7">
          <div className="border-b-2 border-bark bg-amberglow/70 px-6 py-4">
            <h2 className="flex items-center gap-2 font-story text-xl font-bold text-bark">
              <Plus className="h-5 w-5" aria-hidden="true" />
              <span>Add New Video by URL or ID</span>
            </h2>
            <p className="mt-0.5 text-xs font-bold text-barksoft">
              Paste a YouTube link (watch, youtu.be, Shorts) or 11-character ID to fetch title, description, duration, Scripture, and thumbnail automatically.
            </p>
          </div>

          <form onSubmit={submitImport} className="space-y-4 p-6">
            <div>
              <label htmlFor="youtube_url" className="admin-label">
                YouTube URL or Video ID
              </label>
              <input
                id="youtube_url"
                type="text"
                placeholder="https://www.youtube.com/watch?v=... or https://www.youtube.com/shorts/..."
                value={importForm.data.youtube_url}
                onChange={(event) => importForm.setData('youtube_url', event.target.value)}
                className="admin-control"
                required
              />
              <InputError message={importForm.errors.youtube_url} className="mt-1.5" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="video_type" className="admin-label">
                  Video Type
                </label>
                <select
                  id="video_type"
                  value={importForm.data.video_type}
                  onChange={(event) => importForm.setData('video_type', event.target.value)}
                  className="admin-control"
                >
                  <option value="auto">Auto-detect (Recommended)</option>
                  <option value="episode">Episode / Meditation (16:9)</option>
                  <option value="short">Short (9:16)</option>
                </select>
                <InputError message={importForm.errors.video_type} className="mt-1.5" />
              </div>

              <div className="flex items-end pb-1">
                <label className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl border-2 border-bark/20 bg-parchment px-3.5 py-2.5 text-sm font-bold text-bark">
                  <input
                    type="checkbox"
                    checked={importForm.data.publish_now}
                    onChange={(event) => importForm.setData('publish_now', event.target.checked)}
                    className="h-4 w-4 rounded border-2 border-bark accent-olive"
                  />
                  <span>Publish live immediately</span>
                </label>
              </div>
            </div>

            <div className="pt-1">
              <StorybookButton
                type="submit"
                variant="amber"
                disabled={importForm.processing}
                className="gap-2 rounded-xl px-6 py-3 text-sm"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{importForm.processing ? 'Fetching from YouTube...' : 'Add Video'}</span>
              </StorybookButton>
            </div>
          </form>
        </StorybookCard>

        {/* Sync Channel RSS & Thumbnails */}
        <StorybookCard className="flex flex-col justify-between overflow-hidden rounded-3xl bg-white lg:col-span-5">
          <div>
            <div className="border-b-2 border-bark bg-dusklight px-6 py-4">
              <h2 className="flex items-center gap-2 font-story text-xl font-bold text-bark">
                <RefreshCw className="h-5 w-5" aria-hidden="true" />
                <span>Sync Channel Feed</span>
              </h2>
              <p className="mt-0.5 text-xs font-bold text-barksoft">
                Channel ID: <code className="rounded bg-parchment px-1.5 py-0.5 text-bark">{channelId}</code>
              </p>
            </div>

            <div className="space-y-4 p-6">
              <p className="text-sm font-semibold leading-relaxed text-barksoft">
                Pull the latest uploads from the official YouTube RSS feed (up to the 15 newest videos) and save their covers locally.
              </p>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border-2 border-bark/20 bg-parchment px-3.5 py-2.5 text-sm font-bold text-bark">
                <input
                  type="checkbox"
                  checked={publishNewOnSync}
                  onChange={(event) => setPublishNewOnSync(event.target.checked)}
                  className="h-4 w-4 rounded border-2 border-bark accent-olive"
                />
                <span>Auto-publish new videos</span>
              </label>

              <InputError message={pageErrors?.sync} />

              <div className="flex flex-col gap-2.5">
                <StorybookButton
                  type="button"
                  variant="dusk"
                  disabled={syncing}
                  onClick={handleSyncFeed}
                  className="w-full gap-2 rounded-xl px-5 py-3 text-sm"
                >
                  <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>{syncing ? 'Syncing channel RSS...' : 'Sync Latest from Channel RSS'}</span>
                </StorybookButton>

                <StorybookButton
                  type="button"
                  variant="limestone"
                  disabled={fetchingThumbs}
                  onClick={handleFetchThumbnails}
                  className="w-full gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm"
                >
                  <ImageDown className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {fetchingThumbs
                      ? 'Downloading thumbnails...'
                      : `Fetch Missing Thumbnails (${stats.missingThumbnails ?? 0})`}
                  </span>
                </StorybookButton>
              </div>
            </div>
          </div>
        </StorybookCard>
      </div>

      {/* KPI Summary Strip */}
      <div className="mb-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StorybookCard className="bg-limestone p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-barksoft">Total Videos</p>
          <p className="mt-1 font-story text-3xl font-bold text-bark">{stats.total ?? 0}</p>
        </StorybookCard>
        <StorybookCard className="bg-olivelight/80 p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-barksoft">Published Episodes</p>
          <p className="mt-1 font-story text-3xl font-bold text-bark">{stats.publishedEpisodes ?? 0}</p>
        </StorybookCard>
        <StorybookCard className="bg-dusklight/70 p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-barksoft">Published #Shorts</p>
          <p className="mt-1 font-story text-3xl font-bold text-bark">{stats.publishedShorts ?? 0}</p>
        </StorybookCard>
        <StorybookCard className="bg-amberglow/65 p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-barksoft">Drafts Waiting</p>
          <p className="mt-1 font-story text-3xl font-bold text-bark">{stats.drafts ?? 0}</p>
        </StorybookCard>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border-2 border-bark bg-limestone/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-barksoft" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, Scripture, or YouTube ID..."
            className="w-full rounded-xl border-2 border-bark bg-white py-2 pl-9 pr-3 text-sm font-bold text-bark placeholder:text-barksoft/60 focus:outline-none focus:ring-2 focus:ring-amberlamp"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              onClick={() => setActiveFilter(filter.key)}
              className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                activeFilter === filter.key
                  ? 'border-bark bg-dusk text-parchment'
                  : 'border-bark/30 bg-parchment text-bark hover:bg-white'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Videos Table */}
      <StorybookCard className="overflow-hidden rounded-3xl bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b-2 border-bark bg-limestone text-xs font-extrabold uppercase tracking-wider text-bark">
                <th className="px-5 py-3.5">Video</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sanddark">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-sm font-semibold text-barksoft">
                    No videos match your filter. Add a new YouTube URL above or sync your channel feed.
                  </td>
                </tr>
              ) : (
                rows.map((ep) => {
                  const durationLabel = formatDurationLabel(ep.durationSeconds, '');
                  const ytUrl = ep.youtubeId
                    ? ep.videoType === 'short'
                      ? `https://www.youtube.com/shorts/${ep.youtubeId}`
                      : `https://www.youtube.com/watch?v=${ep.youtubeId}`
                    : null;

                  return (
                    <tr key={ep.id} className="transition hover:bg-parchment/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          <div className="h-14 w-24 shrink-0 overflow-hidden rounded-xl border-2 border-bark bg-limestone">
                            {ep.thumbnailUrl ? (
                              <img
                                src={ep.thumbnailUrl}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[10px] font-extrabold text-barksoft">
                                No cover
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="line-clamp-1 font-story text-base font-bold text-bark">{ep.title}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-barksoft">
                              {ep.bibleReference ? (
                                <span className="max-w-[200px] truncate rounded-full border border-bark/30 bg-amberglow/60 px-2 py-0.5 text-[10px] font-extrabold text-bark">
                                  {ep.bibleReference}
                                </span>
                              ) : null}
                              {durationLabel ? <span>{durationLabel}</span> : null}
                              {ytUrl ? (
                                <a
                                  href={ytUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-dusk hover:underline"
                                >
                                  <span>{ep.youtubeId}</span>
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <AdminStatusBadge value={ep.videoType} />
                      </td>

                      <td className="px-4 py-3.5">
                        <AdminStatusBadge value={ep.status} />
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {ep.status === 'draft' ? (
                            <Link
                              href={route('admin.episodes.publish', ep.id)}
                              method="post"
                              as="button"
                              preserveScroll
                              className="storybook-btn rounded-xl bg-olive px-3 py-1.5 text-xs font-extrabold text-parchment hover:bg-[#5B6E4A]"
                            >
                              Publish
                            </Link>
                          ) : (
                            <Link
                              href={route('admin.episodes.unpublish', ep.id)}
                              method="post"
                              as="button"
                              preserveScroll
                              className="storybook-btn rounded-xl bg-limestone px-3 py-1.5 text-xs font-extrabold text-bark hover:bg-sanddark"
                            >
                              Unpublish
                            </Link>
                          )}

                          <a
                            href={route('admin.preview.episodes', ep.id)}
                            className="storybook-btn inline-flex items-center justify-center rounded-xl bg-parchment p-2 text-bark hover:bg-limestone"
                            title="Preview"
                            aria-label={`Preview ${ep.title}`}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>

                          <Link
                            href={route('admin.episodes.edit', ep.id)}
                            className="storybook-btn inline-flex items-center justify-center rounded-xl bg-dusk p-2 text-parchment hover:bg-duskdeep"
                            title="Edit"
                            aria-label={`Edit ${ep.title}`}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDelete(ep)}
                            className="storybook-btn inline-flex items-center justify-center rounded-xl bg-coral/15 p-2 text-coral hover:bg-coral hover:text-parchment"
                            title="Delete"
                            aria-label={`Delete ${ep.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </StorybookCard>

      <AdminPagination links={episodes?.links} />
    </AdminLayout>
  );
}
