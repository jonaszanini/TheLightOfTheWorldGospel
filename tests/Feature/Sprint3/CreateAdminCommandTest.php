<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;

uses(RefreshDatabase::class)->group('Sprint3');

it('does not mass assign is_admin when creating a user', function () {
    $user = User::query()->create([
        'name' => 'Regular Parent',
        'email' => 'parent@example.com',
        'password' => 'password',
        'is_admin' => true,
    ]);

    $user->refresh();

    expect($user->is_admin)->toBeFalse();
});

it('creates a new admin user from password file', function () {
    $path = storage_path('framework/testing/admin-pass.txt');
    File::ensureDirectoryExists(dirname($path));
    File::put($path, 'strong-pass-123');

    $this->artisan('lotw:create-admin', [
        'email' => 'jonas@example.com',
        '--password-file' => $path,
    ])->assertSuccessful();

    $user = User::query()->where('email', 'jonas@example.com')->first();

    expect($user)->not->toBeNull()
        ->and($user->is_admin)->toBeTrue();

    File::delete($path);
});
