<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Episode;
use App\Models\Printable;
use App\Models\Story;
use App\Services\Entitlements\Entitlements;
use App\Services\Printables\PrintablePreviewStorage;
use App\Services\Seo\JsonLdBuilder;

class PreviewController extends Controller
{
    public function episode(Episode $episode, JsonLdBuilder $jsonLdBuilder)
    {
        $episode->load(['series', 'story']);

        $canonical = rtrim((string) config('site.canonical_url'), '/').'/episodes/'.$episode->slug;
        $thumbnail = $jsonLdBuilder->absoluteThumbnailUrl($episode);

        return $this->renderInertiaWithSeo('Episodes/Show', [
            'episode' => [
                'slug' => $episode->slug,
                'title' => $episode->title,
                'summary' => $episode->summary,
                'bibleReference' => $episode->bible_reference,
                'verseText' => $episode->verse_text,
                'ageRange' => $episode->age_range,
                'parentQuestions' => $episode->parent_questions ?? [],
                'youtubeId' => $episode->youtube_id,
                'videoType' => $episode->video_type,
                'thumbnailUrl' => $episode->thumbnailUrl(),
                'publishedAt' => $episode->published_at?->toIso8601String(),
                'series' => $episode->series ? [
                    'slug' => $episode->series->slug,
                    'title' => $episode->series->title,
                ] : null,
                'story' => $episode->story ? [
                    'slug' => $episode->story->slug,
                    'seriesSlug' => $episode->series?->slug,
                ] : null,
            ],
            'draftPreview' => true,
        ], [
            'title' => 'Draft preview: '.$episode->title,
            'description' => $episode->summary ?? 'Draft episode preview',
            'canonical' => $canonical,
            'robots' => 'noindex, nofollow',
            'og' => [
                'title' => $episode->title,
                'description' => $episode->summary ?? '',
                'image' => $thumbnail,
                'url' => $canonical,
                'type' => 'video.other',
            ],
            'json_ld' => [],
        ]);
    }

    public function printable(Printable $printable)
    {
        $printable->load(['episode:id,slug,title', 'files', 'previews.mediaAsset']);
        $entitlements = Entitlements::for(request()->user());

        $canonical = rtrim((string) config('site.canonical_url'), '/').'/printables/'.$printable->slug;

        return $this->renderInertiaWithSeo('Printables/Show', [
            'printable' => [
                'slug' => $printable->slug,
                'title' => $printable->title,
                'summary' => $printable->summary,
                'description' => $printable->description,
                'ageRange' => $printable->age_range,
                'access' => $printable->access,
                'verseText' => $printable->verse_text,
                'verseReference' => $printable->verse_reference,
                'verseNotice' => $printable->verse_notice,
                'episode' => $printable->episode ? [
                    'slug' => $printable->episode->slug,
                    'title' => $printable->episode->title,
                ] : null,
                'previews' => $printable->previews
                    ->map(fn ($preview) => PrintablePreviewStorage::publicUrlForPath($preview->mediaAsset?->path))
                    ->filter()
                    ->values()
                    ->all(),
                'files' => $printable->files
                    ->filter(fn ($file) => $file->media_asset_id !== null)
                    ->map(fn ($file) => [
                        'id' => $file->id,
                        'label' => $file->label ?: $file->source_name,
                        'pages' => $file->pages,
                    ])
                    ->values()
                    ->all(),
                'canDownload' => $entitlements->canDownloadPrintable($printable),
                'showMembershipCard' => false,
                'showLoginCta' => false,
            ],
            'subscriptionsLive' => (bool) config('membership.subscriptions_live'),
            'draftPreview' => true,
        ], [
            'title' => 'Draft preview: '.$printable->title,
            'description' => $printable->summary ?? 'Draft printable preview',
            'canonical' => $canonical,
            'robots' => 'noindex, nofollow',
            'og' => [
                'title' => $printable->title,
                'description' => $printable->summary ?? '',
                'url' => $canonical,
                'type' => 'article',
            ],
            'json_ld' => [],
        ]);
    }

    public function story(Story $story)
    {
        $story->load(['episode', 'series']);

        $series = $story->series;
        if ($series === null) {
            abort(404);
        }

        $canonical = rtrim((string) config('site.canonical_url'), '/').'/stories/'.$series->slug.'/'.$story->slug;

        return $this->renderInertiaWithSeo('Stories/Show', [
            'series' => [
                'slug' => $series->slug,
                'title' => $series->title,
            ],
            'story' => [
                'slug' => $story->slug,
                'title' => $story->title,
                'bibleReference' => $story->bible_reference,
                'verseText' => $story->verse_text,
                'body' => $story->body,
                'episodeSlug' => $story->episode?->slug,
            ],
            'draftPreview' => true,
        ], [
            'title' => 'Draft preview: '.$story->title,
            'description' => mb_substr(strip_tags((string) $story->body), 0, 160),
            'canonical' => $canonical,
            'robots' => 'noindex, nofollow',
            'og' => [
                'title' => $story->title,
                'description' => mb_substr(strip_tags((string) $story->body), 0, 160),
                'url' => $canonical,
                'type' => 'article',
            ],
            'json_ld' => [],
        ]);
    }
}
