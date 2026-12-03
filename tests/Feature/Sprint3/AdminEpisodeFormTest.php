<?php

use App\Models\Episode;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('Sprint3');

it('includes title and slug inputs in the admin episode edit page source', function () {
    $source = file_get_contents(base_path('resources/js/Pages/Admin/Episodes/Edit.jsx'));

    expect($source)
        ->toContain('TextField')
        ->toContain("['title', 'Title']")
        ->toContain("['slug', 'Slug']")
        ->not->toContain('motionField');
});

it('loads admin episode create and edit inertia pages', function () {
    $admin = User::factory()->admin()->create();
    $episode = Episode::factory()->create(['title' => 'Form Test Episode']);

    $this->actingAs($admin)
        ->get(route('admin.episodes.create'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('Admin/Episodes/Edit'));

    $this->actingAs($admin)
        ->get(route('admin.episodes.edit', $episode))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Episodes/Edit')
            ->where('episode.title', 'Form Test Episode')
        );
});
