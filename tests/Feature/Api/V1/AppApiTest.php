<?php

use App\Models\AudioTrack;
use App\Models\Book;
use App\Models\Episode;
use App\Models\MediaAsset;
use App\Models\Printable;
use App\Models\Series;
use App\Models\Story;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\BuildsPrintableFixtures;

uses(RefreshDatabase::class, BuildsPrintableFixtures::class)->group('app-api');

beforeEach(function (): void {
    Storage::fake('local');
    Storage::fake('public');
});

function createActiveSubscriber(array $attributes = []): User
{
    $user = User::factory()->create($attributes);
    $user->subscriptions()->create([
        'type' => 'default',
        'stripe_id' => 'sub_app_'.uniqid(),
        'stripe_status' => 'active',
        'stripe_price' => 'price_monthly_cad',
        'quantity' => 1,
    ]);

    return $user;
}

function seedPublishedAudioTrack(string $slug = 'quiet-shepherd', string $title = 'Quiet Shepherd Lullaby'): AudioTrack
{
    Storage::disk('local')->put("audio/{$slug}.mp3", 'mp3-binary-content');

    $asset = MediaAsset::query()->create([
        'disk' => 'local',
        'path' => "audio/{$slug}.mp3",
        'kind' => 'mp3',
        'visibility' => 'private',
        'mime' => 'audio/mpeg',
        'size_bytes' => 18,
    ]);

    return AudioTrack::query()->create([
        'slug' => $slug,
        'title' => $title,
        'asset_id' => $asset->id,
        'duration_seconds' => 315,
        'sort' => 1,
        'category' => 'bedtime',
        'status' => 'published',
        'published_at' => now()->subDay(),
    ]);
}

it('returns bootstrap config, entitlements, and published catalog for guests and subscribers', function (): void {
    $series = Series::factory()->create([
        'slug' => 'genesis',
        'title' => 'Genesis',
        'testament' => 'old',
    ]);

    $story = Story::factory()->published()->create([
        'series_id' => $series->id,
        'slug' => 'noahs-rainbow',
        'title' => 'Noah and the Rainbow',
        'bible_reference' => 'Genesis 9:13',
        'body' => 'God placed a bright rainbow in the clouds as a gentle promise.',
    ]);

    Story::factory()->create([
        'series_id' => $series->id,
        'slug' => 'draft-story',
        'status' => 'draft',
    ]);

    Episode::factory()->published()->create([
        'series_id' => $series->id,
        'story_id' => $story->id,
        'slug' => 'ep-noahs-rainbow',
        'title' => 'Noah and the Rainbow',
        'youtube_id' => 'dQw4w9WgXcQ',
        'summary' => 'A calm retelling of God keeping His promise.',
        'bible_reference' => 'Genesis 9:13',
        'duration_seconds' => 245,
        'parent_questions' => ['What colors remind you of God\'s promise?'],
        'thumbnail_path' => 'episodes/thumbs/noah.webp',
    ]);

    Episode::factory()->create([
        'slug' => 'draft-episode',
        'status' => 'draft',
    ]);

    seedPublishedAudioTrack('peaceful-night', 'Peaceful Night');
    AudioTrack::query()->create([
        'slug' => 'draft-audio',
        'title' => 'Draft Audio',
        'status' => 'draft',
    ]);

    $this->seedPrintableFixture([
        'slug' => 'rainbow-coloring',
        'title' => 'Rainbow Coloring Pack',
        'access' => 'free',
    ]);

    Printable::query()->create([
        'slug' => 'draft-printable',
        'title' => 'Draft Printable',
        'access' => 'free',
        'status' => 'draft',
    ]);

    $guestResponse = $this->getJson('/api/v1/app/bootstrap')->assertOk();

    $guestResponse
        ->assertJsonPath('launchConfig.launchFreeMode', true)
        ->assertJsonPath('launchConfig.paywallEnabled', false)
        ->assertJsonPath('launchConfig.launchFreeMonths', 4)
        ->assertJsonPath('user', null)
        ->assertJsonPath('entitlements.authenticated', false)
        ->assertJsonPath('entitlements.tier', 'free')
        ->assertJsonPath('entitlements.hasActiveMembership', false)
        ->assertJsonPath('entitlements.launchFreeMode', true)
        ->assertJsonPath('entitlements.paywallEnabled', false)
        ->assertJsonCount(1, 'catalog.episodes')
        ->assertJsonCount(1, 'catalog.stories')
        ->assertJsonCount(1, 'catalog.audioTracks')
        ->assertJsonCount(1, 'catalog.printables')
        ->assertJsonPath('catalog.episodes.0.slug', 'ep-noahs-rainbow')
        ->assertJsonPath('catalog.episodes.0.tier', 'free')
        ->assertJsonPath('catalog.audioTracks.0.stream_url', null);

    $subscriber = createActiveSubscriber([
        'name' => 'Grace Family',
        'email' => 'grace@example.com',
    ]);
    $token = $subscriber->createToken('android-phone')->plainTextToken;

    $memberResponse = $this->withToken($token)
        ->getJson('/api/v1/app/bootstrap')
        ->assertOk();

    $memberResponse
        ->assertJsonPath('user.id', $subscriber->id)
        ->assertJsonPath('user.name', 'Grace Family')
        ->assertJsonPath('user.email', 'grace@example.com')
        ->assertJsonPath('entitlements.authenticated', true)
        ->assertJsonPath('entitlements.tier', 'subscriber')
        ->assertJsonPath('entitlements.hasActiveMembership', true);

    expect($memberResponse->json('catalog.audioTracks.0.stream_url'))
        ->toBeString()
        ->toContain('signature=');
});

