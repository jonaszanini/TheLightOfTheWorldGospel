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
        @endphp

        <title>{{ $pageTitle }}</title>
        <meta name="description" content="{{ $pageDescription }}">
        <link rel="canonical" href="{{ $canonical }}">
        <meta name="robots" content="{{ $robots }}">
        <meta name="p:domain_verify" content="70c0ec81d014fecd356be5ce43f2c5d2"/>

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body class="bg-cream text-navy font-sans antialiased text-lg">
        @inertia
    </body>
</html>