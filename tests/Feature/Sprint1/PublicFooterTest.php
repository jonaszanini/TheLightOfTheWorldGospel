<?php

uses()->group('sprint1');

it('shows footer legal links and the production domain on the home page', function () {
    $response = $this->get('/');

    $response->assertSuccessful();
    $html = $response->getContent();

    expect($html)->toContain('"privacy"');
    expect($html)->toContain('"terms"');
    expect($html)->toContain('"contact.create"');

    $layoutBundle = built_asset_contents('_SiteLayout-Dodf86NY.js')
        ?? built_asset_contents_from_manifest('_SiteLayout-Dodf86NY.js');

    expect($layoutBundle)->not->toBeNull();
    expect($layoutBundle)->toContain('thelightoftheworldgospel.com');
    expect($layoutBundle)->toContain('Privacy');
    expect($layoutBundle)->toContain('Terms');
    expect($layoutBundle)->toContain('Contact');
    expect($layoutBundle)->not->toContain('lightoftheworldkids.com');
});

it('renders the configured youtube channel url on the home page', function () {
    config(['site.youtube_channel_url' => 'https://www.youtube.com/@TheLightOfTheWorldGospel']);

    $response = $this->get('/');

    $response->assertSuccessful();
    expect($response->getContent())->toContain('https:\/\/www.youtube.com\/@TheLightOfTheWorldGospel');
});

function built_asset_contents(string $partialName): ?string
{
    $glob = glob(public_path('build/assets/*'.$partialName));

    if ($glob === false || $glob === []) {
        return null;
    }

    return (string) file_get_contents($glob[0]);
}

function built_asset_contents_from_manifest(string $chunkKey): ?string
{
    $manifestPath = public_path('build/manifest.json');

    if (! is_file($manifestPath)) {
        return null;
    }

    $manifest = json_decode((string) file_get_contents($manifestPath), true, 512, JSON_THROW_ON_ERROR);
    $file = $manifest[$chunkKey]['file'] ?? null;

    if ($file === null) {
        return null;
    }

    $path = public_path('build/'.$file);

    return is_file($path) ? (string) file_get_contents($path) : null;
}