it('lists published episodes with expected metadata and excludes drafts or future public releases', function (): void {
    $series = Series::factory()->create([
        'slug' => 'psalms',
        'title' => 'Psalms',
        'testament' => 'old',
    ]);

    Episode::factory()->published()->create([
        'series_id' => $series->id,
        'slug' => 'good-shepherd-ep',
        'title' => 'The Good Shepherd',
        'youtube_id' => 'abc123XYZ00',
        'summary' => 'Jesus cares for every little lamb.',
        'bible_reference' => 'Psalm 23:1',
        'duration_seconds' => 185,
        'parent_questions' => ['How does Jesus take care of us?'],
        'thumbnail_path' => 'episodes/thumbs/shepherd.webp',
    ]);

    Episode::factory()->create([
        'slug' => 'early-access-only',
        'status' => 'published',
        'published_at' => now()->subDay(),
        'published_for_members_at' => now()->subDay(),
        'published_public_at' => now()->addDays(2),
    ]);

    Episode::factory()->create([
        'slug' => 'unpublished-draft',
        'status' => 'draft',
    ]);

    $response = $this->getJson('/api/v1/app/episodes')->assertOk();

    $response
        ->assertJsonCount(1, 'episodes')
        ->assertJsonPath('episodes.0.slug', 'good-shepherd-ep')
        ->assertJsonPath('episodes.0.title', 'The Good Shepherd')
        ->assertJsonPath('episodes.0.youtube_id', 'abc123XYZ00')
        ->assertJsonPath('episodes.0.summary', 'Jesus cares for every little lamb.')
        ->assertJsonPath('episodes.0.scripture', 'Psalm 23:1')
        ->assertJsonPath('episodes.0.duration', '3:05')
        ->assertJsonPath('episodes.0.category', 'Psalms')
        ->assertJsonPath('episodes.0.wonder_question', 'How does Jesus take care of us?')
        ->assertJsonPath('episodes.0.tier', 'free');

    expect($response->json('episodes.0.thumbnail_url'))
        ->toContain('episodes/thumbs/shepherd.webp');
});

