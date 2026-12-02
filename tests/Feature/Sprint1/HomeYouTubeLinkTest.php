<?php

uses()->group('sprint1');

it('passes an empty youtube channel url when not configured', function () {
    config(['site.youtube_channel_url' => '']);

    $response = $this->get('/');

    $response->assertSuccessful();
    expect($response->getContent())->toContain('&quot;youtubeChannelUrl&quot;:&quot;&quot;');
});

it('passes the youtube channel url to the home page when configured', function () {
    config(['site.youtube_channel_url' => 'https://www.youtube.com/@example']);

    $response = $this->get('/');

    $response->assertSuccessful();
    expect($response->getContent())->toContain('https:\/\/www.youtube.com\/@example');
});
