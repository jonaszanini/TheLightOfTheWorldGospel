<?php

namespace App\Http\Requests\Admin;

use App\Services\Ingest\YoutubeUrlParser;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ImportYoutubeVideoRequest extends FormRequest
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
        return [
            'youtube_url' => [
                'required',
                'string',
                'max:500',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (! is_string($value) || YoutubeUrlParser::extractVideoId($value) === null) {
                        $fail('Please enter a valid YouTube video URL, Shorts URL, or 11-character video ID.');
                    }
                },
            ],
            'video_type' => ['nullable', Rule::in(['auto', 'episode', 'short'])],
            'publish_now' => ['boolean'],
        ];
    }
}
