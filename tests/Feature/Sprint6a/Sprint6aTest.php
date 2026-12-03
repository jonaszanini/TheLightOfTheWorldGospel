<?php

use App\Models\AudioTrack;
use App\Models\MediaAsset;
use App\Models\Printable;
use App\Models\User;
use App\Services\Security\SignedPrivateMedia;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Tests\Concerns\BuildsPrintableFixtures;
use Tests\Concerns\CreatesIngestTokens;
use Tests\Concerns\PassesAdultGate;

uses(RefreshDatabase::class, CreatesIngestTokens::class, BuildsPrintableFixtures::class, PassesAdultGate::class)->group('sprint6a');

function sprint6aIngestHeaders(string $token, string $idempotency = 'test-key-1'): array
{
    return [
        'Authorization' => 'Bearer '.$token,
        'Idempotency-Key' => $idempotency,
        'Accept' => 'application/json',
    ];
}

beforeEach(function (): void {
    Storage::fake('local');
    Storage::fake('public');
});

it('hides draft printables from the public site and sitemap', function (): void {
    Printable::query()->create([
        'slug' => 'draft-pack',
        'title' => 'Draft',
        'access' => 'free',
        'status' => 'draft',
    ]);

    $this->seedPrintableFixture(['slug' => 'live-pack', 'title' => 'Live']);

    $this->get('/printables/draft-pack')->assertNotFound();
    $this->get('/printables/live-pack')->assertSuccessful();

    $xml = $this->get('/sitemap.xml')->assertSuccessful()->getContent();
    expect($xml)->toContain('/printables/live-pack')
        ->and($xml)->not->toContain('draft-pack');
});

it('shows public preview urls on printable pages but never private pdf paths', function (): void {
    $printable = $this->seedPrintableFixture(['slug' => 'preview-pack', 'access' => 'member']);

    $html = $this->get('/printables/preview-pack')->assertSuccessful()->getContent();

    expect($html)->toContain('printables/previews/preview.webp')
        ->and($html)->toContain('/storage/')
        ->and($html)->not->toContain('secret.pdf')
        ->and($html)->not->toContain('application/pdf')
        ->and($html)->not->toContain('printables/secret');
});

it('forbids non members from downloading member printables', function (): void {
    $printable = $this->seedPrintableFixture(['slug' => 'member-pack', 'access' => 'member']);
    $file = $printable->files->first();
    $user = User::factory()->create();

    $this->withAdultGatePassed()
        ->actingAs($user)
        ->get(route('printables.files.download', [$printable->slug, $file->id]))
        ->assertForbidden();
});

it('allows members to download member printables via signed urls', function (): void {
    $printable = $this->seedPrintableFixture(['slug' => 'member-pack-2', 'access' => 'member']);
    $file = $printable->files->first();

    $user = User::factory()->create();
    $user->subscriptions()->create([
        'type' => 'default',
        'stripe_id' => 'sub_s6a',
        'stripe_status' => 'active',
        'stripe_price' => 'price_month',
        'quantity' => 1,
    ]);

    $response = $this->withAdultGatePassed()
        ->actingAs($user)
        ->get(route('printables.files.download', [$printable->slug, $file->id]))
        ->assertRedirect();

    $this->get($response->headers->get('Location'))->assertSuccessful();
});

it('allows verified adults to download free printables', function (): void {
    $printable = $this->seedPrintableFixture(['slug' => 'free-pack', 'access' => 'free']);
    $file = $printable->files->first();
    $user = User::factory()->create();

    $redirect = $this->withAdultGatePassed()
        ->actingAs($user)
        ->get(route('printables.files.download', [$printable->slug, $file->id]))
        ->assertRedirect();

    $this->get($redirect->headers->get('Location'))->assertSuccessful();
});

