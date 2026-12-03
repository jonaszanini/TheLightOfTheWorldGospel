import SiteLayout from '@/Layouts/SiteLayout';
import SectionHeading from '@/Components/SectionHeading';
import { Head, Link } from '@inertiajs/react';

export default function EpisodesShow({ episode }) {
    const embedUrl = episode.youtubeId
        ? `https://www.youtube-nocookie.com/embed/${episode.youtubeId}`
        : null;

    return (
        <SiteLayout>
            <Head title={episode.title} />
            <div className="mx-auto max-w-4xl px-4 py-10 space-y-8">
                <SectionHeading title={episode.title} />
                {episode.bibleReference ? (
                    <p className="text-base font-semibold">{episode.bibleReference} (NIrV)</p>
                ) : null}
                {embedUrl ? (
                    <div className="aspect-video overflow-hidden rounded-2xl border-[3px] border-ink shadow-storybook">
                        <iframe
                            title={episode.title}
                            src={embedUrl}
                            className="h-full w-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </div>
                ) : null}
                {episode.summary ? <p className="text-lg leading-relaxed">{episode.summary}</p> : null}
                {episode.story?.seriesSlug && episode.story?.slug ? (
                    <Link
                        href={`/stories/${episode.story.seriesSlug}/${episode.story.slug}`}
                        className="font-semibold underline"
                    >
                        Read the written story
                    </Link>
                ) : null}
            </div>
        </SiteLayout>
    );
}