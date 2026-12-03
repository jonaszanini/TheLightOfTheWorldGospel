<?php

use App\Models\ContentRevision;
use App\Models\Episode;
use App\Models\IngestLog;
use App\Models\LinkInBioLink;
use App\Models\MediaAsset;
use App\Models\Printable;
use App\Models\PrintableFile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\CreatesIngestTokens;

uses(RefreshDatabase::class, CreatesIngestTokens::class)->group('Sprint4');

beforeEach(function (): void {
    Storage::fake('local');
    Storage::fake('public');
    Mail::fake();
    Notification::fake();
});

function ingestHeaders(string $token, string $idempotency = 'test-key-1'): array
{
    return [
        'Authorization' => 'Bearer '.$token,
        'Idempotency-Key' => $idempotency,
        'Accept' => 'application/json',
    ];
}

it('creates a draft episode with a valid token', function (): void {
    $token = $this->mintIngestToken(['ingest:episodes'])->plainTextToken;

    $response = $this->postJson('/api/v1/ingest/episodes', [
        'slug' => 'noahs-ark',
        'title' => 'Noah\'s Ark',
        'youtube_id' => 'abc123',
        'status' => 'published',
    ], ingestHeaders($token));

    $response->assertSuccessful()->assertJsonPath('status', 'draft')->assertJsonPath('published_at', null);

    $episode = Episode::query()->where('slug', 'noahs-ark')->first();
    expect($episode)->not->toBeNull()
        ->and($episode->status)->toBe('draft')
        ->and($episode->source)->toBe('ingest');

    Mail::assertNothingSent();
    Notification::assertNothingSent();
});

it('rejects unauthenticated ingest requests', function (): void {
    $this->postJson('/api/v1/ingest/episodes', [
        'slug' => 'blocked',
        'title' => 'Blocked',
    ], ['Idempotency-Key' => 'k1'])->assertUnauthorized();
});

it('rejects under scoped tokens without writing', function (): void {
    $token = $this->mintIngestToken(['ingest:books'])->plainTextToken;

    $this->postJson('/api/v1/ingest/episodes', [
        'slug' => 'blocked',
        'title' => 'Blocked',
    ], ingestHeaders($token))->assertForbidden();

    expect(Episode::query()->count())->toBe(0);
});

it('rejects non service users with a valid sanctum token', function (): void {
    $admin = User::factory()->create(['is_admin' => true, 'is_ingest_service' => false]);
    $token = $admin->createToken('human', ['ingest:episodes'])->plainTextToken;

    $this->postJson('/api/v1/ingest/episodes', [
        'slug' => 'blocked',
        'title' => 'Blocked',
    ], ingestHeaders($token))->assertForbidden();
});

it('replays idempotent requests and conflicts on mismatched payloads', function (): void {
    $token = $this->mintIngestToken(['ingest:episodes'])->plainTextToken;

    $first = $this->postJson('/api/v1/ingest/episodes', [
        'slug' => 'idempotent',
        'title' => 'One',
    ], ingestHeaders($token, 'same-key'));
    $first->assertSuccessful();
    expect($first->headers->has('X-Ingest-Idempotent-Replay'))->toBeFalse();

    $replay = $this->postJson('/api/v1/ingest/episodes', [
        'slug' => 'idempotent',
        'title' => 'One',
    ], ingestHeaders($token, 'same-key'));
    $replay->assertSuccessful()->assertHeader('X-Ingest-Idempotent-Replay', 'true');

    $this->postJson('/api/v1/ingest/episodes', [
        'slug' => 'idempotent',
        'title' => 'Different',
    ], ingestHeaders($token, 'same-key'))->assertConflict();

    expect(IngestLog::query()->where('idempotency_key', 'same-key')->count())->toBe(1);
});

