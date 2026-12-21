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
     * @return array{id: string, prompt: string, input_label: string, hint: string|null, answer_hash: string}
     */
    public static function freshChallenge(): array
    {
        if (random_int(0, 1) === 0) {
            $a = random_int(3, 9);
            $b = random_int(3, 9);

            return [
                'id' => "multiply_{$a}_{$b}",
                'prompt' => "This step is for adults. What is {$a} × {$b}?",
                'input_label' => 'Your answer',
                'hint' => null,
                'answer_hash' => Hash::make((string) ($a * $b)),
            ];
        }

        $number = random_int(21, 89);
        $word = self::numberToWords($number);

        return [
            'id' => "digits_{$number}",
            'prompt' => "This step is for adults. Type the number {$word} using digits only.",
            'input_label' => 'Your answer (digits)',
            'hint' => 'Example: if the word was "twelve", you would type 12.',
            'answer_hash' => Hash::make((string) $number),
        ];
    }

    private static function numberToWords(int $number): string
    {
        $tens = [
            20 => 'twenty',
            30 => 'thirty',
            40 => 'forty',
            50 => 'fifty',
            60 => 'sixty',
            70 => 'seventy',
            80 => 'eighty',
        ];
        $ones = [
            1 => 'one',
            2 => 'two',
            3 => 'three',
            4 => 'four',
            5 => 'five',
            6 => 'six',
            7 => 'seven',
            8 => 'eight',
            9 => 'nine',
        ];

        $tenPart = (int) (floor($number / 10) * 10);
        $onePart = $number % 10;

        if ($onePart === 0) {
            return $tens[$tenPart];
        }

        return $tens[$tenPart].'-'.$ones[$onePart];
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
