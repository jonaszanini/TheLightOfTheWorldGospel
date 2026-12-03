<?php

namespace App\Services\Ingest;

use App\Models\Episode;
use App\Models\Story;
use Illuminate\Database\Eloquent\Model;

class ContentRevisionApplicator
{
    /**
     * @return list<array{field: string, current: mixed, proposed: mixed}>
     */
    public static function diffForSubject(Model $subject, array $payload): array
    {
        $fields = self::fieldsForSubject($subject);
        $diff = [];

        foreach ($fields as $field) {
            if (! array_key_exists($field, $payload)) {
                continue;
            }

            $current = $subject->getAttribute($field);
            $proposed = $payload[$field];

            if ($current != $proposed) {
                $diff[] = [
                    'field' => $field,
                    'current' => $current,
                    'proposed' => $proposed,
                ];
            }
        }

        return $diff;
    }

    public static function apply(Model $subject, array $payload): void
    {
        $subject->fill(collect($payload)->only(self::fieldsForSubject($subject))->all());
        $subject->save();
    }

    /**
     * @return list<string>
     */
    private static function fieldsForSubject(Model $subject): array
    {
        return match (true) {
            $subject instanceof Episode => [
                'title',
                'bible_reference',
                'verse_text',
                'summary',
                'story_text',
                'prayer',
                'parent_questions',
                'seo_title',
                'seo_description',
                'youtube_id',
                'duration_seconds',
                'age_range',
            ],
            $subject instanceof Story => [
                'title',
                'bible_reference',
                'verse_text',
                'body',
                'seo_title',
                'seo_description',
            ],
            default => array_values(array_diff(
                $subject->getFillable(),
                ['status', 'published_at', 'slug', 'source']
            )),
        };
    }
}
