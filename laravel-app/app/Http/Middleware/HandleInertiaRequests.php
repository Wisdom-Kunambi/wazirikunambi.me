<?php

namespace App\Http\Middleware;

use App\Support\Content;
use App\Support\Seo;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        return array_merge(parent::share($request), [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user()?->only('name', 'email'),
            ],
            'flash' => [
                'status' => $request->session()->get('status'),
            ],
            'seo' => Seo::page($request->route()?->getName()),
            // Public pages only; admin screens load just what they edit.
            'content' => array_key_exists($request->route()?->getName() ?? '', config('seo.pages')) ? Content::all() : null,
            'recaptchaSiteKey' => config('services.recaptcha.site_key'),
        ]);
    }
}
