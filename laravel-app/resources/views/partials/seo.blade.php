@use('App\Support\Seo')
@php
    $routeName = request()->route()?->getName();
    $seo = Seo::page($routeName);
    $share = config('seo.share_image');
@endphp

<title inertia>{{ $seo['title'] ?? config('app.name') }}</title>

@if ($seo)
    {{-- inertia="…" keys match <Head> in site-layout.tsx, which updates these on client-side visits. --}}
    <meta name="description" content="{{ $seo['description'] }}" inertia="description">
    <link rel="canonical" href="{{ $seo['canonical'] }}" inertia="canonical">
    <meta name="author" content="{{ config('seo.person.name') }}">
    <meta name="robots" content="index, follow, max-image-preview:large">

    <meta property="og:site_name" content="{{ config('seo.site_name') }}">
    <meta property="og:locale" content="en_US">
    <meta property="og:type" content="{{ $routeName === 'about' ? 'profile' : 'website' }}">
    <meta property="og:title" content="{{ $seo['title'] }}">
    <meta property="og:description" content="{{ $seo['description'] }}">
    <meta property="og:url" content="{{ $seo['canonical'] }}">
    <meta property="og:image" content="{{ Seo::url($share['path']) }}">
    @if ($share['width'])
        <meta property="og:image:width" content="{{ $share['width'] }}">
        <meta property="og:image:height" content="{{ $share['height'] }}">
    @endif
    <meta property="og:image:alt" content="{{ $share['alt'] }}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{{ $seo['title'] }}">
    <meta name="twitter:description" content="{{ $seo['description'] }}">
    <meta name="twitter:image" content="{{ Seo::url($share['path']) }}">
    <meta name="twitter:image:alt" content="{{ $share['alt'] }}">

    @if (config('seo.google_site_verification'))
        <meta name="google-site-verification" content="{{ config('seo.google_site_verification') }}">
    @endif

    <script type="application/ld+json">{!! json_encode(Seo::graph($routeName), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) !!}</script>
@endif
