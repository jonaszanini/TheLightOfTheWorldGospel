<?php

use App\Models\User;
use App\Services\Entitlements\Entitlements;
use Illuminate\Support\Facades\Hash;

test('guests are redirected to admin login and non-admins receive 403 on /admin/users', function () {
    $this->get(route('admin.users.index'))
        ->assertRedirect(route('admin.login'));

    $regularUser = User::factory()->create();

    $this->actingAs($regularUser)
        ->get(route('admin.users.index'))
        ->assertForbidden();
});

test('admin can list and filter users on /admin/users', function () {
    $admin = User::factory()->admin()->create(['name' => 'Pastor Admin']);
    User::factory()->create(['name' => 'Grace Tester', 'email' => 'grace@example.com']);
    User::factory()->create(['name' => 'David Free', 'email' => 'david@example.com']);

    $this->actingAs($admin)
        ->get(route('admin.users.index', ['q' => 'grace']))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Users/Index')
            ->has('users.data', 1)
            ->where('users.data.0.email', 'grace@example.com')
        );
});

test('admin can create a new family plan user with hashed password', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->post(route('admin.users.store'), [
            'name' => 'Play Reviewer',
            'email' => 'reviewer@example.com',
            'password' => 'SecretPass123!',
            'plan' => 'family',
            'status' => 'active',
        ])
        ->assertRedirect();

    $created = User::query()->where('email', 'reviewer@example.com')->firstOrFail();

    expect($created->plan)->toBe('family')
        ->and($created->status)->toBe('active')
        ->and($created->is_admin)->toBeFalse()
        ->and(Hash::check('SecretPass123!', $created->password))->toBeTrue()
        ->and(Entitlements::for($created)->hasActiveMembership())->toBeTrue();
});

test('admin can toggle user plan between free and family', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create();

    expect(Entitlements::for($user)->hasActiveMembership())->toBeFalse();

    $this->actingAs($admin)
        ->patch(route('admin.users.update-plan', $user), ['plan' => 'family'])
        ->assertRedirect();

    expect($user->fresh()->plan)->toBe('family')
        ->and(Entitlements::for($user->fresh())->hasActiveMembership())->toBeTrue();

    $this->actingAs($admin)
        ->patch(route('admin.users.update-plan', $user), ['plan' => 'free'])
        ->assertRedirect();

    expect($user->fresh()->plan)->toBe('free')
        ->and(Entitlements::for($user->fresh())->hasActiveMembership())->toBeFalse();
});

test('admin can reset password and deactivate user blocking web and api login', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create(['password' => Hash::make('OldPassword1!')]);
    $user->createToken('test-device');

    $this->actingAs($admin)
        ->patch(route('admin.users.reset-password', $user), [
            'password' => 'NewPassword2!',
            'password_confirmation' => 'NewPassword2!',
        ])
        ->assertRedirect();

    expect(Hash::check('NewPassword2!', $user->fresh()->password))->toBeTrue()
        ->and($user->tokens()->count())->toBe(0);

    $this->actingAs($admin)
        ->patch(route('admin.users.toggle-status', $user))
        ->assertRedirect();

    expect($user->fresh()->status)->toBe('inactive')
        ->and(Entitlements::for($user->fresh())->hasActiveMembership())->toBeFalse();

    $this->postJson('/api/v1/app/auth/login', [
        'email' => $user->email,
        'password' => 'NewPassword2!',
    ])->assertStatus(403);

    $this->actingAs($admin)
        ->post(route('logout'))
        ->assertRedirect('/');

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'NewPassword2!',
    ])->assertSessionHasErrors('email');
});

test('admin cannot deactivate themselves or demote their own admin role', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->patch(route('admin.users.toggle-status', $admin))
        ->assertSessionHasErrors('status');

    $this->actingAs($admin)
        ->patch(route('admin.users.update-plan', $admin), ['plan' => 'free'])
        ->assertSessionHasErrors('plan');

    expect($admin->fresh()->isAdmin())->toBeTrue()
        ->and($admin->fresh()->isActive())->toBeTrue();
});
