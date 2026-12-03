<?php

use App\Models\Episode;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('sprint5');

it('hides episodes from the public site until published_public_at', function () {
    $episode = Episode::factory()->create([
        'status' => 'published',
        'published_at' => now(),
        'published_public_at' => now()->addDay(),
        'published_for_members_at' => now()->subHour(),
        'slug' => 'early-access-test',
    ]);

    $this->get(route('episodes.show', $episode->slug))->assertNotFound();
    $this->get(route('episodes.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->has('episodes', 0));
});

it('lists member early access episodes on the members page', function () {
    $episode = Episode::factory()->create([
        'status' => 'published',
        'published_at' => now(),
        'published_public_at' => now()->addWeek(),
        'published_for_members_at' => now()->subMinute(),
        'slug' => 'members-first',
        'title' => 'Members First Episode',
    ]);

    $admin = adminUser();

    $this->actingAs($admin)
        ->get(route('members.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('episodes', 1)
            ->where('episodes.0.slug', $episode->slug));
});
