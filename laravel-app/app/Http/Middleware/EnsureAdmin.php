<?php

namespace App\Http\Middleware;

use App\Support\ContentSchema;
use App\Support\Seo;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! hash_equals(strtolower(config('cms.admin_email')), strtolower($request->user()?->email ?? ''))) {
            return $request->expectsJson() && ! $request->inertia()
                ? response()->json(['message' => 'Your session has ended. Sign in again in a new tab, then press Publish.'], 401)
                : redirect()->guest('/admin/login');
        }

        Inertia::share('cms', fn () => [
            'nav' => collect(ContentSchema::sections())->map(fn ($s, $key) => ['key' => $key, 'label' => $s['label'], 'area' => $s['area']])->values(),
            'stale' => Seo::snapshotStale(),
        ]);

        return $next($request);
    }
}
