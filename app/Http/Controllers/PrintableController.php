<?php

namespace App\Http\Controllers;

use App\Models\Printable;
use App\Services\Entitlements\Entitlements;
use App\Services\Printables\PrintablePreviewStorage;
use App\Services\Seo\JsonLdBuilder;
use Illuminate\Http\Request;

class PrintableController extends Controller
{
    public function index()
    {
        $printables = Printable::query()
            ->published()
            ->with(['episode:id,slug,title', 'previews.mediaAsset'])
            ->orderByDesc('published_at')
            ->get()
            ->map(fn (Printable $printable) => $this->listItem($printable));

        return $this->renderInertiaWithSeo('Printables/Index', [
            'printables' => $printables,
        ], [
            'title' => 'Printable activities | '.config('app.name'),
            'description' => 'Coloring sheets and calm Sunday School activity packs for families. Preview pages here; downloads for verified adult accounts.',
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/printables',
        ]);
    }

    public function show(Request $request, string $slug, JsonLdBuilder $jsonLdBuilder)
    {
        $printable = Printable::query()
            ->published()
            ->where('slug', $slug)
            ->with(['episode:id,slug,title', 'files.mediaAsset', 'previews.mediaAsset'])
            ->firstOrFail();

        $entitlements = Entitlements::for($request->user());
        $firstPreview = $printable->previews->first();
        $ogImage = $firstPreview
            ? PrintablePreviewStorage::publicUrlForPath($firstPreview->mediaAsset?->path)
            : null;

        $canonical = rtrim((string) config('site.canonical_url'), '/').'/printables/'.$printable->slug;

        return $this->renderInertiaWithSeo('Printables/Show', [
            'printable' => $this->detail($printable, $entitlements),
            'subscriptionsLive' => (bool) config('membership.subscriptions_live'),
        ], [
            'title' => $printable->title.' | '.config('app.name'),
            'description' => $printable->summary ?? $printable->description ?? 'Printable Bible activities for families.',
            'canonical' => $canonical,
            'og' => [
                'title' => $printable->title,
                'description' => $printable->summary ?? '',
                'image' => $ogImage,
                'url' => $canonical,
                'type' => 'article',
            ],
            'json_ld' => [
                $jsonLdBuilder->organization(),
                $jsonLdBuilder->creativeWorkFromPrintable($printable, $ogImage),
            ],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function listItem(Printable $printable): array
    {
        $previewUrl = null;
        $first = $printable->previews->first();
        if ($first?->mediaAsset) {
            $previewUrl = PrintablePreviewStorage::publicUrlForPath($first->mediaAsset->path);
        }

        return [
            'slug' => $printable->slug,
            'title' => $printable->title,
            'summary' => $printable->summary,
            'ageRange' => $printable->age_range,
            'access' => $printable->access,
            'previewUrl' => $previewUrl,
            'episodeSlug' => $printable->episode?->slug,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function detail(Printable $printable, Entitlements $entitlements): array
    {
        return [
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
            'showMembershipCard' => $printable->access === 'member' && ! $entitlements->hasActiveMembership(),
            'showLoginCta' => ! $entitlements->isVerifiedAdult(),
        ];
    }
}
