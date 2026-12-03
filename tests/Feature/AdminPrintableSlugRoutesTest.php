<?php

use App\Models\Printable;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    Storage::fake('public');
});

function draftPrintable(array $overrides = []): Printable
{
    return Printable::query()->create(array_merge([
        'slug' => '01-the-announcement-to-zechariah',
        'title' => 'The Announcement to Zechariah',
        'summary' => 'A calm printable for families.',
        'access' => 'free',
        'status' => 'draft',
        'published_at' => null,
    ], $overrides));
}

it('resolves admin printable routes by slug, not numeric id', function (): void {
    $printable = draftPrintable();
    $admin = adminUser();

    $this->actingAs($admin)
        ->get(route('admin.printables.edit', $printable->slug))
        ->assertOk();

    $this->actingAs($admin)
        ->get(route('admin.preview.printables', $printable->slug))
        ->assertOk()
        ->assertSee('Draft preview');

    $this->actingAs($admin)
        ->get('/admin/printables/'.$printable->id.'/edit')
        ->assertNotFound();

    $this->actingAs($admin)
        ->get('/admin/preview/printables/'.$printable->id)
        ->assertNotFound();
});

it('generates admin printable urls using the slug route key', function (): void {
    $printable = draftPrintable();

    $previewUrl = route('admin.preview.printables', $printable);
    $editUrl = route('admin.printables.edit', $printable);

    expect($previewUrl)->toContain($printable->slug)
        ->and($previewUrl)->not->toEndWith('/'.$printable->id)
        ->and($editUrl)->toContain($printable->slug)
        ->and($editUrl)->not->toEndWith('/'.$printable->id);
});

it('updates printables via slug and redirects to the new edit url when the slug changes', function (): void {
    $printable = draftPrintable();
    $admin = adminUser();

    $this->actingAs($admin)
        ->put(route('admin.printables.update', $printable->slug), [
            'title' => $printable->title,
            'slug' => '01-announcement-renamed',
            'summary' => $printable->summary,
            'description' => null,
            'age_range' => null,
            'verse_text' => null,
            'verse_reference' => null,
            'verse_notice' => null,
            'access' => 'free',
            'episode_id' => null,
        ])
        ->assertRedirect(route('admin.printables.edit', '01-announcement-renamed'));

    expect($printable->fresh()->slug)->toBe('01-announcement-renamed');
});

it('publishes and unpublishes printables by slug', function (): void {
    $printable = draftPrintable();
    $admin = adminUser();

    $this->actingAs($admin)
        ->post(route('admin.printables.publish', $printable->slug))
        ->assertRedirect();

    $printable->refresh();
    expect($printable->status)->toBe('published')->and($printable->published_at)->not->toBeNull();

    $this->actingAs($admin)
        ->post(route('admin.printables.unpublish', $printable->slug))
        ->assertRedirect();

    $printable->refresh();
    expect($printable->status)->toBe('draft')->and($printable->published_at)->toBeNull();
});

it('accepts preview image upload on the slug keyed previews route', function (): void {
    $printable = draftPrintable();
    $admin = adminUser();
    $file = UploadedFile::fake()->image('preview.jpg', 400, 520);

    $this->actingAs($admin)
        ->post(route('admin.printables.previews.store', $printable->slug), [
            'file' => $file,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect($printable->fresh()->previews)->toHaveCount(1);
});

it('forbids guests from slug keyed printable admin routes', function (): void {
    $printable = draftPrintable();

    $this->get(route('admin.printables.edit', $printable->slug))->assertRedirect(route('admin.login'));
    $this->get(route('admin.preview.printables', $printable->slug))->assertRedirect(route('admin.login'));
});

it('forbids non-admin members from slug keyed printable admin routes', function (): void {
    $printable = draftPrintable();
    $member = User::factory()->create(['is_admin' => false]);

    $this->actingAs($member)
        ->get(route('admin.printables.edit', $printable->slug))
        ->assertForbidden();
});
