<?php

namespace App\Services\Security;

use Illuminate\Support\Facades\URL;

class SignedPrivateMedia
{
    public function ttlMinutes(): int
    {
        $minutes = (int) config('site.signed_media_ttl_minutes', 10);

        return max(1, min($minutes, 60));
    }

    /**
     * @param  array<string, mixed>  $parameters
     */
    public function temporaryRoute(string $routeName, array $parameters = []): string
    {
        return URL::temporarySignedRoute(
            $routeName,
            now()->addMinutes($this->ttlMinutes()),
            $parameters,
        );
    }
}
