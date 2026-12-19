<?php

use App\Models\NewsletterSubscriber;
use App\Services\BookBonus\HeartPeaceJournalBonus;
use App\Services\Security\AdultGate;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

it('renders the heart peace bonus page with noindex signals', function () {
    Storage::fake('local');

    $response = $this->get(route('heart-peace-k4r.show'));

    $response->assertOk();
    $response->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    $response->assertSee('<meta name="robots" content="noindex, nofollow">', false);

    $response->assertInertia(fn ($page) => $page
        ->component('HeartPeace/Bonus')
        ->where('pdfReady', false));
});

it('shows coming soon on the bonus page when the pdf is missing', function () {
    Storage::fake('local');

    $this->get(route('heart-peace-k4r.show'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('pdfReady', false));
});

it('returns 404 on download when the pdf is missing', function () {
    Storage::fake('local');

    $this->get(route('heart-peace-k4r.download'))
        ->assertNotFound();
});

it('serves the pdf download with attachment headers when the file exists', function () {
    Storage::fake('local');

    $path = HeartPeaceJournalBonus::storagePath();
    Storage::disk('local')->put($path, '%PDF-1.4 fake journal');

    $response = $this->get(route('heart-peace-k4r.download'));

    $response->assertOk();
    $response->assertHeader('Content-Type', 'application/pdf');
    $response->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    $cacheControl = (string) $response->headers->get('Cache-Control');
    expect($cacheControl)->toContain('no-cache');
    expect($cacheControl)->toContain('must-revalidate');

    $disposition = (string) $response->headers->get('Content-Disposition');
    expect($disposition)->toContain('attachment');
    expect($disposition)->toContain('heart-peace-30-day-journal.pdf');
});

it('enables download on the bonus page when the pdf exists', function () {
    Storage::fake('local');
    Storage::disk('local')->put(HeartPeaceJournalBonus::storagePath(), '%PDF-1.4');

    $this->get(route('heart-peace-k4r.show'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('pdfReady', true));
});

it('permanently redirects brave bonus to heart peace k4r', function () {
    $this->get('/brave-bonus')
        ->assertRedirect('/heart-peace-k4r')
        ->assertStatus(301);
});

it('omits bonus urls from the sitemap', function () {
    $content = $this->get('/sitemap.xml')->assertOk()->getContent();

    expect($content)->not->toContain('/heart-peace-k4r');
    expect($content)->not->toContain('/brave-bonus');
});

it('does not link bonus pages from public navigation on the home page', function () {
    $html = $this->get(route('home'))->assertOk()->getContent();

    expect($html)->not->toContain('/heart-peace-k4r');
    expect($html)->not->toContain('/brave-bonus');
});

it('redirects heart peace newsletter signup to the parental gate when not passed', function () {
    $this->post(route('heart-peace-k4r.newsletter'), [
        'email' => 'parent@example.com',
        'consent' => true,
    ])->assertRedirect(route('parents.show'));

    expect(session('url.intended'))->toBe(route('heart-peace-k4r.show'));
});

it('stores heart peace newsletter signup behind the parental gate without sending mail', function () {
    Notification::fake();

    $this->withSession([AdultGate::SESSION_PASSED_AT => now()->toIso8601String()])
        ->post(route('heart-peace-k4r.newsletter'), [
            'email' => 'parent@example.com',
            'consent' => true,
            'marketing_consent' => true,
        ])
        ->assertRedirect(route('heart-peace-k4r.show'));

    $this->assertDatabaseHas('newsletter_subscribers', [
        'email' => 'parent@example.com',
        'source' => 'heart-peace-k4r',
    ]);

    expect(NewsletterSubscriber::query()->where('email', 'parent@example.com')->first()?->marketing_consent_at)
        ->not->toBeNull();

    Notification::assertNothingSent();
});
