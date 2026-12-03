<?php

namespace App\Http\Controllers;

use Illuminate\Http\Response;

class RobotsController extends Controller
{
    public function __invoke(): Response
    {
        $canonical = rtrim((string) config('site.canonical_url'), '/');
        $lines = [
            'User-agent: *',
            'Allow: /',
            'Disallow: /login',
            'Disallow: /register',
            'Disallow: /account',
            'Disallow: /profile',
            'Disallow: /join',
            'Disallow: /parents',
            'Disallow: /forgot-password',
            'Disallow: /reset-password',
            'Disallow: /verify-email',
            'Disallow: /admin',
            'Disallow: /members',
            'Disallow: /stripe',
            'Disallow: /api',
            '',
            'Sitemap: '.$canonical.'/sitemap.xml',
        ];

        return response(implode("\n", $lines)."\n", 200, [
            'Content-Type' => 'text/plain; charset=UTF-8',
        ]);
    }
}