it('rejects expired or tampered printable signed urls', function (): void {
    $printable = $this->seedPrintableFixture();
    $file = $printable->files->first();

    $valid = URL::temporarySignedRoute(
        'printables.files.stream',
        now()->addMinute(),
        ['printable' => $printable->slug, 'file' => $file->id],
    );

    $this->get($valid)->assertSuccessful();

    $expired = URL::temporarySignedRoute(
        'printables.files.stream',
        now()->subMinute(),
        ['printable' => $printable->slug, 'file' => $file->id],
    );
    $this->get($expired)->assertForbidden();

    $tampered = preg_replace('/signature=[^&]+/', 'signature=invalid', $valid) ?: $valid;
    $this->get($tampered)->assertForbidden();
});

it('rejects preview ingest without the printables ability', function (): void {
    Printable::query()->create([
        'slug' => 'ingest-preview-blocked',
        'title' => 'Ingest',
        'access' => 'free',
        'status' => 'draft',
    ]);

    $wrongToken = $this->mintIngestToken(['ingest:books'])->plainTextToken;
    $this->withToken($wrongToken)
        ->post('/api/v1/ingest/printables/ingest-preview-blocked/previews', [
            'file' => UploadedFile::fake()->image('page.jpg'),
        ], ['Idempotency-Key' => 'preview-1', 'Accept' => 'application/json'])
        ->assertForbidden();
});

it('accepts preview ingest for draft printables', function (): void {
    $printable = Printable::query()->create([
        'slug' => 'ingest-preview',
        'title' => 'Ingest',
        'access' => 'free',
        'status' => 'draft',
    ]);

    $printableToken = $this->mintIngestToken(['ingest:printables'], 'preview-bot-2')->plainTextToken;

    $this->withToken($printableToken)
        ->post(
            '/api/v1/ingest/printables/ingest-preview/previews',
            ['file' => UploadedFile::fake()->image('page.jpg')],
            ['Idempotency-Key' => 'preview-2', 'Accept' => 'application/json'],
        )->assertSuccessful();

    expect($printable->fresh()->status)->toBe('draft');
});

it('forbids non members from bedtime playback urls', function (): void {
    Storage::disk('local')->put('audio/track.mp3', 'mp3-bytes');
    $asset = MediaAsset::query()->create([
        'disk' => 'local',
        'path' => 'audio/track.mp3',
        'kind' => 'mp3',
        'visibility' => 'private',
        'mime' => 'audio/mpeg',
        'size_bytes' => 9,
    ]);
    $track = AudioTrack::query()->create([
        'slug' => 'bedtime-1',
        'title' => 'Sleepy story',
        'asset_id' => $asset->id,
        'status' => 'published',
        'published_at' => now(),
    ]);

    $user = User::factory()->create();
    $this->actingAs($user)->getJson(route('members.bedtime.playback', $track->slug))->assertForbidden();

    $member = User::factory()->create();
    $member->subscriptions()->create([
        'type' => 'default',
        'stripe_id' => 'sub_audio',
        'stripe_status' => 'active',
        'stripe_price' => 'price_month',
        'quantity' => 1,
    ]);

    $json = $this->actingAs($member)->getJson(route('members.bedtime.playback', $track->slug))->assertSuccessful()->json();
    expect($json['url'] ?? '')->toBeString();

    $this->get($json['url'])->assertSuccessful();
});

it('serves audio streams with byte range support for signed urls', function (): void {
    Storage::disk('local')->put('audio/range-track.mp3', str_repeat('x', 400));
    $asset = MediaAsset::query()->create([
        'disk' => 'local',
        'path' => 'audio/range-track.mp3',
        'kind' => 'mp3',
        'visibility' => 'private',
        'mime' => 'audio/mpeg',
        'size_bytes' => 400,
    ]);
    $track = AudioTrack::query()->create([
        'slug' => 'range-track',
        'title' => 'Range track',
        'asset_id' => $asset->id,
        'status' => 'published',
        'published_at' => now(),
    ]);

    $url = URL::temporarySignedRoute(
        'members.bedtime.stream',
        now()->addMinutes(10),
        ['track' => $track->slug],
    );

    $response = $this->get($url, ['Range' => 'bytes=0-99']);

    $response->assertStatus(206)
        ->assertHeader('Accept-Ranges', 'bytes')
        ->assertHeader('Content-Type', 'audio/mpeg')
        ->assertHeader('Content-Length', '100');
});

