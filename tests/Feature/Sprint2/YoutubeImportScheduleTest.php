<?php

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Application;

uses()->group('Sprint2');

it('schedules the youtube feed import command every few hours', function () {
    /** @var Application $app */
    $app = app();
    /** @var Schedule $schedule */
    $schedule = $app->make(Schedule::class);

    $event = collect($schedule->events())
        ->first(fn ($event) => str_contains($event->command ?? '', 'lotw:import-youtube-feed'));

    expect($event)->not->toBeNull()
        ->and($event->expression)->toBe('0 */3 * * *');
});
