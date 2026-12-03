<?php

namespace App\Http\Middleware;

use App\Services\Entitlements\Entitlements;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveMember
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null) {
            return redirect()->route('login');
        }

        if (Entitlements::for($user)->hasActiveMembership()) {
            return $next($request);
        }

        return redirect()
            ->route('join.show')
            ->with('status', 'membership-required');
    }
}
