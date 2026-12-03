<?php

namespace App\Services\Ingest;

use App\Models\Episode;
use Illuminate\Validation\Rule;

class PrintableSiteJsonParser
{
    /**
     * @param  array<string, mixed>  $payload
     * @return array{attributes: array<string, mixed>, files: list<array<string, mixed>>}
     */
    public function parse(array $payload): array
    {
        $validated = validator($payload, [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'summary' => ['nullable', 'string'],
            'age_range' => ['nullable', 'string', 'max:255'],
            'access' => ['required', Rule::in(['free', 'member', 'members', 'paid'])],
            'verse' => ['nullable', 'array'],
            'verse.text' => ['nullable', 'string'],
            'verse.reference' => ['nullable', 'string', 'max:255'],
            'verse.version' => ['nullable', 'string', 'max:32'],
            'verse.notice' => ['nullable', 'string'],
            'type' => ['nullable', 'string', 'max:255'],
            'access_note' => ['nullable', 'string'],
            'youtube_url' => ['nullable', 'string', 'max:2048'],
            'passage' => ['nullable', 'string', 'max:255'],
            'episode' => ['nullable', 'integer', 'min:1'],
            'files' => ['nullable', 'array'],
            'files.*.path' => ['nullable', 'string'],
            'files.*.name' => ['required_with:files', 'string', 'max:255'],
            'files.*.kind' => ['nullable', 'string', 'max:255'],
            'files.*.pages' => ['nullable', 'integer', 'min:1'],
        ])->validate();

        $verse = is_array($validated['verse'] ?? null) ? $validated['verse'] : [];

        $access = $validated['access'] === 'members' ? 'member' : $validated['access'];

        $episodeId = $this->resolveEpisodeId(
            $validated['episode'] ?? null,
            $validated['youtube_url'] ?? null,
        );

        $attributes = [
            'slug' => $validated['slug'],
            'title' => $validated['title'],
            'summary' => $validated['summary'] ?? null,
            'age_range' => $validated['age_range'] ?? null,
            'access' => $access,
            'verse_text' => $verse['text'] ?? null,
            'verse_reference' => $verse['reference'] ?? null,
            'verse_version' => $verse['version'] ?? null,
            'verse_notice' => $verse['notice'] ?? null,
            'printable_type' => $validated['type'] ?? null,
            'access_note' => $validated['access_note'] ?? null,
            'youtube_url' => $validated['youtube_url'] ?? null,
            'passage' => $validated['passage'] ?? null,
            'episode_id' => $episodeId,
        ];

        $files = [];
        foreach ($validated['files'] ?? [] as $index => $file) {
            $files[] = [
                'sort' => $index,
                'label' => $file['name'],
                'source_name' => $file['name'],
                'source_path' => $file['path'] ?? null,
                'file_kind' => $file['kind'] ?? null,
                'pages' => $file['pages'] ?? null,
            ];
        }

        return [
            'attributes' => $attributes,
            'files' => $files,
        ];
    }

    private function resolveEpisodeId(?int $number, ?string $youtubeUrl): ?int
    {
        if ($number !== null) {
            $id = Episode::query()->where('number', $number)->value('id');
            if ($id !== null) {
                return (int) $id;
            }
        }

        $videoId = YoutubeUrlParser::extractVideoId($youtubeUrl);
        if ($videoId !== null) {
            $id = Episode::query()->where('youtube_id', $videoId)->value('id');
            if ($id !== null) {
                return (int) $id;
            }
        }

        return null;
    }
}
