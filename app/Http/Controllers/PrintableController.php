<?php

namespace App\Http\Controllers;

use App\Models\Printable;
use App\Services\Entitlements\Entitlements;
use App\Services\Printables\PrintablePreviewStorage;
use App\Services\Seo\JsonLdBuilder;
use App\Support\I18n;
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
            'title' => I18n::t('web.seo.printables_index_title', ['app' => config('app.name')]),
            'description' => I18n::t('web.seo.printables_index_description'),
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/printables',
        ]);
    }

    public function show(Request $request, string $slug, JsonLdBuilder $jsonLdBuilder)
    {
        $printable = Printable::query()
            ->published()
            ->where('slug', $slug)
            ->with(['episode:id,slug,title,translations', 'files.mediaAsset', 'previews.mediaAsset'])
            ->firstOrFail();

        $entitlements = Entitlements::for($request->user());
        $firstPreview = $printable->previews->first();
        $ogImage = $firstPreview
            ? PrintablePreviewStorage::publicUrlForPath($firstPreview->mediaAsset?->path)
            : null;

        $canonical = rtrim((string) config('site.canonical_url'), '/').'/printables/'.$printable->slug;
        $title = $printable->translated('title');
        $summary = $printable->translated('summary');
        $description = $printable->translated('description');

        return $this->renderInertiaWithSeo('Printables/Show', [
            'printable' => $this->detail($printable, $entitlements),
            'subscriptionsLive' => (bool) config('membership.subscriptions_live'),
        ], [
            'title' => $title.' | '.config('app.name'),
            'description' => $summary ?? $description ?? I18n::t('web.seo.printable_default_description'),
            'canonical' => $canonical,
            'og' => [
                'title' => $title,
                'description' => $summary ?? '',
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
            'title' => $printable->translated('title'),
            'summary' => $printable->translated('summary'),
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
            'title' => $printable->translated('title'),
            'summary' => $printable->translated('summary'),
            'description' => $printable->translated('description'),
            'ageRange' => $printable->age_range,
            'access' => $printable->access,
            'verseText' => $printable->translated('verse_text'),
            'verseReference' => $printable->translated('verse_reference'),
            'verseNotice' => $printable->translated('verse_notice'),
            'episode' => $printable->episode ? [
                'slug' => $printable->episode->slug,
                'title' => $printable->episode->translated('title'),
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
                    'label' => $file->translated('label') ?: $file->source_name,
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
