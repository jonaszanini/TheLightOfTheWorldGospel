<?php

uses()->group('sprint1');

it('includes the pinterest domain verification meta tag on the home page', function () {
    $response = $this->get('/');

    $response->assertSuccessful();
    expect($response->getContent())->toContain('<meta name="p:domain_verify" content="70c0ec81d014fecd356be5ce43f2c5d2"/>');
});
