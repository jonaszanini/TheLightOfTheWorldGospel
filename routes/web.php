<?php

use App\Http\Controllers\AccountDeletionController;
use App\Http\Controllers\AudioTrackStreamController;
use App\Http\Controllers\BedtimeAudioPlaybackController;
use App\Http\Controllers\BedtimeAudioTeaserController;
use App\Http\Controllers\Billing\StripeWebhookController;
use App\Http\Controllers\Billing\WaitlistUnsubscribeController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\EpisodeController;
use App\Http\Controllers\HeartPeaceBonusController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\LeadMagnetDownloadController;
use App\Http\Controllers\LegalController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\MembersBedtimeController;
use App\Http\Controllers\MembersController;
use App\Http\Controllers\ParentGateController;
use App\Http\Controllers\PlayController;
use App\Http\Controllers\PrintableController;
use App\Http\Controllers\PrintableDownloadController;
use App\Http\Controllers\PrintableFileStreamController;
use App\Http\Controllers\RobotsController;
use App\Http\Controllers\RssController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\StoryController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::post('/locale', LocaleController::class)->name('locale.update');

Route::redirect('/brave-bonus', '/heart-peace-k4r', 301);

Route::middleware(['private.noindex'])->prefix('heart-peace-k4r')->group(function () {
    Route::get('/', [HeartPeaceBonusController::class, 'show'])->name('heart-peace-k4r.show');
    Route::get('/download', [HeartPeaceBonusController::class, 'download'])
        ->middleware('throttle:bonus-download')
        ->name('heart-peace-k4r.download');
    Route::post('/newsletter', [HeartPeaceBonusController::class, 'storeNewsletter'])
        ->middleware(['adult.gate', 'throttle:register'])
        ->name('heart-peace-k4r.newsletter');
});

Route::get('/episodes', [EpisodeController::class, 'index'])->name('episodes.index');
Route::get('/episodes/{slug}', [EpisodeController::class, 'show'])->name('episodes.show');

Route::get('/stories/{book}', [StoryController::class, 'index'])->name('stories.index');
Route::get('/stories/{book}/{slug}', [StoryController::class, 'show'])->name('stories.show');

Route::redirect('/play/good_shepherd', '/play/good-shepherd');
Route::redirect('/play/boat_of_peace', '/play/boat-of-peace');
Route::redirect('/play/follow_the_star', '/play/follow-the-star');
Route::get('/play', [PlayController::class, 'index'])->name('play.index');
Route::get('/play/good-shepherd', [PlayController::class, 'goodShepherd'])->name('play.good-shepherd');
Route::get('/play/boat-of-peace', [PlayController::class, 'boatOfPeace'])->name('play.boat-of-peace');
Route::get('/play/follow-the-star', [PlayController::class, 'followTheStar'])->name('play.follow-the-star');

Route::get('/printables', [PrintableController::class, 'index'])->name('printables.index');
Route::get('/printables/{slug}', [PrintableController::class, 'show'])->name('printables.show');
Route::get('/printables/{printable:slug}/files/{file}/download', PrintableDownloadController::class)
    ->middleware(['auth', 'verified', 'adult.gate'])
    ->name('printables.files.download');
Route::get('/printables/{printable}/files/{file}/stream', PrintableFileStreamController::class)
    ->middleware('private.noindex')
    ->name('printables.files.stream');

Route::get('/bedtime-audio', BedtimeAudioTeaserController::class)->name('bedtime-audio.show');

Route::get('/members/bedtime', MembersBedtimeController::class)
    ->middleware(['auth', 'verified', 'private.noindex'])
    ->name('members.bedtime');
Route::get('/members/bedtime/tracks/{track:slug}/playback', BedtimeAudioPlaybackController::class)
    ->middleware(['auth', 'verified', 'private.noindex'])
    ->name('members.bedtime.playback');
Route::get('/members/bedtime/tracks/{track}/stream', AudioTrackStreamController::class)
    ->middleware('private.noindex')
    ->name('members.bedtime.stream');

Route::get('/sitemap.xml', SitemapController::class)->name('sitemap');
Route::get('/rss.xml', RssController::class)->name('rss');
Route::get('/robots.txt', RobotsController::class)->name('robots');

Route::get('/privacy', [LegalController::class, 'privacy'])->name('privacy');
Route::get('/terms', [LegalController::class, 'terms'])->name('terms');
Route::get('/account/delete', [AccountDeletionController::class, 'show'])->name('account.delete.show');

Route::get('/contact', [ContactController::class, 'create'])->name('contact.create');
Route::post('/contact', [ContactController::class, 'store'])
    ->middleware('throttle:contact')
    ->name('contact.store');

Route::get('/parents', [ParentGateController::class, 'show'])
    ->middleware(['private.noindex', 'throttle:adult-gate'])
    ->name('parents.show');

Route::post('/parents', [ParentGateController::class, 'store'])
    ->middleware(['private.noindex', 'throttle:adult-gate'])
    ->name('parents.store');

Route::get('/members', [MembersController::class, 'index'])
    ->middleware(['auth', 'verified', 'member', 'private.noindex'])
    ->name('members.index');

Route::post('/stripe/webhook', StripeWebhookController::class)
    ->name('cashier.webhook');

Route::get('/waitlist/unsubscribe', WaitlistUnsubscribeController::class)
    ->middleware('private.noindex')
    ->name('waitlist.unsubscribe');

Route::get('/lead-magnet/{slug}/download', LeadMagnetDownloadController::class)
    ->middleware('private.noindex')
    ->name('lead-magnet.download');
