import SiteLayout from '@/Layouts/SiteLayout';
import StorybookCard from '@/Components/StorybookCard';
import SectionHeading from '@/Components/SectionHeading';
import { Head, Link } from '@inertiajs/react';

export default function EpisodesIndex({ episodes = [] }) {
    return (
        <SiteLayout>
            <Head title="Episodes" />
            <div className="mx-auto max-w-5xl px-4 py-10">
                <SectionHeading eyebrow="Watch" title="Bible story episodes" />
                {episodes.length === 0 ? (
                    <p className="mt-6 text-lg">Published episodes will appear here soon.</p>
                ) : (
                    <ul className="mt-8 grid gap-6 sm:grid-cols-2">
                        {episodes.map((episode) => (
                            <li key={episode.slug}>
                                <StorybookCard className="h-full">
                                    <Link href={`/episodes/${episode.slug}`} className="block space-y-2">
                                        <h2 className="font-heading text-xl font-semibold">{episode.title}</h2>
                                        {episode.summary ? (
                                            <p className="text-base leading-relaxed">{episode.summary}</p>
                                        ) : null}
                                    </Link>
                                </StorybookCard>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </SiteLayout>
    );
}