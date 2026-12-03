<?php

use App\Models\ContentRevision;
use App\Models\Episode;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Tests\Concerns\CreatesIngestTokens;

uses(RefreshDatabase::class, CreatesIngestTokens::class)->group('Sprint4');

it('lets admin apply a pending revision without sending mail', function (): void {
    Mail::fake();
    Notification::fake();

    $admin = User::factory()->create(['is_admin' => true]);
    $episode = Episode::factory()->published()->create([
        'slug' => 'apply-me',
        'summary' => 'Live summary',
    ]);

    $token = $this->mintIngestToken(['ingest:episodes'])->plainTextToken;
    $this->postJson('/api/v1/ingest/episodes', [
        'slug' => 'apply-me',
        'title' => $episode->title,
        'summary' => 'Ingest summary',
    ], [
        'Authorization' => 'Bearer '.$token,
        'Idempotency-Key' => 'apply-rev',
        'Accept' => 'application/json',
    ])->assertAccepted();

    $revision = ContentRevision::query()->where('status', 'pending')->first();
    expect($revision)->not->toBeNull();

    $this->actingAs($admin)
        ->post(route('admin.revisions.apply', $revision))
        ->assertRedirect();

    expect($episode->fresh()->summary)->toBe('Ingest summary')
        ->and($episode->fresh()->status)->toBe('published')
        ->and($revision->fresh()->status)->toBe('applied');

    Mail::assertNothingSent();
    Notification::assertNothingSent();
});

it('blocks guests from applying revisions', function (): void {
    $episode = Episode::factory()->published()->create();
    $revision = ContentRevision::query()->create([
        'subject_type' => $episode->getMorphClass(),
        'subject_id' => $episode->id,
        'payload' => ['summary' => 'x'],
        'source' => 'ingest',
        'status' => 'pending',
    ]);

    $this->post(route('admin.revisions.apply', $revision))->assertRedirect(route('admin.login'));
});
