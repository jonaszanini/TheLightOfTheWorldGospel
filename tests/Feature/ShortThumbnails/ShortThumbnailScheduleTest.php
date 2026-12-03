<?php

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Application;

it('schedules shorts thumbnail fetch daily', function () {
    /** @var Application $app */
    $app = app();
    /** @var Schedule $schedule */
    $schedule = $app->make(Schedule::class);

    $event = collect($schedule->events())
        ->first(fn ($event) => str_contains($event->command ?? '', 'shorts:fetch-thumbnails'));

    expect($event)->not->toBeNull()
        ->and($event->expression)->toBe('15 4 * * *');
});
