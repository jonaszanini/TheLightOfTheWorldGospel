import SectionHeading from '@/Components/SectionHeading';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookButton from '@/Components/StorybookButton';
import StorybookCard from '@/Components/StorybookCard';
import AdminLayout from '@/Layouts/AdminLayout';
import { Head, Link } from '@inertiajs/react';

export default function AdminDashboard({ draftCounts, draftEpisodes, draftStories, seriesTotal, pendingRevisions = [] }) {
  return (
    <AdminLayout title="Dashboard">
      <Head title="Admin dashboard">
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <SectionHeading eyebrow="Draft queue" title="Review before publish" />

      {pendingRevisions.length > 0 ? (
        <StorybookCard className="mt-6 p-5">
          <h2 className="font-display text-xl font-bold text-ink">Pending ingest revisions</h2>
          <ul className="mt-4 space-y-3">
            {pendingRevisions.map((revision) => (
              <li key={revision.id} className="flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-ink">
                <span>
                  {revision.subjectType} · {revision.subjectTitle} ({revision.diffCount} field changes)
                </span>
                {revision.subjectType === 'Episode' && revision.subjectId ? (
                  <Link href={route('admin.episodes.edit', revision.subjectId)} className="underline">
                    Review
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        </StorybookCard>
      ) : null}

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StorybookCard className="p-5">
          <p className="font-display text-sm font-semibold text-ink/70">Draft episodes</p>
          <p className="mt-2 font-display text-3xl font-bold text-ink">{draftCounts.episodes}</p>
        </StorybookCard>
        <StorybookCard className="p-5">
          <p className="font-display text-sm font-semibold text-ink/70">Draft stories</p>
          <p className="mt-2 font-display text-3xl font-bold text-ink">{draftCounts.stories}</p>
        </StorybookCard>
        <StorybookCard className="p-5">
          <p className="font-display text-sm font-semibold text-ink/70">Bible books (series)</p>
          <p className="mt-2 font-display text-3xl font-bold text-ink">{seriesTotal}</p>
          <p className="mt-2 text-xs font-semibold text-ink/70">Series have no draft state; manage them under Series.</p>
        </StorybookCard>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="font-display text-xl font-bold text-ink">Draft episodes</h2>
          <ul className="mt-4 space-y-3">
            {draftEpisodes.length === 0 ? (
              <li className="text-sm font-semibold text-ink/70">No draft episodes.</li>
            ) : (
              draftEpisodes.map((episode) => (
                <li key={episode.id}>
                  <StorybookCard className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="font-display font-bold text-ink">{episode.title}</p>
                      <div className="mt-1 flex flex-wrap gap-2">
                        <StorybookBadge tone="meadow">{episode.videoType}</StorybookBadge>
                        <StorybookBadge tone="linen">{episode.slug}</StorybookBadge>
                        {episode.source === 'ingest' ? (
                          <StorybookBadge tone="coral">From ingest</StorybookBadge>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link href={route('admin.episodes.edit', episode.id)}>
                        <StorybookButton className="bg-sky px-4 py-2 text-sm text-ink">Edit</StorybookButton>
                      </Link>
                      <a href={route('admin.preview.episodes', episode.id)}>
                        <StorybookButton className="bg-cream px-4 py-2 text-sm text-ink">Preview</StorybookButton>
                      </a>
                    </div>
                  </StorybookCard>
                </li>
              ))
            )}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-xl font-bold text-ink">Draft stories</h2>
          <ul className="mt-4 space-y-3">
            {draftStories.length === 0 ? (
              <li className="text-sm font-semibold text-ink/70">No draft stories.</li>
            ) : (
              draftStories.map((story) => (
                <li key={story.id}>
                  <StorybookCard className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="font-display font-bold text-ink">{story.title}</p>
                      <p className="mt-1 text-sm font-semibold text-ink/70">
                        {story.seriesTitle ? `${story.seriesTitle} · ` : ''}
                        {story.slug}
                      </p>
                      {story.source === 'ingest' ? (
                        <StorybookBadge tone="coral" className="mt-2">
                          From ingest
                        </StorybookBadge>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link href={route('admin.stories.edit', story.id)}>
                        <StorybookButton className="bg-sky px-4 py-2 text-sm text-ink">Edit</StorybookButton>
                      </Link>
                      <a href={route('admin.preview.stories', story.id)}>
                        <StorybookButton className="bg-cream px-4 py-2 text-sm text-ink">Preview</StorybookButton>
                      </a>
                    </div>
                  </StorybookCard>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </AdminLayout>
  );
}