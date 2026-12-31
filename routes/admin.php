<?php

use App\Http\Controllers\Admin\AudioTrackAdminController;
use App\Http\Controllers\Admin\Auth\AdminAuthenticatedSessionController;
use App\Http\Controllers\Admin\ContentRevisionController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EpisodeAdminController;
use App\Http\Controllers\Admin\PreviewController;
use App\Http\Controllers\Admin\PrintableAdminController;
use App\Http\Controllers\Admin\PublishController;
use App\Http\Controllers\Admin\SeriesAdminController;
use App\Http\Controllers\Admin\StoryAdminController;
use App\Http\Controllers\Admin\UserAdminController;
use App\Http\Controllers\Admin\YoutubeChannelAdminController;
use Illuminate\Support\Facades\Route;

Route::middleware(['web', 'admin.noindex'])->prefix('admin')->name('admin.')->group(function () {
    Route::middleware('guest')->group(function () {
        Route::get('login', [AdminAuthenticatedSessionController::class, 'create'])->name('login');
        Route::post('login', [AdminAuthenticatedSessionController::class, 'store'])
            ->middleware('throttle:6,1')
            ->name('login.store');
    });

    Route::middleware('auth')->group(function () {
        Route::post('logout', [AdminAuthenticatedSessionController::class, 'destroy'])
            ->middleware('admin')
            ->name('logout');

        Route::middleware('admin')->group(function () {
            Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

            Route::resource('episodes', EpisodeAdminController::class)->except(['show']);
            Route::post('episodes/{episode}/publish', [PublishController::class, 'publishEpisode'])->name('episodes.publish');
            Route::post('episodes/{episode}/unpublish', [PublishController::class, 'unpublishEpisode'])->name('episodes.unpublish');
            Route::get('preview/episodes/{episode}', [PreviewController::class, 'episode'])->name('preview.episodes');

            Route::get('youtube', [YoutubeChannelAdminController::class, 'index'])->name('youtube.index');
            Route::post('youtube/import-url', [YoutubeChannelAdminController::class, 'importUrl'])->name('youtube.import-url');
            Route::post('youtube/sync-feed', [YoutubeChannelAdminController::class, 'syncFeed'])->name('youtube.sync-feed');
            Route::post('youtube/fetch-thumbnails', [YoutubeChannelAdminController::class, 'fetchThumbnails'])->name('youtube.fetch-thumbnails');

            Route::resource('stories', StoryAdminController::class)->except(['show']);
            Route::post('stories/{story}/publish', [PublishController::class, 'publishStory'])->name('stories.publish');
            Route::post('stories/{story}/unpublish', [PublishController::class, 'unpublishStory'])->name('stories.unpublish');
            Route::get('preview/stories/{story}', [PreviewController::class, 'story'])->name('preview.stories');

            Route::resource('series', SeriesAdminController::class)->except(['show']);

            Route::resource('printables', PrintableAdminController::class)->except(['show']);
            Route::post('printables/{printable}/previews', [PrintableAdminController::class, 'storePreview'])->name('printables.previews.store');
            Route::post('printables/{printable}/publish', [PublishController::class, 'publishPrintable'])->name('printables.publish');
            Route::post('printables/{printable}/unpublish', [PublishController::class, 'unpublishPrintable'])->name('printables.unpublish');
            Route::get('preview/printables/{printable}', [PreviewController::class, 'printable'])->name('preview.printables');

            Route::resource('audio-tracks', AudioTrackAdminController::class)->except(['show']);
            Route::post('audio-tracks/{audio_track}/publish', [PublishController::class, 'publishAudioTrack'])->name('audio-tracks.publish');
            Route::post('audio-tracks/{audio_track}/unpublish', [PublishController::class, 'unpublishAudioTrack'])->name('audio-tracks.unpublish');

            Route::post('revisions/{revision}/apply', [ContentRevisionController::class, 'apply'])->name('revisions.apply');
            Route::post('revisions/{revision}/discard', [ContentRevisionController::class, 'discard'])->name('revisions.discard');

            Route::get('users', [UserAdminController::class, 'index'])->name('users.index');
            Route::post('users', [UserAdminController::class, 'store'])->name('users.store');
            Route::patch('users/{user}/plan', [UserAdminController::class, 'updatePlan'])->name('users.update-plan');
            Route::patch('users/{user}/status', [UserAdminController::class, 'toggleStatus'])->name('users.toggle-status');
            Route::patch('users/{user}/password', [UserAdminController::class, 'resetPassword'])->name('users.reset-password');
        });
    });
});
