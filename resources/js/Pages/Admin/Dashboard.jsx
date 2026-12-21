import AdminStatusBadge from '@/Components/Admin/AdminStatusBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';
import { Eye, Pencil, Plus, Youtube } from 'lucide-react';

export default function AdminDashboard({
  draftCounts,
  draftEpisodes = [],
  draftStories = [],
  seriesTotal = 0,
  pendingRevisions = [],
}) {
  return (
    <AdminLayout title="Dashboard">
      <Head title="Admin dashboard">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      {/* Top Action Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-block rounded-full border border-bark bg-olivelight px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-widest text-olive">
            Draft Queue &amp; Publishing
          </span>
          <h1 className="mt-2 font-story text-3xl font-bold text-bark">Review before publish</h1>
          <p className="mt-1 text-sm font-semibold text-barksoft">
            Manage calm episodes, written read-along stories, Bible series, printable calm packs, and bedtime audio.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <StorybookButton href={route('admin.youtube.index')} variant="dusk" className="gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm">
            <Youtube className="h-4 w-4" aria-hidden="true" />
            YouTube Manager
          </StorybookButton>
          <StorybookButton href={route('admin.episodes.create')} variant="amber" className="gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Episode
          </StorybookButton>
          <StorybookButton href={route('admin.stories.create')} variant="dusk" className="gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Story
          </StorybookButton>
          <StorybookButton href={route('admin.printables.create')} variant="olive" className="gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Printable
          </StorybookButton>
          <StorybookButton href={route('admin.audio-tracks.create')} variant="limestone" className="gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Audio
          </StorybookButton>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StorybookCard className="bg-amberglow/55 p-5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-barksoft">Draft Episodes</p>
          <p className="mt-2 font-story text-4xl font-bold text-bark">{draftCounts.episodes}</p>
          <Link href={route('admin.episodes.index')} className="mt-3 inline-block text-xs font-extrabold text-dusk hover:underline">
            Manage episodes →
          </Link>
        </StorybookCard>

        <StorybookCard className="bg-dusklight/60 p-5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-barksoft">Draft Stories</p>
          <p className="mt-2 font-story text-4xl font-bold text-bark">{draftCounts.stories}</p>
          <Link href={route('admin.stories.index')} className="mt-3 inline-block text-xs font-extrabold text-dusk hover:underline">
            Manage stories →
          </Link>
        </StorybookCard>

        <StorybookCard className="bg-olivelight/75 p-5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-barksoft">Bible Books (Series)</p>
          <p className="mt-2 font-story text-4xl font-bold text-bark">{seriesTotal}</p>
          <Link href={route('admin.series.index')} className="mt-3 inline-block text-xs font-extrabold text-dusk hover:underline">
            Manage series →
          </Link>
        </StorybookCard>

        <StorybookCard className="bg-limestone p-5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-barksoft">Pending Revisions</p>
          <p className="mt-2 font-story text-4xl font-bold text-bark">{pendingRevisions.length}</p>
          <span className="mt-3 inline-block text-xs font-bold text-barksoft">
            {pendingRevisions.length === 0 ? 'All caught up' : 'Needs review'}
          </span>
        </StorybookCard>
      </div>

      {/* Pending Ingest Revisions */}
      {pendingRevisions.length > 0 ? (
        <StorybookCard className="mt-8 overflow-hidden rounded-3xl bg-white">
          <div className="border-b-2 border-bark bg-amberglow px-6 py-4">
            <h2 className="font-story text-xl font-bold text-bark">Pending Ingest Revisions</h2>
            <p className="text-xs font-bold text-barksoft">
              Proposed updates awaiting owner approval before modifying live fields.
            </p>
          </div>
          <ul className="divide-y divide-sanddark">
            {pendingRevisions.map((revision) => (
              <li key={revision.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-sm font-bold text-bark">
                <div className="flex flex-wrap items-center gap-2.5">
                  <AdminStatusBadge value="ingest" label={revision.subjectType} />
                  <span>{revision.subjectTitle}</span>
                  <span className="text-xs font-semibold text-barksoft">
                    ({revision.diffCount} field changes)
                  </span>
                </div>
                {revision.subjectType === 'Episode' && revision.subjectId ? (
                  <StorybookButton
                    href={route('admin.episodes.edit', revision.subjectId)}
                    variant="dusk"
                    className="rounded-xl px-4 py-1.5 text-xs"
                  >
                    Review changes
                  </StorybookButton>
                ) : null}
              </li>
            ))}
          </ul>
        </StorybookCard>
      ) : null}

      {/* Draft Review Queues */}
      <div className="mt-9 grid gap-7 lg:grid-cols-2">
        {/* Draft Episodes */}
        <StorybookCard className="overflow-hidden rounded-3xl bg-white">
          <div className="flex items-center justify-between border-b-2 border-bark bg-limestone px-6 py-4">
            <h2 className="font-story text-xl font-bold text-bark">Draft Episodes</h2>
            <Link href={route('admin.episodes.index')} className="text-xs font-extrabold text-dusk hover:underline">
              View all →
            </Link>
          </div>
          {draftEpisodes.length === 0 ? (
            <p className="p-6 text-sm font-semibold text-barksoft">No draft episodes waiting for review.</p>
          ) : (
            <ul className="divide-y divide-sanddark">
              {draftEpisodes.map((episode) => (
                <li key={episode.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-story text-base font-bold text-bark">{episode.title}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <AdminStatusBadge value={episode.videoType} />
                      <span className="rounded-full bg-limestone px-2 py-0.5 text-[11px] font-bold text-barksoft">
                        {episode.slug}
                      </span>
                      {episode.source === 'ingest' ? <AdminStatusBadge value="ingest" label="From ingest" /> : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <a
                      href={route('admin.preview.episodes', episode.id)}
                      className="storybook-btn inline-flex items-center gap-1 rounded-xl bg-parchment px-3 py-1.5 text-xs font-extrabold text-bark hover:bg-limestone"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Preview
                    </a>
                    <Link
                      href={route('admin.episodes.edit', episode.id)}
                      className="storybook-btn inline-flex items-center gap-1 rounded-xl bg-dusk px-3 py-1.5 text-xs font-extrabold text-parchment hover:bg-duskdeep"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </StorybookCard>

        {/* Draft Stories */}
        <StorybookCard className="overflow-hidden rounded-3xl bg-white">
          <div className="flex items-center justify-between border-b-2 border-bark bg-limestone px-6 py-4">
            <h2 className="font-story text-xl font-bold text-bark">Draft Written Stories</h2>
            <Link href={route('admin.stories.index')} className="text-xs font-extrabold text-dusk hover:underline">
              View all →
            </Link>
          </div>
          {draftStories.length === 0 ? (
            <p className="p-6 text-sm font-semibold text-barksoft">No draft stories waiting for review.</p>
          ) : (
            <ul className="divide-y divide-sanddark">
              {draftStories.map((story) => (
                <li key={story.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-story text-base font-bold text-bark">{story.title}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      {story.seriesTitle ? (
                        <span className="rounded-full bg-dusklight px-2.5 py-0.5 text-[11px] font-extrabold text-bark">
                          {story.seriesTitle}
                        </span>
                      ) : null}
                      <span className="rounded-full bg-limestone px-2 py-0.5 text-[11px] font-bold text-barksoft">
                        {story.slug}
                      </span>
                      {story.source === 'ingest' ? <AdminStatusBadge value="ingest" label="From ingest" /> : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <a
                      href={route('admin.preview.stories', story.id)}
                      className="storybook-btn inline-flex items-center gap-1 rounded-xl bg-parchment px-3 py-1.5 text-xs font-extrabold text-bark hover:bg-limestone"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Preview
                    </a>
                    <Link
                      href={route('admin.stories.edit', story.id)}
                      className="storybook-btn inline-flex items-center gap-1 rounded-xl bg-dusk px-3 py-1.5 text-xs font-extrabold text-parchment hover:bg-duskdeep"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </StorybookCard>
      </div>
    </AdminLayout>
  );
}
