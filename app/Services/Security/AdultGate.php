<?php

namespace App\Services\Security;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AdultGate
{
    public const SESSION_PASSED_AT = 'adult_gate_passed_at';

    public const SESSION_CHALLENGE = 'adult_gate_challenge';

    public const TTL_MINUTES = 30;

    /**
     * @return array{id: string, prompt: string, input_label: string, hint: string|null}
     */
    public static function freshChallenge(): array
    {
        $variants = [
            [
                'id' => 'digits_forty_seven',
                'prompt' => 'This step is for adults. Type the number forty-seven using digits only.',
                'input_label' => 'Your answer (digits)',
                'hint' => 'Example: if the word was "twelve", you would type 12.',
                'answer' => '47',
            ],
            [
                'id' => 'multiply_6_7',
                'prompt' => 'This step is for adults. What is 6 × 7?',
                'input_label' => 'Your answer',
                'hint' => null,
                'answer' => '42',
            ],
            [
                'id' => 'digits_thirty',
                'prompt' => 'This step is for adults. Type the number thirty using digits only.',
                'input_label' => 'Your answer (digits)',
                'hint' => null,
                'answer' => '30',
            ],
        ];

        $pick = $variants[array_rand($variants)];

        return [
            'id' => $pick['id'],
            'prompt' => $pick['prompt'],
            'input_label' => $pick['input_label'],
            'hint' => $pick['hint'],
            'answer_hash' => Hash::make(strtolower(trim($pick['answer']))),
        ];
    }

    public static function storeChallenge(Request $request, array $challenge): void
    {
        $request->session()->put(self::SESSION_CHALLENGE, [
            'id' => $challenge['id'],
            'answer_hash' => $challenge['answer_hash'],
        ]);
    }

    public static function verifyAnswer(Request $request, string $answer): bool
    {
        $stored = $request->session()->get(self::SESSION_CHALLENGE);

        if (! is_array($stored) || empty($stored['answer_hash'])) {
            return false;
        }

        return Hash::check(strtolower(trim($answer)), (string) $stored['answer_hash']);
    }

    public static function passed(Request $request): bool
    {
        $raw = $request->session()->get(self::SESSION_PASSED_AT);

        if (! is_string($raw) || $raw === '') {
            return false;
        }

        try {
            $passedAt = Carbon::parse($raw);
        } catch (\Throwable) {
            return false;
        }

        return $passedAt->diffInMinutes(now()) < self::TTL_MINUTES;
    }

    public static function markPassed(Request $request): void
    {
        $request->session()->put(self::SESSION_PASSED_AT, now()->toIso8601String());
        $request->session()->forget(self::SESSION_CHALLENGE);
    }
}