it('lists published stories and books with scripture, book slug, and read-along content', function (): void {
    $series = Series::factory()->create([
        'slug' => 'luke',
        'title' => 'Luke',
        'testament' => 'new',
    ]);

    $story = Story::factory()->published()->create([
        'series_id' => $series->id,
        'slug' => 'follow-the-star',
        'title' => 'Follow the Star',
        'bible_reference' => 'Matthew 2:9',
        'seo_description' => 'Wise travelers follow a bright star to baby Jesus.',
        'body' => 'High in the quiet night sky, a bright star shone over Bethlehem.',
    ]);

    Story::factory()->create([
        'series_id' => $series->id,
        'slug' => 'hidden-draft-story',
        'status' => 'draft',
    ]);

    Book::query()->create([
        'slug' => 'heart-peace-journal',
        'title' => 'Heart Peace Journal',
        'subtitle' => 'Calm devotions for families',
        'description' => 'Gentle scripture pages for bedtime.',
        'external_url' => 'https://example.com/books/heart-peace-journal',
        'status' => 'published',
        'published_at' => now()->subDay(),
    ]);

    $response = $this->getJson('/api/v1/app/stories')->assertOk();

    $response
        ->assertJsonCount(1, 'stories')
        ->assertJsonPath('stories.0.slug', $story->slug)
        ->assertJsonPath('stories.0.scripture', 'Matthew 2:9')
        ->assertJsonPath('stories.0.summary', 'Wise travelers follow a bright star to baby Jesus.')
        ->assertJsonPath('stories.0.book_slug', 'luke')
        ->assertJsonPath('stories.0.body', 'High in the quiet night sky, a bright star shone over Bethlehem.')
        ->assertJsonPath('stories.0.tier', 'free')
        ->assertJsonCount(1, 'books')
        ->assertJsonPath('books.0.slug', 'heart-peace-journal');

    expect($response->json('stories.0.excerpt'))->toContain('bright star');
});

it('exposes bedtime audio metadata publicly and only signs stream_url for eligible subscribers', function (): void {
    seedPublishedAudioTrack('calm-storm', 'Calm the Storm');

    AudioTrack::query()->create([
        'slug' => 'draft-lullaby',
        'title' => 'Draft Lullaby',
        'status' => 'draft',
    ]);

    $guest = $this->getJson('/api/v1/app/audio')->assertOk();
    $guest
        ->assertJsonCount(1, 'audioTracks')
        ->assertJsonPath('audioTracks.0.slug', 'calm-storm')
        ->assertJsonPath('audioTracks.0.title', 'Calm the Storm')
        ->assertJsonPath('audioTracks.0.duration', '5:15')
        ->assertJsonPath('audioTracks.0.tier', 'subscriber')
        ->assertJsonPath('audioTracks.0.stream_url', null);

    expect($guest->getContent())->not->toContain('audio/calm-storm.mp3');

    $freeUser = User::factory()->create();
    $freeToken = $freeUser->createToken('tablet')->plainTextToken;

    $this->withToken($freeToken)
        ->getJson('/api/v1/app/audio')
        ->assertOk()
        ->assertJsonPath('audioTracks.0.stream_url', null);

    $this->app['auth']->forgetGuards();

    $subscriber = createActiveSubscriber();
    $subscriberToken = $subscriber->createToken('tablet')->plainTextToken;

    $memberResponse = $this->withToken($subscriberToken)
        ->getJson('/api/v1/app/audio')
        ->assertOk();

    $streamUrl = $memberResponse->json('audioTracks.0.stream_url');

    expect($streamUrl)
        ->toBeString()
        ->toContain('/members/bedtime/tracks/calm-storm/stream')
        ->toContain('signature=');

    $this->get($streamUrl)->assertOk();
});

it('lists published printables with preview urls and never exposes private pdf paths', function (): void {
    $this->seedPrintableFixture([
        'slug' => 'free-star-sheet',
        'title' => 'Free Star Coloring Sheet',
        'summary' => 'A peaceful star coloring page.',
        'printable_type' => 'coloring_sheet',
        'access' => 'free',
    ]);

    $this->seedPrintableFixture([
        'slug' => 'member-joseph-pack',
        'title' => 'Joseph Activity Pack',
        'summary' => 'Ten calm Bible activity pages.',
        'printable_type' => 'activity_pack',
        'access' => 'member',
    ]);

    Printable::query()->create([
        'slug' => 'draft-pack',
        'title' => 'Hidden Draft',
        'access' => 'free',
        'status' => 'draft',
    ]);

    $response = $this->getJson('/api/v1/app/printables')->assertOk();

    $response->assertJsonCount(2, 'printables');

    $items = collect($response->json('printables'));
    $free = $items->firstWhere('slug', 'free-star-sheet');
    $member = $items->firstWhere('slug', 'member-joseph-pack');

    expect($free)
        ->not->toBeNull()
        ->and($free['tier'])->toBe('free')
        ->and($free['category'])->toBe('coloring_sheet')
        ->and($free['preview_url'])->toContain('printables/previews/preview.webp')
        ->and($member)->not->toBeNull()
        ->and($member['tier'])->toBe('subscriber')
        ->and($member['category'])->toBe('activity_pack');

    expect($response->getContent())
        ->not->toContain('secret.pdf')
        ->not->toContain('printables/secret');
});

