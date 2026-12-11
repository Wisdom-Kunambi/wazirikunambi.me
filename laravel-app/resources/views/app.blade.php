<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        @include('partials.seo')

        {{-- Apply the saved theme before first paint to avoid a flash. Mirrors use-appearance.tsx. --}}
        <script>
            (function () {
                var a = null;
                try { a = localStorage.getItem('appearance'); } catch (e) {}
                var dark = a === 'dark' || (a !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
                document.documentElement.classList.toggle('dark', dark);
            })();
        </script>

        {{-- Matches --background in app.css, so the page never opens on a white screen. --}}
        <style>
            html { background-color: oklch(0.96 0.01 90); }
            html.dark { background-color: oklch(0 0 0); }
        </style>

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">

        <link rel="preload" as="font" type="font/woff2" href="{{ Vite::asset('resources/fonts/geist-mono-latin.woff2') }}" crossorigin>

        @php
            // No tracking or spam checks in the admin, or in its live preview of a page.
            $public = ! request()->is('admin*') && ! request()->has('cms-preview');
        @endphp
        @if ($public && config('services.recaptcha.site_key'))
            <script src="https://www.google.com/recaptcha/api.js?render={{ config('services.recaptcha.site_key') }}" async defer></script>
        @endif

        @if ($public && config('services.ga4.measurement_id'))
            <script async src="https://www.googletagmanager.com/gtag/js?id={{ config('services.ga4.measurement_id') }}"></script>
            <script>
                window.dataLayer = window.dataLayer || [];
                function gtag(){ dataLayer.push(arguments); }
                gtag('js', new Date());
                {{-- send_page_view is off here; app.tsx fires page_view manually on every
                     Inertia navigation, since this is an SPA and full page loads don't happen. --}}
                gtag('config', '{{ config('services.ga4.measurement_id') }}', { send_page_view: false });
            </script>
        @endif

        @routes
        @viteReactRefresh
        {{-- The CSS is listed so `npm run dev` also links it: imported from JS alone, Vite
             injects it late and the prerendered HTML shows unstyled first. --}}
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <noscript>
            <style>
                #app .reveal, #app .stagger-item, #app .split-word-inner, #app [style*='opacity:0'] { opacity: 1 !important; transform: none !important; }
            </style>
        </noscript>
    </head>
    <body class="font-sans antialiased">
        {{-- Same root element @inertia outputs, filled with build-time HTML for crawlers. --}}
        <div id="app" data-page="{{ json_encode($page) }}">{!! \App\Support\Seo::prerendered($page['component']) !!}</div>
    </body>
</html>
