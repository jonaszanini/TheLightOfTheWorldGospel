<?php

namespace App\Http\Middleware;

use App\Services\Ingest\IngestAbilityChecker;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureIngestAbility
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next, string $ability): Response
    {
        $user = $request->user();

        if ($user === null) {
            return response()->json(['message' => 'Unauthenticated.'], Response::HTTP_UNAUTHORIZED);
        }

        $token = $user->currentAccessToken();

        if ($token === null) {
            return response()->json(['message' => 'Unauthenticated.'], Response::HTTP_UNAUTHORIZED);
        }

        if (! $user->isIngestService()) {
            return response()->json(['message' => 'Token is not authorized for ingest.'], Response::HTTP_FORBIDDEN);
        }

        if (! IngestAbilityChecker::allows($token, $ability)) {
            return response()->json(['message' => 'Token is missing the required ingest ability.'], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
