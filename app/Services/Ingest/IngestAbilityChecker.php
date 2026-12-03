<?php

namespace App\Services\Ingest;

use Laravel\Sanctum\PersonalAccessToken;

class IngestAbilityChecker
{
    public static function allows(PersonalAccessToken $token, string $requiredAbility): bool
    {
        if ($token->can($requiredAbility)) {
            return true;
        }

        $aliases = config('ingest.ability_aliases', []);

        foreach ($aliases as $alias => $canonical) {
            if ($canonical === $requiredAbility && $token->can($alias)) {
                return true;
            }
        }

        if ($requiredAbility === 'ingest:stories' && $token->can('ingest:episodes')) {
            return true;
        }

        return false;
    }
}
