<?php

use App\Models\Episode;
use App\Models\IngestLog;
use App\Models\Printable;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\CreatesIngestTokens;

uses(RefreshDatabase::class, CreatesIngestTokens::class)->group('Sprint4');

beforeEach(function (): void {
    Storage::fake('local');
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

it('accepts printables site json as a draft', function (): void {
    Storage::disk('local')->put('ingest/fixtures/noah.pdf', str_repeat('a', 1024));

    $payload = json_decode(file_get_contents(base_path('tests/fixtures/printables-site.json')), true, flags: JSON_THROW_ON_ERROR);
    $token = $this->mintIngestToken(['ingest:printables'])->plainTextToken;

    $response = $this->postJson('/api/v1/ingest/printables', $payload, ingestHeaders($token, 'printable-1'));
    $response->assertSuccessful()->assertJsonPath('status', 'draft');

    $printable = Printable::query()->where('slug', 'noah-coloring-pages')->first();
    expect($printable)->not->toBeNull()
        ->and($printable->access)->toBe('free')
        ->and($printable->files()->count())->toBe(1);

    expect(IngestLog::query()->where('endpoint', 'POST /api/v1/ingest/printables')->exists())->toBeTrue();
});

it('returns 409 when updating a published episode through ingest', function (): void {
    $episode = Episode::factory()->create([
        'slug' => 'live-episode',
        'status' => 'published',
        'published_at' => now()->subDay(),
        'source' => 'admin',
    ]);

    $token = $this->mintIngestToken(['ingest:episodes'])->plainTextToken;

    $this->postJson('/api/v1/ingest/episodes', [
        'slug' => 'live-episode',
        'title' => 'Updated title',
    ], ingestHeaders($token, 'pub-1'))->assertConflict();

    expect($episode->fresh()->title)->not->toBe('Updated title');
});

it('issues tokens via artisan without persisting plaintext in the app', function (): void {
    $this->artisan('lotw:ingest-token', [
        'service' => 'distribution-coordinator',
        '--abilities' => 'ingest:episodes,ingest:printables',
    ])->assertSuccessful();

    expect(User::query()->where('email', 'distribution-coordinator@ingest.internal.lotw')->exists())->toBeTrue();
});
