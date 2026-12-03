import DraftPreviewBanner from '@/Components/DraftPreviewBanner';
import NirvCopyrightNotice from '@/Components/NirvCopyrightNotice';
import SectionHeading from '@/Components/SectionHeading';
import SiteLayout from '@/Layouts/SiteLayout';
import { Head, Link } from '@inertiajs/react';

export default function StoriesShow({ series, story, draftPreview = false }) {
    return (
        <SiteLayout>
            <Head title={story.title}>
                {draftPreview ? <meta name="robots" content="noindex, nofollow" /> : null}
            </Head>
            {draftPreview ? (
                <div className="mx-auto max-w-3xl px-4 pt-6">
                    <DraftPreviewBanner />
                </div>
            ) : null}
            <div className="mx-auto max-w-3xl px-4 pt-8">
                <Link href={`/stories/${series.slug}`} className="text-sm font-semibold underline">
                    Back to {series.title}
                </Link>
                {story.episodeSlug ? (
                    <Link href={`/episodes/${story.episodeSlug}`} className="ml-4 text-sm font-semibold underline">
                        Watch the episode
                    </Link>
                ) : null}
            </div>
            <article className="mx-auto max-w-3xl px-4 py-10 space-y-6">
                <SectionHeading title={story.title} />
                <p className="text-base font-semibold">{story.bibleReference} (NIrV)</p>
                {story.verseText ? (
                    <blockquote className="rounded-2xl border-[3px] border-ink bg-linen p-4 text-lg italic">
                        {story.verseText}
                    </blockquote>
                ) : null}
                <div className="space-y-4 text-lg leading-relaxed whitespace-pre-line">{story.body}</div>
                {story.verseText || story.bibleReference ? <NirvCopyrightNotice className="pt-4" /> : null}
            </article>
        </SiteLayout>
    );
}