it('authenticates users via login, rejects invalid credentials, and revokes tokens on logout', function (): void {
    $user = createActiveSubscriber([
        'name' => 'Parent Account',
        'email' => 'parent@example.com',
        'password' => Hash::make('peaceful-pass-123'),
    ]);

    $this->postJson('/api/v1/app/auth/login', [
        'email' => 'not-an-email',
    ])->assertUnprocessable()
        ->assertJsonValidationErrors(['email', 'password']);

    $this->postJson('/api/v1/app/auth/login', [
        'email' => 'parent@example.com',
        'password' => 'wrong-password',
    ])->assertUnauthorized();

    $this->postJson('/api/v1/app/auth/login', [
        'email' => 'nobody@example.com',
        'password' => 'peaceful-pass-123',
    ])->assertUnauthorized();

    $ingestUser = User::factory()->create([
        'email' => 'bot@ingest.internal.lotw',
        'password' => Hash::make('bot-secret-123'),
    ]);
    $ingestUser->forceFill(['is_ingest_service' => true])->save();

    $this->postJson('/api/v1/app/auth/login', [
        'email' => 'bot@ingest.internal.lotw',
        'password' => 'bot-secret-123',
    ])->assertUnauthorized();

    $login = $this->postJson('/api/v1/app/auth/login', [
        'email' => 'parent@example.com',
        'password' => 'peaceful-pass-123',
        'device_name' => 'Pixel Tablet',
    ])->assertOk();

    $login
        ->assertJsonPath('user.id', $user->id)
        ->assertJsonPath('user.name', 'Parent Account')
        ->assertJsonPath('user.email', 'parent@example.com')
        ->assertJsonPath('entitlements.authenticated', true)
        ->assertJsonPath('entitlements.tier', 'subscriber')
        ->assertJsonPath('entitlements.hasActiveMembership', true);

    $token = $login->json('token');
    expect($token)->toBeString()->not->toBeEmpty();

    $this->postJson('/api/v1/app/auth/logout')->assertUnauthorized();

    $this->withToken($token)
        ->postJson('/api/v1/app/auth/logout')
        ->assertOk()
        ->assertJsonPath('ok', true);

    $this->app['auth']->forgetGuards();

    $this->withToken($token)
        ->getJson('/api/v1/app/progress')
        ->assertUnauthorized();
});

it('reports entitlements accurately for guest, free, subscriber, and admin accounts', function (): void {
    $this->getJson('/api/v1/app/entitlements')
        ->assertOk()
        ->assertExactJson([
            'authenticated' => false,
            'tier' => 'free',
            'hasActiveMembership' => false,
            'launchFreeMode' => true,
            'paywallEnabled' => false,
        ]);

    $freeUser = User::factory()->create();
    $this->withToken($freeUser->createToken('web')->plainTextToken)
        ->getJson('/api/v1/app/entitlements')
        ->assertOk()
        ->assertExactJson([
            'authenticated' => true,
            'tier' => 'free',
            'hasActiveMembership' => false,
            'launchFreeMode' => true,
            'paywallEnabled' => false,
        ]);

    $this->app['auth']->forgetGuards();

    $subscriber = createActiveSubscriber();
    $this->withToken($subscriber->createToken('android')->plainTextToken)
        ->getJson('/api/v1/app/entitlements')
        ->assertOk()
        ->assertExactJson([
            'authenticated' => true,
            'tier' => 'subscriber',
            'hasActiveMembership' => true,
            'launchFreeMode' => true,
            'paywallEnabled' => false,
        ]);

    $this->app['auth']->forgetGuards();

    $admin = adminUser();
    $this->withToken($admin->createToken('admin-app')->plainTextToken)
        ->getJson('/api/v1/app/entitlements')
        ->assertOk()
        ->assertExactJson([
            'authenticated' => true,
            'tier' => 'lifetime_pass',
            'hasActiveMembership' => true,
            'launchFreeMode' => true,
            'paywallEnabled' => false,
        ]);
});

