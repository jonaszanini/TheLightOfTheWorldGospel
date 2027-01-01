<?php

uses()->group('sprint1');

it('shares site domain and youtube url on inertia pages', function () {
    config([
        'site.production_domain' => 'thelightoftheworldgospel.com',
        'site.youtube_channel_url' => 'https://www.youtube.com/@TheLightOfTheWorldGospel',
    ]);

    $this->get('/')
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->where('siteDomain', 'thelightoftheworldgospel.com')
            ->where('youtubeChannelUrl', 'https://www.youtube.com/@TheLightOfTheWorldGospel')
        );
});

it('includes footer legal links and production domain in the public layout source', function () {
    $layoutSource = file_get_contents(base_path('resources/js/Layouts/SiteLayout.jsx'));
    $enCommon = json_decode((string) file_get_contents(lang_path('en/common.json')), true);

    expect($layoutSource)->toBeString();
    expect($layoutSource)->toContain('thelightoftheworldgospel.com');
    expect($layoutSource)->toContain("route('privacy')");
    expect($layoutSource)->toContain("route('terms')");
    expect($layoutSource)->toContain("route('contact.create')");
    expect($layoutSource)->not->toContain('lightoftheworldkids.com');
    expect($enCommon['site']['footer_privacy'] ?? '')->toContain('Privacy');
    expect($enCommon['site']['footer_terms'] ?? '')->toContain('Terms');
    expect($enCommon['site']['footer_contact'] ?? '')->toContain('Contact');
});

it('renders the configured youtube channel url on the home page', function () {
    config(['site.youtube_channel_url' => 'https://www.youtube.com/@TheLightOfTheWorldGospel']);

    $this->get('/')
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->where('youtubeChannelUrl', 'https://www.youtube.com/@TheLightOfTheWorldGospel')
        );
});