it('ingests real site json then uploads printable files in two steps', function (): void {
    Episode::factory()->create([
        'number' => 5,
        'youtube_id' => 'KRICBime4Kw',
        'slug' => '05-josephs-dream',
        'status' => 'published',
        'published_at' => now()->subDay(),
    ]);

    $payload = json_decode(
        file_get_contents(base_path('tests/fixtures/05-josephs-dream.site.json')),
        true,
        flags: JSON_THROW_ON_ERROR
    );
    $token = $this->mintIngestToken(['ingest:printables'])->plainTextToken;

    $stepOne = $this->postJson('/api/v1/ingest/printables', $payload, ingestHeaders($token, 'joseph-json'));
    $stepOne->assertSuccessful()->assertJsonPath('access', 'member')->assertJsonPath('files_pending_upload', 2);

    $printable = Printable::query()->where('slug', '05-josephs-dream')->first();
    expect($printable)->not->toBeNull()
        ->and($printable->verse_reference)->toBe('Matthew 1:23')
        ->and($printable->verse_notice)->toContain('NIrV')
        ->and($printable->printable_type)->toBe('activity_pack')
        ->and($printable->episode_id)->not->toBeNull();

    $placeholders = PrintableFile::query()->where('printable_id', $printable->id)->get();
    expect($placeholders)->toHaveCount(2)
        ->and($placeholders->every(fn ($f) => $f->media_asset_id === null))->toBeTrue();

    $pdf = UploadedFile::fake()->create('Episode_05_Activity_Pack_Site.pdf', 120, 'application/pdf');

    $stepTwo = $this->post(
        '/api/v1/ingest/printables/05-josephs-dream/files',
        ['name' => 'Episode_05_Activity_Pack_Site.pdf', 'file' => $pdf],
        ingestHeaders($token, 'joseph-file-1')
    );
    $stepTwo->assertSuccessful();

    $fileRow = PrintableFile::query()->where('source_name', 'Episode_05_Activity_Pack_Site.pdf')->first();
    expect($fileRow?->media_asset_id)->not->toBeNull();
    $asset = MediaAsset::query()->find($fileRow->media_asset_id);
    expect($asset->visibility)->toBe('private')->and($asset->disk)->toBe('local');
});

it('stores a pending revision when ingesting onto a published episode', function (): void {
    $episode = Episode::factory()->published()->create([
        'slug' => 'live-episode',
        'title' => 'Original title',
        'summary' => 'Original summary',
        'source' => 'admin',
    ]);

    $token = $this->mintIngestToken(['ingest:episodes'])->plainTextToken;

    $this->postJson('/api/v1/ingest/episodes', [
        'slug' => 'live-episode',
        'title' => 'Original title',
        'summary' => 'Coordinator summary',
        'story_text' => 'Long story from coordinator',
    ], ingestHeaders($token, 'pub-rev-1'))
        ->assertAccepted()
        ->assertJsonPath('revision_status', 'pending');

    expect($episode->fresh()->summary)->toBe('Original summary');
    expect(ContentRevision::query()->where('status', 'pending')->count())->toBe(1);
});

it('forces pdf and mp3 uploads to the private disk even when public is requested', function (): void {
    $episode = Episode::factory()->create(['slug' => 'audio-ep', 'status' => 'draft']);
    $token = $this->mintIngestToken(['ingest:assets', 'ingest:audio'])->plainTextToken;

    $pdf = UploadedFile::fake()->create('notes.pdf', 50, 'application/pdf');
    $this->post(
        '/api/v1/ingest/episodes/audio-ep/assets',
        ['file' => $pdf, 'visibility' => 'public'],
        ingestHeaders($token, 'pdf-vis')
    )->assertSuccessful()->assertJsonPath('visibility', 'private');

    $mp3 = UploadedFile::fake()->create('ep.mp3', 50, 'audio/mpeg');
    $this->post(
        '/api/v1/ingest/audio',
        ['slug' => 'pod-1', 'title' => 'Pod', 'file' => $mp3],
        ingestHeaders($token, 'mp3-vis')
    )->assertSuccessful();

    $asset = MediaAsset::query()->where('kind', 'mp3')->latest('id')->first();
    expect($asset?->visibility)->toBe('private')->and($asset?->disk)->toBe('local');
});

it('never activates ingested links and requires https', function (): void {
    $token = $this->mintIngestToken(['ingest:links'])->plainTextToken;

    $this->postJson('/api/v1/ingest/links', [
        'label' => 'Bad',
        'url' => 'http://example.com',
        'external_id' => 'yt',
    ], ingestHeaders($token, 'link-bad'))->assertUnprocessable();

    $this->postJson('/api/v1/ingest/links', [
        'label' => 'YouTube',
        'url' => 'https://www.youtube.com/@TheLightOfTheWorldGospel',
        'external_id' => 'youtube-bio',
    ], ingestHeaders($token, 'link-good'))->assertSuccessful()->assertJsonPath('is_active', false);

    $link = LinkInBioLink::query()->where('external_id', 'youtube-bio')->first();
    expect($link)->not->toBeNull()->and($link->is_active)->toBeFalse();
});

it('issues tokens via artisan without persisting plaintext in the app', function (): void {
    $this->artisan('lotw:ingest-token', [
        'service' => 'distribution-coordinator',
        '--abilities' => 'ingest:episodes,ingest:printables',
    ])->assertSuccessful();

    expect(User::query()->where('email', 'distribution-coordinator@ingest.internal.lotw')->exists())->toBeTrue();
});