it('shows bedtime empty state when no tracks are published', function (): void {
    $member = User::factory()->create();
    $member->subscriptions()->create([
        'type' => 'default',
        'stripe_id' => 'sub_empty',
        'stripe_status' => 'active',
        'stripe_price' => 'price_month',
        'quantity' => 1,
    ]);

    $this->actingAs($member)
        ->get('/members/bedtime')
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Members/Bedtime')
            ->where('canStream', true)
            ->where('tracks', []));
});

it('links home cards to printables and bedtime audio routes', function (): void {
    expect(file_get_contents(resource_path('js/Pages/Home.jsx')))
        ->toContain('printables.index')
        ->and(file_get_contents(resource_path('js/Pages/Home.jsx')))->toContain('bedtime-audio.show');
});

it('uses configured ttl for signed private media routes', function (): void {
    config(['site.signed_media_ttl_minutes' => 10]);
    $signed = app(SignedPrivateMedia::class);
    expect($signed->ttlMinutes())->toBe(10);
});

it('returns audio tracks with public background urls and keeps mp3 playback signed', function (): void {
    Storage::disk('local')->put('audio/private.mp3', 'mp3-data');
    Storage::disk('public')->put('audio/backgrounds/test-desktop.webp', 'webp-data');

    $mp3 = MediaAsset::query()->create([
        'disk' => 'local',
        'path' => 'audio/private.mp3',
        'kind' => 'mp3',
        'visibility' => 'private',
        'mime' => 'audio/mpeg',
        'size_bytes' => 8,
    ]);
    $bg = MediaAsset::query()->create([
        'disk' => 'public',
        'path' => 'audio/backgrounds/test-desktop.webp',
        'kind' => 'image',
        'visibility' => 'public',
        'mime' => 'image/webp',
        'size_bytes' => 9,
    ]);

    AudioTrack::query()->create([
        'slug' => 'bg-bedtime',
        'title' => 'Bedtime with art',
        'category' => 'bedtime',
        'asset_id' => $mp3->id,
        'background_desktop_asset_id' => $bg->id,
        'status' => 'published',
        'published_at' => now(),
    ]);

    AudioTrack::query()->create([
        'slug' => 'morning-only',
        'title' => 'Morning track',
        'category' => 'morning',
        'asset_id' => $mp3->id,
        'status' => 'published',
        'published_at' => now(),
    ]);

    $member = User::factory()->create();
    $member->subscriptions()->create([
        'type' => 'default',
        'stripe_id' => 'sub_bg',
        'stripe_status' => 'active',
        'stripe_price' => 'price_month',
        'quantity' => 1,
    ]);

    $response = $this->actingAs($member)
        ->get('/members/bedtime')
        ->assertSuccessful()
        ->assertInertia(fn ($inertia) => $inertia
            ->component('Members/Bedtime')
            ->has('tracks', 2));

    $tracks = $response->viewData('page')['props']['tracks'];
    $bedtime = collect($tracks)->firstWhere('slug', 'bg-bedtime');

    expect($bedtime['backgroundDesktopUrl'] ?? '')
        ->toContain('/storage/audio/backgrounds/test-desktop.webp')
        ->and($bedtime['backgroundDesktopUrl'] ?? '')->not->toContain('private.mp3');

    $json = $this->actingAs($member)->getJson(route('members.bedtime.playback', 'bg-bedtime'))->assertSuccessful()->json();
    expect($json['url'] ?? '')->toContain('signature=')
        ->and($json['url'] ?? '')->toContain('/stream')
        ->and($json['url'] ?? '')->not->toContain('audio/backgrounds');
});

