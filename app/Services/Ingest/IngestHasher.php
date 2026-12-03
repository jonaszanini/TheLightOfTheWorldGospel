<?php

namespace App\Services\Ingest;

class IngestHasher
{
    /**
     * Stable hash of the request payload for idempotency (excludes uploaded file bytes).
     *
     * @param  array<string, mixed>  $payload
     */
    public static function hash(array $payload): string
    {
        $normalized = json_encode(self::normalize($payload), JSON_THROW_ON_ERROR);

        return hash('sha256', $normalized);
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public static function sanitizeForLog(array $payload): array
    {
        $copy = $payload;

        foreach (['password', 'token', 'secret', 'file', 'file_content', 'body'] as $key) {
            if (array_key_exists($key, $copy)) {
                if ($key === 'body' && is_string($copy[$key]) && strlen($copy[$key]) > 200) {
                    $copy[$key] = '[truncated text, '.strlen($copy[$key]).' bytes]';
                } elseif ($key !== 'body') {
                    $copy[$key] = '[redacted]';
                }
            }
        }

        if (isset($copy['files']) && is_array($copy['files'])) {
            $copy['files'] = array_map(function (mixed $file): mixed {
                if (! is_array($file)) {
                    return $file;
                }

                unset($file['contents'], $file['data']);

                return $file;
            }, $copy['files']);
        }

        return $copy;
    }

    private static function normalize(mixed $value): mixed
    {
        if (! is_array($value)) {
            return $value;
        }

        if (array_is_list($value)) {
            return array_map([self::class, 'normalize'], $value);
        }

        ksort($value);

        return array_map([self::class, 'normalize'], $value);
    }
}
