<?php

namespace App\Http\Requests\Auth;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class GoogleAuthRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'id_token' => ['nullable', 'required_without:pending_confirmation_token', 'string', 'max:8192'],
            'nonce' => ['nullable', 'required_without:pending_confirmation_token', 'string', 'min:16', 'max:256'],
            'pending_confirmation_token' => ['nullable', 'string', 'max:4096'],
            'parent_confirmation' => ['sometimes', 'boolean'],
            'device_name' => ['nullable', 'string', 'max:120'],
        ];
    }
}
