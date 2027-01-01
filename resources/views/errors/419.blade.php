@php
    $activeLocale = \App\Support\I18n::resolveFromRequest(request());
    $pageTitle = \App\Support\I18n::t('legal.errors.419.title', [], $activeLocale);
    $codeLabel = \App\Support\I18n::t('legal.errors.code_label', ['code' => '419'], $activeLocale);
    $heading = \App\Support\I18n::t('legal.errors.419.heading', [], $activeLocale);
    $body = \App\Support\I18n::t('legal.errors.419.body', [], $activeLocale);
    $retryLabel = \App\Support\I18n::t('legal.errors.retry', [], $activeLocale);
    $backHome = \App\Support\I18n::t('legal.errors.back_home', [], $activeLocale);
    $brandName = \App\Support\I18n::t('common.brand.name', [], $activeLocale);
@endphp
<!DOCTYPE html>
<html lang="{{ $activeLocale }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>{{ $pageTitle }} | {{ $brandName }}</title>
    <style>
        *, *::before, *::after { box-sizing: border-box; }
        body {
            margin: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 24px 16px;
            background-color: #FAF5EA;
            color: #2B1D14;
            font-family: ui-rounded, "Segoe UI", system-ui, -apple-system, sans-serif;
            line-height: 1.6;
        }
        .card {
            width: 100%;
            max-width: 520px;
            background-color: #FFFDF9;
            border: 2px solid #E8DCC8;
            border-radius: 28px;
            padding: 36px 28px;
            text-align: center;
            box-shadow: 0 12px 32px rgba(43, 29, 20, 0.08);
        }
        .badge {
            display: inline-block;
            padding: 5px 14px;
            border-radius: 999px;
            background-color: #F4E8CC;
            color: #6B4A16;
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            margin-bottom: 16px;
        }
        .icon {
            width: 56px;
            height: 56px;
            margin: 0 auto 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 999px;
            background-color: #FFF3D4;
            color: #B77416;
        }
        h1 {
            margin: 0 0 12px;
            font-family: Georgia, "Times New Roman", serif;
            font-size: clamp(1.6rem, 4vw, 2rem);
            font-weight: 700;
            line-height: 1.25;
            color: #2B1D14;
        }
        p {
            margin: 0 auto 24px;
            max-width: 420px;
            font-size: 16px;
            color: #5C4534;
        }
        .actions {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
            justify-content: center;
        }
        .btn-primary, .btn-secondary {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 46px;
            padding: 10px 22px;
            border-radius: 999px;
            font-size: 15px;
            font-weight: 800;
            text-decoration: none;
            cursor: pointer;
            font-family: inherit;
            transition: background-color 150ms ease, transform 150ms ease;
        }
        .btn-primary {
            background-color: #E09F3E;
            color: #2B1D14;
            border: 2px solid #C9892B;
        }
        .btn-primary:hover { background-color: #D4902F; }
        .btn-secondary {
            background-color: #FAF5EA;
            color: #2B1D14;
            border: 2px solid #D8C8AE;
        }
        .btn-secondary:hover { background-color: #F0E6D3; }
        .brand {
            margin-top: 26px;
            font-size: 12px;
            font-weight: 700;
            color: #826A56;
            letter-spacing: 0.02em;
        }
        @media (min-width: 480px) {
            .card { padding: 44px 40px; }
        }
    </style>
</head>
<body>
    <main class="card" role="main">
        <div class="icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12a9 9 0 1 1-3-6.7L21 8"></path>
                <polyline points="21 3 21 8 16 8"></polyline>
            </svg>
        </div>
        <span class="badge">{{ $codeLabel }}</span>
        <h1>{{ $heading }}</h1>
        <p>{{ $body }}</p>
        <div class="actions">
            <button type="button" class="btn-primary" onclick="window.location.reload()">{{ $retryLabel }}</button>
            <a href="{{ url('/') }}" class="btn-secondary">{{ $backHome }}</a>
        </div>
        <div class="brand">{{ $brandName }}</div>
    </main>
</body>
</html>
