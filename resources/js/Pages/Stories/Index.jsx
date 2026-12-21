import SectionHeading from '@/Components/SectionHeading';
import StorybookBadge from '@/Components/StorybookBadge';
import StorybookCard from '@/Components/StorybookCard';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, Link } from '@inertiajs/react';
import { BookOpen } from 'lucide-react';

export default function StoriesIndex({ series, stories = [] }) {
  return (
    <SiteLayout>
      <Head title={`${series.title} stories`} />

      <div className="mx-auto max-w-5xl space-y-8">
        <SectionHeading
          eyebrow="Read-Along Storybooks"
          title={series.title}
          description={series.description || 'Gentle written Bible stories adapted from NIrV Scripture for calm family reading.'}
        />

        {stories.length === 0 ? (
          <StorybookCard className="bg-limestone p-8 text-center">
            <p className="font-story text-xl font-bold text-bark">Written stories for {series.title} are on the way.</p>
          </StorybookCard>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2">
            {stories.map((story) => (
              <li key={story.slug}>
                <Link
                  href={`/stories/${series.slug}/${story.slug}`}
                  className="storybook-card flex h-full flex-col justify-between rounded-3xl bg-white p-6 transition hover:-translate-y-0.5 hover:bg-amberglow/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amberlamp"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      {story.bibleReference ? (
                        <StorybookBadge tone="amber">{story.bibleReference}</StorybookBadge>
                      ) : (
                        <StorybookBadge tone="olive">Read-Along</StorybookBadge>
                      )}
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-bark bg-limestone text-bark">
                        <BookOpen className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <h2 className="font-story text-xl font-bold text-bark">{story.title}</h2>
                  </div>
                  <p className="mt-5 text-xs font-extrabold uppercase tracking-wider text-dusk">
                    Read story together →
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SiteLayout>
  );
}
