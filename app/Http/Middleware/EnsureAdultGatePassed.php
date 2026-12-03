<?php

namespace App\Http\Middleware;

use App\Services\Security\AdultGate;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdultGatePassed
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (AdultGate::passed($request)) {
            return $next($request);
        }

        $request->session()->put('url.intended', $request->fullUrl());

        return redirect()->route('parents.show', [
            'redirect' => $request->path(),
        ]);
    }
}
