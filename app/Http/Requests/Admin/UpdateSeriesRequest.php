<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSeriesRequest extends FormRequest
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
        $seriesId = $this->route('series')?->id;

        return [
            'slug' => ['required', 'string', 'max:255', Rule::unique('series', 'slug')->ignore($seriesId)],
            'title' => ['required', 'string', 'max:255'],
            'testament' => ['required', Rule::in(['old', 'new'])],
            'sort' => ['required', 'integer', 'min:0'],
            'description' => ['nullable', 'string'],
        ];
    }
}
