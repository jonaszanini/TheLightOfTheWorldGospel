<?php

namespace App\Services\Auth;

use RuntimeException;

class GoogleAuthException extends RuntimeException
{
    public function __construct(
        public readonly string $reasonCode,
        string $message,
        public readonly int $statusCode = 401,
    ) {
        parent::__construct($message);
    }
}
