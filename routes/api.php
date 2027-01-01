<?php

use App\Http\Controllers\Api\V1\App\AuthController as AppAuthController;
use App\Http\Controllers\Api\V1\App\BootstrapController as AppBootstrapController;
use App\Http\Controllers\Api\V1\App\CatalogController as AppCatalogController;
use App\Http\Controllers\Api\V1\App\EntitlementsController as AppEntitlementsController;
use App\Http\Controllers\Api\V1\App\GoogleAuthController as AppGoogleAuthController;
use App\Http\Controllers\Api\V1\App\ProgressController as AppProgressController;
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
use App\Http\Middleware\SetApiLocale;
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

Route::prefix('v1/app')
    ->middleware([SetApiLocale::class])
    ->name('api.v1.app.')
    ->group(function () {
        Route::get('bootstrap', AppBootstrapController::class)
            ->name('bootstrap');

        Route::get('episodes', [AppCatalogController::class, 'episodes'])
            ->name('episodes');

        Route::get('stories', [AppCatalogController::class, 'stories'])
            ->name('stories');

        Route::get('audio', [AppCatalogController::class, 'audio'])
            ->name('audio');

        Route::get('printables', [AppCatalogController::class, 'printables'])
            ->name('printables');

        Route::get('entitlements', AppEntitlementsController::class)
            ->name('entitlements');

        Route::post('auth/login', [AppAuthController::class, 'login'])
            ->middleware('throttle:login')
            ->name('auth.login');

        Route::post('auth/google/nonce', [AppGoogleAuthController::class, 'nonce'])
            ->middleware(['payload.max', 'throttle:google-nonce'])
            ->name('auth.google.nonce');

        Route::post('auth/google', [AppGoogleAuthController::class, 'authenticate'])
            ->middleware(['payload.max', 'throttle:google-auth'])
            ->name('auth.google');

        Route::middleware(['auth:sanctum', 'active'])->group(function () {
            Route::post('auth/logout', [AppAuthController::class, 'logout'])
                ->name('auth.logout');

            Route::post('auth/google/link', [AppGoogleAuthController::class, 'link'])
                ->middleware(['payload.max', 'throttle:google-auth'])
                ->name('auth.google.link');

            Route::post('auth/google/unlink', [AppGoogleAuthController::class, 'unlink'])
                ->middleware(['payload.max', 'throttle:google-auth'])
                ->name('auth.google.unlink');

            Route::post('auth/account/delete', [AppGoogleAuthController::class, 'deleteAccount'])
                ->middleware(['payload.max', 'throttle:password-reset'])
                ->name('auth.account.delete');

            Route::get('progress', [AppProgressController::class, 'show'])
                ->name('progress.show');

            Route::post('progress', [AppProgressController::class, 'store'])
                ->name('progress.store');
        });
    });
