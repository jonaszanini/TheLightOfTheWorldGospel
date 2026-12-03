<?php

uses()->group('sprint5');

it('does not expose internal jargon in the join page html response', function () {
    config(['membership.subscriptions_live' => false]);

    $html = $this->get(route('join.show'))->assertOk()->getContent();

    expect($html)->not->toContain('Sprint')
        ->and($html)->not->toContain('Bunny');
});

it('join page source omits internal jargon strings', function () {
    $source = file_get_contents(resource_path('js/Pages/Join/Show.jsx'));

    expect($source)->not->toContain('Sprint')
        ->and($source)->not->toContain('Bunny');
});
