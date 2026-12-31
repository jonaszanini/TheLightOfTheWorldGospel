<?php

namespace App\Http\Requests\Auth;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class AccountDeleteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        if ($this->user()?->hasPassword()) {
            return [
                'password' => ['required', 'string'],
            ];
        }

        return [
            'confirm_text' => ['required', 'string', 'in:DELETE,delete'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'confirm_text.in' => 'Please type DELETE to confirm permanent account deletion.',
        ];
    }
}
