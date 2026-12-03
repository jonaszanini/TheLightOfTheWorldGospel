<?php

use App\Services\Youtube\YoutubeMetadataParser;

uses()->group('Sprint2');

it('parses summary, bible reference, parent questions, and slug', function () {
    $description = <<<'TXT'
In the beginning the world was dark and empty.

A calm, peaceful animated Bible story for kids and families, based on Genesis 1:1-2:3 (NIrV).

For parents
1. What was the first thing God made when He spoke?
Light.
2. Why did God rest on the seventh day?
He had finished His work.

Full reference: Genesis 1:1-2:3 (NIrV)
TXT;

    $parser = new YoutubeMetadataParser;

    expect($parser->parseSummary($description))
        ->toBe('In the beginning the world was dark and empty.')
        ->and($parser->parseBibleReference($description))
        ->toBe('Genesis 1:1-2:3')
        ->and($parser->parseParentQuestions($description))
        ->toHaveCount(2)
        ->and($parser->slugFromTitle('Why Did God Rest? | Calm Bible Story for Kids'))
        ->toBe('why-did-god-rest-calm-bible-story-for-kids')
        ->and($parser->seriesSlugFromReference('Genesis 1:1-2:3'))
        ->toBe('genesis');
});
