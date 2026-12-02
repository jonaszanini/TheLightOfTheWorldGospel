<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Support\Facades\View;
use Inertia\Inertia;
use Inertia\Response;

trait RendersInertiaWithSeo
{
    /**
     * @param  array<string, mixed>  $props
     * @param  array<string, string|null>  $seo
     */
    protected function renderInertiaWithSeo(string $component, array $props = [], array $seo = []): Response
    {
        $seo = array_merge([
            'title' => config('app.name'),
            'description' => (string) config('app.description'),
            'canonical' => url()->current(),
            'robots' => 'index, follow',
        ], $seo);

        View::share('seo', $seo);

        return Inertia::render($component, $props);
    }
}
