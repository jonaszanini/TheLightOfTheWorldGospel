<?php

namespace Tests\Concerns;

use App\Services\Ingest\IngestServiceUser;
use Laravel\Sanctum\NewAccessToken;

trait CreatesIngestTokens
{
    /**
     * @param  list<string>  $abilities
     */
    protected function mintIngestToken(array $abilities, string $service = 'test-bot'): NewAccessToken
    {
        $user = app(IngestServiceUser::class)->ensure($service);

        return $user->createToken('test', $abilities);
    }
}
