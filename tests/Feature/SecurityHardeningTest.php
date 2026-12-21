<?php

use App\Models\User;
use App\Services\Ingest\IngestFileStorage;
use App\Services\Ingest\IngestServiceUser;
use App\Services\Security\AdultGate;
use App\Services\Security\SignedPrivateMedia;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Tests\Concerns\BuildsPrintableFixtures;

uses(RefreshDatabase::class, BuildsPrintableFixtures::class);

it('sets HTTP security headers on public and admin login pages', function () {
    foreach ([route('home'), route('admin.login')] as $url) {
        $response = $this->get($url)->assertOk();

        $response->assertHeader('X-Frame-Options', 'DENY');
        $response->assertHeader('X-Content-Type-Options', 'nosniff');
        $response->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->assertHeader('Permissions-Policy');

        $csp = (string) $response->headers->get('Content-Security-Policy');
        expect($csp)
            ->toContain("frame-ancestors 'none'")
            ->toContain('frame-src https://www.youtube-nocookie.com');
    }
});

it('prevents mass assignment of is_ingest_service while IngestServiceUser still works', function () {
    $user = new User;
    $user->fill([
        'name' => 'Parent',
        'email' => 'parent@example.com',
        'password' => 'password123',
        'is_ingest_service' => true,
        'is_admin' => true,
    ]);

    expect($user->isIngestService())->toBeFalse()
        ->and($user->isAdmin())->toBeFalse();

    $serviceUser = app(IngestServiceUser::class)->ensure('worker');

    expect($serviceUser->exists)->toBeTrue()
        ->and($serviceUser->isIngestService())->toBeTrue()
        ->and($serviceUser->isAdmin())->toBeFalse();
});

it('returns generic auth failed error on admin login for non-admin users', function () {
    $user = User::factory()->create([
        'password' => Hash::make('correct-password-123'),
        'is_admin' => false,
    ]);

    $this->post(route('admin.login.store'), [
        'email' => $user->email,
        'password' => 'correct-password-123',
    ])->assertSessionHasErrors([
        'email' => trans('auth.failed'),
    ]);

    $this->assertGuest();
});

it('rejects ingest storage references outside the ingest directory', function () {
    Storage::fake('local');
    Storage::disk('local')->put('private/secret.pdf', '%PDF-1.4 secret');
    Storage::disk('local')->put('ingest/2026/12/ok.pdf', '%PDF-1.4 ok');

    $storage = app(IngestFileStorage::class);

    foreach (['private/secret.pdf', '/ingest/2026/12/ok.pdf', 'ingest/../private/secret.pdf'] as $badPath) {
        expect(fn () => $storage->attachReference([
            'storage_path' => $badPath,
            'mime' => 'application/pdf',
            'size_bytes' => 17,
        ], 'pdf', 'private'))->toThrow(ValidationException::class);
    }

    $asset = $storage->attachReference([
        'storage_path' => 'ingest/2026/12/ok.pdf',
        'mime' => 'application/pdf',
        'size_bytes' => 12,
    ], 'pdf', 'private');

    expect($asset->path)->toBe('ingest/2026/12/ok.pdf')
        ->and($asset->visibility)->toBe('private');
});

it('rotates the parental gate challenge after a wrong answer', function () {
    $originalChallenge = [
        'id' => 'initial_test',
        'answer_hash' => Hash::make('999'),
    ];

    $this->withSession([AdultGate::SESSION_CHALLENGE => $originalChallenge])
        ->post(route('parents.store'), [
            'answer' => 'wrong',
        ])
        ->assertSessionHasErrors('answer');

    $rotatedChallenge = session(AdultGate::SESSION_CHALLENGE);

    expect($rotatedChallenge)->toBeArray()
        ->and($rotatedChallenge['answer_hash'])->not->toBe($originalChallenge['answer_hash']);
});

it('sanitizes printable download filenames', function () {
    Storage::fake('public');
    Storage::fake('local');

    $printable = $this->seedPrintableFixture();
    $file = $printable->files->first();
    $file->forceFill(['source_name' => "..\\..\\evil\r\nPack (1).pdf"])->save();

    $url = app(SignedPrivateMedia::class)->temporaryRoute('printables.files.stream', [
        'printable' => $printable->slug,
        'file' => $file->id,
    ]);

    $response = $this->get($url)->assertOk();
    $disposition = (string) $response->headers->get('Content-Disposition');

    expect($disposition)
        ->not->toContain('..')
        ->not->toContain('\\')
        ->not->toContain("\r")
        ->not->toContain("\n")
        ->toContain('Pack _1_.pdf');
});
