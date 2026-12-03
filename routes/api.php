<?php

use App\Http\Controllers\Api\V1\Ingest\AudioIngestController;
use App\Http\Controllers\Api\V1\Ingest\BookIngestController;
use App\Http\Controllers\Api\V1\Ingest\CopyIngestController;
use App\Http\Controllers\Api\V1\Ingest\EpisodeAssetIngestController;
use App\Http\Controllers\Api\V1\Ingest\EpisodeIngestController;
use App\Http\Controllers\Api\V1\Ingest\LinkIngestController;
use App\Http\Controllers\Api\V1\Ingest\PrintableFileIngestController;
use App\Http\Controllers\Api\V1\Ingest\PrintableIngestController;
use App\Http\Controllers\Api\V1\Ingest\PrintablePreviewIngestController;
use App\Http\Controllers\Api\V1\Ingest\StoryIngestController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1/ingest')
    ->middleware(['auth:sanctum', 'ingest.service', 'throttle:ingest'])
    ->group(function () {
        Route::post('episodes', [EpisodeIngestController::class, 'store'])
            ->middleware('ingest.ability:ingest:episodes');

        Route::post('episodes/{slug}/assets', [EpisodeAssetIngestController::class, 'store'])
            ->middleware('ingest.ability:ingest:assets');

        Route::post('stories', [StoryIngestController::class, 'store'])
            ->middleware('ingest.ability:ingest:stories');

        Route::post('printables', [PrintableIngestController::class, 'store'])
            ->middleware('ingest.ability:ingest:printables');

        Route::post('printables/{slug}/files', [PrintableFileIngestController::class, 'store'])
            ->middleware('ingest.ability:ingest:printables');

        Route::post('printables/{slug}/previews', [PrintablePreviewIngestController::class, 'store'])
            ->middleware('ingest.ability:ingest:printables');

        Route::post('lead-magnets', [CopyIngestController::class, 'storeLeadMagnet'])
            ->middleware('ingest.ability:ingest:copy');

        Route::post('email-copies', [CopyIngestController::class, 'storeEmailCopy'])
            ->middleware('ingest.ability:ingest:copy');

        Route::post('audio', [AudioIngestController::class, 'store'])
            ->middleware('ingest.ability:ingest:audio');

        Route::post('books', [BookIngestController::class, 'store'])
            ->middleware('ingest.ability:ingest:books');

        Route::post('links', [LinkIngestController::class, 'store'])
            ->middleware('ingest.ability:ingest:links');
    });
