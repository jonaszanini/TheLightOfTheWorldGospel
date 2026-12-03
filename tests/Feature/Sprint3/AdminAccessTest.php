<?php

use App\Models\Episode;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('Sprint3');

function adminUser(): User
{
    return User::factory()->admin()->create();
}

it('returns 403 for guests on admin dashboard', function () {
    $this->get(route('admin.dashboard'))->assertRedirect(route('admin.login'));
});

it('returns 403 for non-admin members on admin routes', function () {
    $user = User::factory()->create(['is_admin' => false]);

    $this->actingAs($user)->get(route('admin.dashboard'))->assertForbidden();
});

it('allows admin users to reach the dashboard', function () {
    $this->actingAs(adminUser())->get(route('admin.dashboard'))->assertOk();
});

it('sends X-Robots-Tag on admin login', function () {
    $this->get(route('admin.login'))
        ->assertOk()
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow');
});

it('blocks non-admin login on admin form', function () {
    User::factory()->create([
        'email' => 'member@example.com',
        'password' => bcrypt('password'),
        'is_admin' => false,
    ]);

    $this->post(route('admin.login.store'), [
        'email' => 'member@example.com',
        'password' => 'password',
    ])->assertSessionHasErrors('email');
});

it('forbids guests from publishing', function () {
    $episode = Episode::factory()->create(['status' => 'draft']);

    $this->post(route('admin.episodes.publish', $episode))->assertRedirect(route('admin.login'));
});

it('forbids non-admins from publishing', function () {
    $episode = Episode::factory()->create(['status' => 'draft']);

    $this->actingAs(User::factory()->create())
        ->post(route('admin.episodes.publish', $episode))
        ->assertForbidden();
});

it('does not expose public registration routes this sprint', function () {
    $this->get('/register')->assertNotFound();
});
