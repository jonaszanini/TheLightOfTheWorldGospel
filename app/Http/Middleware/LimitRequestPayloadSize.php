<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class LimitRequestPayloadSize
{
    private const DEFAULT_MAX_BYTES = 16384;

    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next, int $maxBytes = self::DEFAULT_MAX_BYTES): Response
    {
        $contentLength = (int) $request->header('Content-Length', 0);

        if ($contentLength > $maxBytes || strlen($request->getContent()) > $maxBytes) {
            return response()->json([
                'message' => 'Request payload is too large.',
                'code' => 'PAYLOAD_TOO_LARGE',
            ], 413);
        }

        return $next($request);
    }
}
