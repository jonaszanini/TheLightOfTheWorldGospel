<?php

namespace App\Services\Auth;

use App\Models\AuthAuditLog;

class AuthAuditLogger
{
    public static function hashIp(?string $ip): string
    {
        return hash_hmac('sha256', (string) ($ip ?? ''), (string) config('app.key'));
    }

    public function log(?int $userId, string $eventType, ?string $reasonCode, ?string $ip): void
    {
        AuthAuditLog::query()->create([
            'user_id' => $userId,
            'event_type' => substr($eventType, 0, 64),
            'reason_code' => $reasonCode !== null ? substr($reasonCode, 0, 64) : null,
            'ip_hash' => self::hashIp($ip),
            'created_at' => now(),
        ]);
    }
}
