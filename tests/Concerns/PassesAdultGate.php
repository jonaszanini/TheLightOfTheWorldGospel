<?php

namespace Tests\Concerns;

use App\Services\Security\AdultGate;

trait PassesAdultGate
{
    protected function withAdultGatePassed(): static
    {
        return $this->withSession([
            AdultGate::SESSION_PASSED_AT => now()->toIso8601String(),
        ]);
    }
}