it('exposes morning and bedtime categories on member audio tracks', function (): void {
    Storage::disk('local')->put('audio/x.mp3', 'x');
    $mp3 = MediaAsset::query()->create([
        'disk' => 'local',
        'path' => 'audio/x.mp3',
        'kind' => 'mp3',
        'visibility' => 'private',
        'mime' => 'audio/mpeg',
        'size_bytes' => 1,
    ]);

    AudioTrack::query()->create([
        'slug' => 'cat-bed',
        'title' => 'Bed',
        'category' => 'bedtime',
        'asset_id' => $mp3->id,
        'status' => 'published',
        'published_at' => now(),
    ]);
    AudioTrack::query()->create([
        'slug' => 'cat-morn',
        'title' => 'Morn',
        'category' => 'morning',
        'asset_id' => $mp3->id,
        'status' => 'published',
        'published_at' => now(),
    ]);

    $member = User::factory()->create();
    $member->subscriptions()->create([
        'type' => 'default',
        'stripe_id' => 'sub_cat',
        'stripe_status' => 'active',
        'stripe_price' => 'price_month',
        'quantity' => 1,
    ]);

    $tracks = $this->actingAs($member)
        ->get('/members/bedtime')
        ->assertSuccessful()
        ->viewData('page')['props']['tracks'];

    expect(collect($tracks)->pluck('category')->sort()->values()->all())->toBe(['bedtime', 'morning']);
});

it('lets admins preview draft tracks in the member player but hides them from members', function (): void {
    Storage::disk('local')->put('audio/draft.mp3', 'mp3');
    $mp3 = MediaAsset::query()->create([
        'disk' => 'local',
        'path' => 'audio/draft.mp3',
        'kind' => 'mp3',
        'visibility' => 'private',
        'mime' => 'audio/mpeg',
        'size_bytes' => 4,
    ]);

    AudioTrack::query()->create([
        'slug' => 'draft-bedtime-track',
        'title' => 'Draft lullaby',
        'category' => 'bedtime',
        'asset_id' => $mp3->id,
        'status' => 'draft',
        'published_at' => null,
    ]);

    AudioTrack::query()->create([
        'slug' => 'live-bedtime-track',
        'title' => 'Live lullaby',
        'category' => 'bedtime',
        'asset_id' => $mp3->id,
        'status' => 'published',
        'published_at' => now(),
    ]);

    $member = User::factory()->create();
    $member->subscriptions()->create([
        'type' => 'default',
        'stripe_id' => 'sub_draft_member',
        'stripe_status' => 'active',
        'stripe_price' => 'price_month',
        'quantity' => 1,
    ]);

    $memberTracks = $this->actingAs($member)
        ->get('/members/bedtime')
        ->assertSuccessful()
        ->viewData('page')['props']['tracks'];

    expect(collect($memberTracks)->pluck('slug')->all())->toBe(['live-bedtime-track']);

    $admin = User::factory()->create([
        'is_admin' => true,
        'email_verified_at' => now(),
        'adult_confirmed_at' => now(),
    ]);

    $adminTracks = $this->actingAs($admin)
        ->get('/members/bedtime')
        ->assertSuccessful()
        ->viewData('page')['props']['tracks'];

    expect(collect($adminTracks)->pluck('slug')->sort()->values()->all())
        ->toBe(['draft-bedtime-track', 'live-bedtime-track']);

    $draftRow = collect($adminTracks)->firstWhere('slug', 'draft-bedtime-track');
    expect($draftRow['isDraft'] ?? false)->toBeTrue();

    $this->actingAs($member)
        ->getJson(route('members.bedtime.playback', 'draft-bedtime-track'))
        ->assertNotFound();

    $this->actingAs($admin)
        ->getJson(route('members.bedtime.playback', 'draft-bedtime-track'))
        ->assertSuccessful();
});
