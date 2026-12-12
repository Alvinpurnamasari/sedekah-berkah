<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="theme-color" content="#176B43">

    @php
        $seoSettings = \Illuminate\Support\Facades\DB::table('settings')
            ->whereIn('setting_key', [
                'site_title',
                'meta_description',
                'meta_keywords',
                'favicon',
            ])
            ->pluck('setting_value', 'setting_key');

        $siteTitle = $seoSettings->get('site_title') ?: config('app.name', 'Sedekah Berkah');
        $metaDescription = $seoSettings->get('meta_description') ?: 'Sedekah Berkah adalah platform sedekah digital yang berfokus pada penyaluran bantuan secara terarah dan transparan.';
        $metaKeywords = $seoSettings->get('meta_keywords');
        $favicon = $seoSettings->get('favicon');
    @endphp

    <title inertia>{{ $siteTitle }}</title>

    <meta name="description" content="{{ $metaDescription }}">

    @if ($metaKeywords)
        <meta name="keywords" content="{{ $metaKeywords }}">
    @endif

    @if ($favicon)
        <link rel="icon" href="{{ asset('storage/' . $favicon) }}">
    @endif

    <link rel="manifest" href="/manifest.webmanifest">

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @inertiaHead
</head>
<body>
    <div id="app" data-page="{{ json_encode($page) }}"></div>
</body>
</html>
