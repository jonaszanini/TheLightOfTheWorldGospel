<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        @php
            $seo = $seo ?? [];
            $pageTitle = $seo['title'] ?? config('app.name');
            $pageDescription = $seo['description'] ?? config('app.description');
            $canonical = $seo['canonical'] ?? url()->current();
            $robots = $seo['robots'] ?? 'index, follow';
            $og = is_array($seo['og'] ?? null) ? $seo['og'] : [];
            $twitter = is_array($seo['twitter'] ?? null) ? $seo['twitter'] : [];
            $jsonLdBlocks = is_array($seo['json_ld'] ?? null) ? $seo['json_ld'] : [];
        @endphp

        <title>{{ $pageTitle }}</title>
        <meta name="description" content="{{ $pageDescription }}">
        <link rel="canonical" href="{{ $canonical }}">
        <meta name="robots" content="{{ $robots }}">
        <meta name="p:domain_verify" content="70c0ec81d014fecd356be5ce43f2c5d2"/>

        <meta property="og:title" content="{{ $og['title'] ?? $pageTitle }}">
        <meta property="og:description" content="{{ $og['description'] ?? $pageDescription }}">
        <meta property="og:url" content="{{ $og['url'] ?? $canonical }}">
        <meta property="og:type" content="{{ $og['type'] ?? 'website' }}">
        @if (! empty($og['image']))
            <meta property="og:image" content="{{ $og['image'] }}">
        @endif

        <meta name="twitter:card" content="{{ $twitter['card'] ?? 'summary_large_image' }}">
        <meta name="twitter:title" content="{{ $twitter['title'] ?? $pageTitle }}">
        <meta name="twitter:description" content="{{ $twitter['description'] ?? $pageDescription }}">
        @if (! empty($twitter['image']))
            <meta name="twitter:image" content="{{ $twitter['image'] }}">
        @endif

        @foreach ($jsonLdBlocks as $jsonLd)
            <script type="application/ld+json">{!! json_encode($jsonLd, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) !!}</script>
        @endforeach

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body class="bg-cream text-ink font-sans antialiased">
        @inertia
    </body>
</html>