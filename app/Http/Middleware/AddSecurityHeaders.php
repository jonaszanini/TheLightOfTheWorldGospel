<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

class AddSecurityHeaders
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $isHot = Vite::isRunningHot();
        $hotOrigins = $isHot ? ' http://localhost:5173 http://127.0.0.1:5173' : '';
        $hotWsOrigins = $isHot ? ' ws://localhost:5173 ws://127.0.0.1:5173' : '';
        $evalDirective = $isHot ? " 'unsafe-eval'" : '';

        $csp = implode('; ', [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline'{$hotOrigins}{$evalDirective}",
            "style-src 'self' 'unsafe-inline'{$hotOrigins}",
            "img-src 'self' data: blob:",
            "font-src 'self' data:",
            "media-src 'self' blob:",
            'frame-src https://www.youtube-nocookie.com',
            "connect-src 'self'{$hotOrigins}{$hotWsOrigins}",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self' https://checkout.stripe.com https://billing.stripe.com",
            "frame-ancestors 'none'",
        ]);

        $response->headers->set('X-Frame-Options', 'DENY', false);
        $response->headers->set('X-Content-Type-Options', 'nosniff', false);
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin', false);
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()', false);
        $response->headers->set('Content-Security-Policy', $csp, false);

        if ($request->isSecure() && app()->isProduction()) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains', false);
        }

        return $response;
    }
}
