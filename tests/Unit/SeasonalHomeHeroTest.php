<?php

use App\Services\Site\SeasonalHomeHero;
use Tests\TestCase;

uses(TestCase::class);
use Illuminate\Support\Carbon;

it('selects nativity for December 1 through 25 in Toronto', function () {
    $service = new SeasonalHomeHero;

    Carbon::setTestNow(Carbon::parse('2026-12-01 12:00:00', 'America/Toronto'));

    expect($service->selectKey())->toBe('christmas');

    Carbon::setTestNow(Carbon::parse('2026-12-25 23:30:00', 'America/Toronto'));

    expect($service->selectKey())->toBe('christmas');

    Carbon::setTestNow();
});

it('selects storytime after Christmas and in July in Toronto', function () {
    $service = new SeasonalHomeHero;

    Carbon::setTestNow(Carbon::parse('2026-12-26 00:10:00', 'America/Toronto'));

    expect($service->selectKey())->toBe('storytime');

    Carbon::setTestNow(Carbon::parse('2026-07-04 09:00:00', 'America/Toronto'));

    expect($service->selectKey())->toBe('storytime');

    Carbon::setTestNow();
});

it('builds hero props with expected alt text and image paths', function () {
    $service = new SeasonalHomeHero;

    $christmas = $service->resolve(Carbon::parse('2026-12-15', 'America/Toronto'));

    expect($christmas['key'])->toBe('christmas')
        ->and($christmas['alt'])->toContain('Mary and Joseph')
        ->and($christmas['fallback'])->toBe('/images/hero/christmas/hero-1600x1200.jpg');

    $storytime = $service->resolve(Carbon::parse('2026-07-04', 'America/Toronto'));

    expect($storytime['key'])->toBe('storytime')
        ->and($storytime['alt'])->toContain('Jesus sits on a rock');
});
