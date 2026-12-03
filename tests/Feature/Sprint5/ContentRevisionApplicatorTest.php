<?php

use App\Models\Episode;
use App\Services\Ingest\ContentRevisionApplicator;

uses()->group('sprint5');

it('only diffs revision fields present in the payload', function () {
    $episode = Episode::factory()->make([
        'title' => 'Before title',
        'summary' => 'Still here',
    ]);

    $diff = ContentRevisionApplicator::diffForSubject($episode, [
        'title' => 'After title',
    ]);

    expect($diff)->toHaveCount(1)
        ->and($diff[0]['field'])->toBe('title')
        ->and($diff[0]['proposed'])->toBe('After title');
});
