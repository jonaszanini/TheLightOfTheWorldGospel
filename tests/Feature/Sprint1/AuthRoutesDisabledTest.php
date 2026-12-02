<?php

uses()->group('sprint1');

it('does not expose account routes before sprint 5', function (string $method, string $path) {
    $response = $this->call($method, $path);

    $response->assertNotFound();
})->with([
    ['GET', '/register'],
    ['POST', '/register'],
    ['GET', '/login'],
    ['POST', '/login'],
    ['GET', '/dashboard'],
    ['GET', '/profile'],
    ['GET', '/forgot-password'],
]);
