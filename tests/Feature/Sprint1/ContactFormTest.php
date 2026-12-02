<?php

use App\Models\ContactMessage;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('sprint1');

function validContactPayload(array $overrides = []): array
{
    return array_merge([
        'name' => 'Alex Parent',
        'email' => 'parent@example.com',
        'subject' => 'Sunday School',
        'body' => 'We would love to know when new episodes will be listed here. Thank you!',
        'company' => '',
    ], $overrides);
}

it('validates required contact fields', function () {
    $response = $this->post(route('contact.store'), []);

    $response->assertSessionHasErrors(['name', 'email', 'body']);
});

it('stores a valid contact message', function () {
    $response = $this->post(route('contact.store'), validContactPayload());

    $response->assertRedirect(route('contact.create'));
    $response->assertSessionHas('status', 'contact-sent');

    $this->assertDatabaseHas('contact_messages', [
        'email' => 'parent@example.com',
        'name' => 'Alex Parent',
    ]);
});

it('rejects honeypot submissions', function () {
    $response = $this->post(route('contact.store'), validContactPayload([
        'company' => 'Bot Corp',
    ]));

    $response->assertSessionHasErrors('company');
    expect(ContactMessage::count())->toBe(0);
});

it('rate limits contact submissions', function () {
    for ($i = 0; $i < 3; $i++) {
        $this->post(route('contact.store'), validContactPayload([
            'email' => "parent{$i}@example.com",
        ]))->assertRedirect();
    }

    $response = $this->post(route('contact.store'), validContactPayload([
        'email' => 'blocked@example.com',
    ]));

    $response->assertStatus(429);
});
