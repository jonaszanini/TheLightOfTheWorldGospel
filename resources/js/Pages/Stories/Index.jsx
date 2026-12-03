import SiteLayout from '@/Layouts/SiteLayout';
import SectionHeading from '@/Components/SectionHeading';
import StorybookCard from '@/Components/StorybookCard';
import { Head, Link } from '@inertiajs/react';

export default function StoriesIndex({ series, stories = [] }) {
    return (
        <SiteLayout>
            <Head title={`${series.title} stories`} />
            <div className="mx-auto max-w-5xl px-4 py-10">
                <SectionHeading eyebrow="Read" title={series.title} />
                {series.description ? <p className="mt-4 text-lg">{series.description}</p> : null}
                <ul className="mt-8 grid gap-6 sm:grid-cols-2">
                    {stories.map((story) => (
                        <li key={story.slug}>
                            <StorybookCard>
                                <Link
                                    href={`/stories/${series.slug}/${story.slug}`}
                                    className="block space-y-2"
                                >
                                    <h2 className="font-heading text-xl font-semibold">{story.title}</h2>
                                    <p className="text-sm font-semibold">{story.bibleReference}</p>
                                </Link>
                            </StorybookCard>
                        </li>
                    ))}
                </ul>
            </div>
        </SiteLayout>
    );
}