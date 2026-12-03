<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEpisodeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->is_admin === true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $episodeId = $this->route('episode')?->id;

        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', Rule::unique('episodes', 'slug')->ignore($episodeId)],
            'video_type' => ['required', Rule::in(['episode', 'short'])],
            'youtube_id' => ['nullable', 'string', 'max:32'],
            'bible_reference' => ['nullable', 'string', 'max:255'],
            'age_range' => ['nullable', 'string', 'max:255'],
            'summary' => ['nullable', 'string'],
            'series_id' => ['nullable', 'integer', 'exists:series,id'],
            'story_id' => ['nullable', 'integer', 'exists:stories,id'],
            'verse_text' => ['nullable', 'string'],
            'story_text' => ['nullable', 'string'],
            'prayer' => ['nullable', 'string'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string'],
            'thumbnail' => ['nullable', 'image', 'max:5120'],
            'published_public_at' => ['nullable', 'date'],
            'published_for_members_at' => ['nullable', 'date'],
        ];
    }
}