it('reads, saves, and merges family progress for authenticated users without losing data', function (): void {
    $this->getJson('/api/v1/app/progress')->assertUnauthorized();
    $this->postJson('/api/v1/app/progress', ['stickerBook' => ['earned' => ['lamb']]])->assertUnauthorized();

    $user = User::factory()->create();
    $token = $user->createToken('family-ipad')->plainTextToken;

    $this->withToken($token)
        ->getJson('/api/v1/app/progress')
        ->assertOk()
        ->assertExactJson([
            'progress' => [
                'stickerBook' => null,
                'goodShepherd' => null,
                'boatOfPeace' => null,
                'followTheStar' => null,
                'hiddenObjects' => null,
                'coloringStudio' => null,
                'familyQuiz' => null,
                'stickerBoard' => null,
                'updatedAt' => null,
            ],
        ]);

    $firstSave = $this->withToken($token)
        ->postJson('/api/v1/app/progress', [
            'stickerBook' => [
                'stickers' => ['shepherd', 'rainbow'],
                'count' => 2,
            ],
            'goodShepherd' => [
                'highestLevel' => 3,
                'stars' => 7,
                'completed' => true,
            ],
            'unexpectedKey' => ['should' => 'be ignored'],
        ])
        ->assertOk();

    $firstSave
        ->assertJsonPath('progress.stickerBook.stickers', ['shepherd', 'rainbow'])
        ->assertJsonPath('progress.goodShepherd.highestLevel', 3)
        ->assertJsonPath('progress.goodShepherd.stars', 7)
        ->assertJsonPath('progress.boatOfPeace', null)
        ->assertJsonMissingPath('progress.unexpectedKey');

    expect($firstSave->json('progress.updatedAt'))->toBeString();

    $secondSave = $this->withToken($token)
        ->postJson('/api/v1/app/progress', [
            'progress' => [
                'stickerBook' => [
                    'stickers' => ['rainbow', 'star'],
                    'count' => 3,
                ],
                'goodShepherd' => [
                    'highestLevel' => 2,
                    'stars' => 9,
                    'completed' => false,
                ],
                'boatOfPeace' => [
                    'highestLevel' => 4,
                    'stormsCalmed' => 12,
                ],
                'followTheStar' => [
                    'unlocked' => ['bethlehem'],
                ],
            ],
        ])
        ->assertOk();

    $secondSave
        ->assertJsonPath('progress.stickerBook.stickers', ['shepherd', 'rainbow', 'star'])
        ->assertJsonPath('progress.stickerBook.count', 3)
        ->assertJsonPath('progress.goodShepherd.highestLevel', 3)
        ->assertJsonPath('progress.goodShepherd.stars', 9)
        ->assertJsonPath('progress.goodShepherd.completed', true)
        ->assertJsonPath('progress.boatOfPeace.highestLevel', 4)
        ->assertJsonPath('progress.boatOfPeace.stormsCalmed', 12)
        ->assertJsonPath('progress.followTheStar.unlocked', ['bethlehem']);

    $persisted = $this->withToken($token)
        ->getJson('/api/v1/app/progress')
        ->assertOk();

    $persisted
        ->assertJsonPath('progress.stickerBook.stickers', ['shepherd', 'rainbow', 'star'])
        ->assertJsonPath('progress.goodShepherd.highestLevel', 3)
        ->assertJsonPath('progress.boatOfPeace.highestLevel', 4)
        ->assertJsonPath('progress.followTheStar.unlocked', ['bethlehem']);

    $this->withToken($token)
        ->postJson('/api/v1/app/progress', [
            'stickerBook' => 'not-an-array',
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['stickerBook']);
});

it('sends CORS headers for Capacitor and localhost origins on app API routes', function (): void {
    foreach (['https://localhost', 'capacitor://localhost', 'http://localhost'] as $origin) {
        $this->withHeaders([
            'Origin' => $origin,
            'Access-Control-Request-Method' => 'POST',
            'Access-Control-Request-Headers' => 'Authorization, Content-Type',
        ])->options('/api/v1/app/progress')
            ->assertNoContent()
            ->assertHeader('Access-Control-Allow-Origin', $origin);

        $this->withHeaders(['Origin' => $origin])
            ->getJson('/api/v1/app/bootstrap')
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', $origin);
    }
});
