<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('lotw:import-youtube-feed')
    ->everyThreeHours()
    ->withoutOverlapping()
    ->onOneServer();

Schedule::command('shorts:fetch-thumbnails')
    ->dailyAt('04:15')
    ->withoutOverlapping()
    ->onOneServer();
