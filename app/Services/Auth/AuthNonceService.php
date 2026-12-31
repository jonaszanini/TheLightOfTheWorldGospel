<?php

namespace App\Services\Auth;

use App\Models\AuthNonce;

class AuthNonceService
{
    private const TTL_MINUTES = 5;

    /**
     * @return array{nonce: string, expires_at: string}
     */
    public function issue(string $purpose, ?string $ip): array
    {
        $rawNonce = bin2hex(random_bytes(32));
        $expiresAt = now()->addMinutes(self::TTL_MINUTES);

        AuthNonce::query()->create([
            'nonce_hash' => hash('sha256', $rawNonce),
            'purpose' => $purpose,
            'ip_hash' => AuthAuditLogger::hashIp($ip),
            'expires_at' => $expiresAt,
        ]);

        return [
            'nonce' => $rawNonce,
            'expires_at' => $expiresAt->toIso8601String(),
        ];
    }

    public function consumeOrFail(string $rawNonce, string $purpose): void
    {
        $trimmed = trim($rawNonce);

        if ($trimmed === '') {
            throw new GoogleAuthException(
                'INVALID_OR_EXPIRED_NONCE',
                'This sign-in request has expired. Please try again.',
                401,
            );
        }

        $affected = AuthNonce::query()
            ->where('nonce_hash', hash('sha256', $trimmed))
            ->where('purpose', $purpose)
            ->whereNull('used_at')
            ->where('expires_at', '>', now())
            ->update(['used_at' => now()]);

        if ($affected !== 1) {
            throw new GoogleAuthException(
                'INVALID_OR_EXPIRED_NONCE',
                'This sign-in request has expired or was already used. Please try again.',
                401,
            );
        }
    }
}
