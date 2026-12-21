<?php

namespace App\Services\Youtube;

use Illuminate\Support\Str;

class YoutubeMetadataParser
{
    public function parseSummary(string $description): ?string
    {
        $description = trim($description);
        if ($description === '') {
            return null;
        }

        $paragraphs = preg_split("/\n\s*\n/", $description) ?: [];
        $first = trim((string) ($paragraphs[0] ?? ''));

        return $first !== '' ? $first : null;
    }

    public function parseBibleReference(string $description): ?string
    {
        if (preg_match('/\bbased on\s+(.+?)\s*\(NIrV\)/iu', $description, $matches)) {
            return trim($matches[1]);
        }

        if (preg_match('/Full reference:\s*(.+?)\s*\(NIrV\)/iu', $description, $matches)) {
            return trim($matches[1]);
        }

        if (preg_match('/Bible reference:\s*(.+?)\s*\(NIrV\)/iu', $description, $matches)) {
            return trim($matches[1]);
        }

        if (preg_match('/^(.+?)\s+NIrV\b/im', $description, $matches)) {
            return trim($matches[1]);
        }

        return null;
    }

    /**
     * @return list<string>
     */
    public function parseParentQuestions(string $description): array
    {
        if (! preg_match('/For parents\s*\n(.+?)(?:\n\n|\nFull reference:|\nThis is chapter|\z)/isu', $description, $section)) {
            return [];
        }

        $block = trim($section[1]);
        if ($block === '') {
            return [];
        }

        $questions = [];
        if (preg_match_all('/^\d+\.\s+(.+)$/m', $block, $matches)) {
            foreach ($matches[1] as $line) {
                $line = trim($line);
                if ($line !== '') {
                    $questions[] = $line;
                }
            }
        }

        return $questions;
    }

    public function slugFromTitle(string $title): string
    {
        $slug = Str::slug($title);
        if ($slug === '') {
            $slug = 'episode';
        }

        return $slug;
    }

    public function seriesSlugFromReference(?string $bibleReference): ?string
    {
        if ($bibleReference === null || $bibleReference === '') {
            return null;
        }

        if (! preg_match('/^([1-3]?\s?[A-Za-z]+)/u', $bibleReference, $matches)) {
            return null;
        }

        $book = trim($matches[1]);
        $book = preg_replace('/^\d+\s+/u', '', $book) ?? $book;

        return Str::slug($book);
    }
}
