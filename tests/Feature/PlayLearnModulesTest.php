<?php

use App\Models\User;
use App\Services\Entitlements\Entitlements;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('renders /play with HTTP 200 and zero third-party asset urls', function (): void {
    $response = $this->get('/play')->assertOk();
    $body = $response->getContent();

    expect($body)
        ->not->toContain('i.ytimg.com')
        ->not->toContain('img.youtube.com')
        ->not->toContain('accounts.google.com/gsi/client');
});

it('serves all 124 production Play & Learn assets with zero _answer spoiler files', function (): void {
    $hoScenes = config('play_learn.hidden_objects');
    $coloring = config('play_learn.coloring_studio');
    $quizzes = config('play_learn.family_quiz');
    $stickers = config('play_learn.stickers');

    expect($hoScenes)->toHaveCount(6)
        ->and($coloring)->toHaveCount(10)
        ->and($quizzes)->toHaveCount(6)
        ->and($stickers)->toHaveCount(12);

    $objectTotal = 0;
    foreach ($hoScenes as $scene) {
        expect(is_file(public_path(ltrim($scene['scene'], '/'))))->toBeTrue();
        expect(is_file(public_path(ltrim($scene['icon'], '/'))))->toBeTrue();
        $objectTotal += count($scene['objects']);
    }
    expect($objectTotal)->toBe(30);

    foreach ($coloring as $sheet) {
        $sheetPath = public_path(ltrim($sheet['sheet'], '/'));
        expect($sheet['sheet'])->toEndWith('.png')
            ->and(is_file($sheetPath))->toBeTrue()
            ->and(is_file(public_path(ltrim($sheet['icon'], '/'))))->toBeTrue();

        $pngBytes = (string) file_get_contents($sheetPath);
        expect(substr($pngBytes, 0, 8))->toBe("\x89PNG\r\n\x1a\n")
            ->and(unpack('N', substr($pngBytes, 16, 4))[1])->toBe(1600)
            ->and(unpack('N', substr($pngBytes, 20, 4))[1])->toBe(1600);

        $colorType = ord($pngBytes[25]);
        $hasTransparency = in_array($colorType, [4, 6], true) || ($colorType === 3 && str_contains($pngBytes, 'tRNS'));
        expect($hasTransparency)->toBeTrue("Expected transparent PNG for {$sheet['id']}");
    }

    foreach ($quizzes as $deck) {
        expect(is_file(public_path(ltrim($deck['card'], '/'))))->toBeTrue();
        expect(is_file(public_path(ltrim($deck['icon'], '/'))))->toBeTrue();
        expect($deck['questions'])->toBe(5);
    }

    foreach ($stickers as $sticker) {
        expect(is_file(public_path(ltrim($sticker['sticker'], '/'))))->toBeTrue();
        expect(is_file(public_path(ltrim($sticker['icon'], '/'))))->toBeTrue();
    }

    // Confirm ZERO _answer spoiler images and ZERO legacy _sheet.svg files exist inside public/assets/play-learn/
    $dir = new RecursiveDirectoryIterator(public_path('assets/play-learn'), FilesystemIterator::SKIP_DOTS);
    $iterator = new RecursiveIteratorIterator($dir);
    $files = [];
    foreach ($iterator as $fileInfo) {
        if ($fileInfo->isFile()) {
            $files[] = $fileInfo->getFilename();
            expect($fileInfo->getFilename())->not->toMatch('/_answer\b/i');
            expect($fileInfo->getFilename())->not->toEndWith('_sheet.svg');
        }
    }

    expect($files)->toHaveCount(124);
});

it('defaults PLAY_LEARN_GATES_ENABLED to false and respects the flag in Entitlements', function (): void {
    config(['play_learn.gates_enabled' => false]);
    expect(Entitlements::for(null)->canAccessPlayLearnModule('hidden_objects'))->toBeTrue();

    config([
        'play_learn.gates_enabled' => true,
        'play_learn.module_gates.hidden_objects' => 'subscriber',
    ]);
    expect(Entitlements::for(null)->canAccessPlayLearnModule('hidden_objects'))->toBeFalse();

    $familyUser = User::factory()->create(['email_verified_at' => now()]);
    $familyUser->forceFill(['plan' => 'family', 'status' => 'active'])->save();
    expect(Entitlements::for($familyUser)->canAccessPlayLearnModule('hidden_objects'))->toBeTrue();
});

it('accepts, merges, and size-guards new Play & Learn sections in /api/v1/app/progress', function (): void {
    $user = User::factory()->create(['email_verified_at' => now()]);
    $token = $user->createToken('test-phone', ['app:access'])->plainTextToken;

    $this->withToken($token)->postJson('/api/v1/app/progress', [
        'hiddenObjects' => ['scenes' => ['ho_01_bethlehem_stable' => ['found' => ['star', 'dove']]]],
        'coloringStudio' => ['completedIds' => ['cs_01_holy_family_manger']],
        'familyQuiz' => ['decks' => ['qz_01_birth_of_jesus' => ['solved' => ['q1', 'q2']]]],
        'stickerBoard' => ['backgroundId' => 'meadow', 'items' => [['uid' => 'u1', 'stickerId' => 'st_01_baby_jesus_in_manger', 'x' => 0.5, 'y' => 0.5, 'scale' => 'md']]],
        'is_admin' => true,
        'plan' => 'family',
    ])->assertOk()
        ->assertJsonPath('progress.hiddenObjects.scenes.ho_01_bethlehem_stable.found', ['star', 'dove'])
        ->assertJsonPath('progress.coloringStudio.completedIds', ['cs_01_holy_family_manger'])
        ->assertJsonPath('progress.familyQuiz.decks.qz_01_birth_of_jesus.solved', ['q1', 'q2']);

    expect($user->fresh()->is_admin)->toBeFalse()
        ->and($user->fresh()->plan)->toBe('free');

    // Merge additional progress cleanly without losing earlier items
    $this->withToken($token)->postJson('/api/v1/app/progress', [
        'hiddenObjects' => ['scenes' => ['ho_01_bethlehem_stable' => ['found' => ['lamb']]]],
    ])->assertOk()
        ->assertJsonPath('progress.hiddenObjects.scenes.ho_01_bethlehem_stable.found', ['star', 'dove', 'lamb']);

    // Oversized section rejected cleanly with 422
    $this->withToken($token)->postJson('/api/v1/app/progress', [
        'stickerBoard' => ['blob' => str_repeat('x', 140000)],
    ])->assertStatus(422);
});
