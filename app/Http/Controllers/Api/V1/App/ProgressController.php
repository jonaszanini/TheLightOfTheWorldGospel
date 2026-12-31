<?php

namespace App\Http\Controllers\Api\V1\App;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Validator;

class ProgressController extends Controller
{
    /**
     * @var list<string>
     */
    private const PROGRESS_SECTIONS = [
        'stickerBook',
        'goodShepherd',
        'boatOfPeace',
        'followTheStar',
        'hiddenObjects',
        'coloringStudio',
        'familyQuiz',
        'stickerBoard',
    ];

    private const MAX_SECTION_JSON_BYTES = 131072;

    public function show(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return response()->json([
            'progress' => $this->normalizeProgress($user->family_progress),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $raw = $request->has('progress') && is_array($request->input('progress'))
            ? $request->input('progress')
            : $request->all();

        $validated = Validator::make($raw, [
            'stickerBook' => ['nullable', 'array'],
            'goodShepherd' => ['nullable', 'array'],
            'boatOfPeace' => ['nullable', 'array'],
            'followTheStar' => ['nullable', 'array'],
            'hiddenObjects' => ['nullable', 'array'],
            'coloringStudio' => ['nullable', 'array'],
            'familyQuiz' => ['nullable', 'array'],
            'stickerBoard' => ['nullable', 'array'],
            'updatedAt' => ['nullable', 'string', 'max:64'],
        ])->validate();

        foreach (self::PROGRESS_SECTIONS as $section) {
            if (isset($validated[$section]) && strlen((string) json_encode($validated[$section])) > self::MAX_SECTION_JSON_BYTES) {
                return response()->json([
                    'message' => "The {$section} progress payload is too large.",
                    'errors' => [$section => ["The {$section} progress payload exceeds the allowed size."]],
                ], 422);
            }
        }

        $existing = $this->normalizeProgress($user->family_progress);
        $merged = $this->mergeProgress($existing, $validated);

        $user->forceFill([
            'family_progress' => $merged,
        ])->save();

        return response()->json([
            'progress' => $merged,
        ]);
    }

    /**
     * @param  array<string, mixed>|null  $stored
     * @return array{
     *     stickerBook: array<mixed>|null,
     *     goodShepherd: array<mixed>|null,
     *     boatOfPeace: array<mixed>|null,
     *     followTheStar: array<mixed>|null,
     *     hiddenObjects: array<mixed>|null,
     *     coloringStudio: array<mixed>|null,
     *     familyQuiz: array<mixed>|null,
     *     stickerBoard: array<mixed>|null,
     *     updatedAt: string|null
     * }
     */
    private function normalizeProgress(?array $stored): array
    {
        $stored = is_array($stored) ? $stored : [];

        return [
            'stickerBook' => isset($stored['stickerBook']) && is_array($stored['stickerBook']) ? $stored['stickerBook'] : null,
            'goodShepherd' => isset($stored['goodShepherd']) && is_array($stored['goodShepherd']) ? $stored['goodShepherd'] : null,
            'boatOfPeace' => isset($stored['boatOfPeace']) && is_array($stored['boatOfPeace']) ? $stored['boatOfPeace'] : null,
            'followTheStar' => isset($stored['followTheStar']) && is_array($stored['followTheStar']) ? $stored['followTheStar'] : null,
            'hiddenObjects' => isset($stored['hiddenObjects']) && is_array($stored['hiddenObjects']) ? $stored['hiddenObjects'] : null,
            'coloringStudio' => isset($stored['coloringStudio']) && is_array($stored['coloringStudio']) ? $stored['coloringStudio'] : null,
            'familyQuiz' => isset($stored['familyQuiz']) && is_array($stored['familyQuiz']) ? $stored['familyQuiz'] : null,
            'stickerBoard' => isset($stored['stickerBoard']) && is_array($stored['stickerBoard']) ? $stored['stickerBoard'] : null,
            'updatedAt' => isset($stored['updatedAt']) && is_string($stored['updatedAt']) ? $stored['updatedAt'] : null,
        ];
    }

    /**
     * @param  array<string, mixed>  $existing
     * @param  array<string, mixed>  $incoming
     * @return array{
     *     stickerBook: array<mixed>|null,
     *     goodShepherd: array<mixed>|null,
     *     boatOfPeace: array<mixed>|null,
     *     followTheStar: array<mixed>|null,
     *     hiddenObjects: array<mixed>|null,
     *     coloringStudio: array<mixed>|null,
     *     familyQuiz: array<mixed>|null,
     *     stickerBoard: array<mixed>|null,
     *     updatedAt: string
     * }
     */
    private function mergeProgress(array $existing, array $incoming): array
    {
        $merged = $existing;

        foreach (self::PROGRESS_SECTIONS as $section) {
            if (! array_key_exists($section, $incoming) || $incoming[$section] === null) {
                continue;
            }

            if ($existing[$section] === null) {
                $merged[$section] = $incoming[$section];

                continue;
            }

            $merged[$section] = $this->mergeValues($existing[$section], $incoming[$section]);
        }

        $merged['updatedAt'] = $this->resolveUpdatedAt(
            $existing['updatedAt'] ?? null,
            $incoming['updatedAt'] ?? null,
        );

        return $merged;
    }

    private function mergeValues(mixed $existing, mixed $incoming): mixed
    {
        if (is_array($existing) && is_array($incoming)) {
            if ($existing === []) {
                return $incoming;
            }

            if ($incoming === []) {
                return $existing;
            }

            if (array_is_list($existing) && array_is_list($incoming)) {
                return $this->mergeList($existing, $incoming);
            }

            $result = $existing;
            foreach ($incoming as $key => $value) {
                if (! array_key_exists($key, $result) || $result[$key] === null) {
                    $result[$key] = $value;

                    continue;
                }

                if ($value === null) {
                    continue;
                }

                $result[$key] = $this->mergeValues($result[$key], $value);
            }

            return $result;
        }

        if ((is_int($existing) || is_float($existing)) && (is_int($incoming) || is_float($incoming))) {
            return max($existing, $incoming);
        }

        if (is_bool($existing) && is_bool($incoming)) {
            return $existing || $incoming;
        }

        return $incoming;
    }

    /**
     * @param  list<mixed>  $existing
     * @param  list<mixed>  $incoming
     * @return list<mixed>
     */
    private function mergeList(array $existing, array $incoming): array
    {
        $result = $existing;

        foreach ($incoming as $item) {
            if (! in_array($item, $result, true)) {
                $result[] = $item;
            }
        }

        return array_values($result);
    }

    private function resolveUpdatedAt(?string $existing, ?string $incoming): string
    {
        $latest = now();

        foreach ([$existing, $incoming] as $candidate) {
            if ($candidate === null || trim($candidate) === '') {
                continue;
            }

            try {
                $parsed = Carbon::parse($candidate);
                if ($parsed->greaterThan($latest)) {
                    $latest = $parsed;
                }
            } catch (\Throwable) {
                // Ignore unparseable timestamps and fall back to server time.
            }
        }

        return $latest->toIso8601String();
    }
}
