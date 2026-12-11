<?php

namespace App\Support;

use Illuminate\Support\Facades\File;

class Seo
{
    public static function url(string $path = '/'): string
    {
        // Uploaded images may live on another site.
        return str_starts_with($path, 'https://') ? $path : rtrim(config('seo.url'), '/').'/'.ltrim($path, '/');
    }

    /**
     * Meta data for a named route, or null when the route has no SEO entry.
     *
     * @return array{title: string, description: string, canonical: string}|null
     */
    public static function page(?string $routeName): ?array
    {
        $page = $routeName ? (config('seo.pages')[$routeName] ?? null) : null;

        return $page ? [
            'title' => $page['title'],
            'description' => $page['description'],
            'canonical' => self::url($page['path']),
        ] : null;
    }

    /**
     * JSON-LD graph for a page. Nodes share stable @ids so search engines
     * resolve the same person, site and company across every URL.
     */
    public static function graph(string $routeName): array
    {
        $page = config("seo.pages.$routeName");
        $person = config('seo.person');
        $org = config('seo.organization');

        $url = self::url($page['path']);
        $personRef = ['@id' => self::url('/').'#person'];
        $siteRef = ['@id' => self::url('/').'#website'];
        $orgRef = ['@id' => $org['url'].'#organization'];

        $webPage = [
            '@type' => $page['schema'],
            '@id' => $url.'#webpage',
            'url' => $url,
            'name' => $page['title'],
            'description' => $page['description'],
            'inLanguage' => 'en',
            'isPartOf' => $siteRef,
            'dateModified' => $page['lastmod'],
        ];
        $webPage[$page['schema'] === 'ProfilePage' ? 'mainEntity' : 'about'] = $personRef;

        $nodes = [
            [
                '@type' => 'Person',
                ...$personRef,
                'name' => $person['name'],
                'givenName' => $person['given_name'],
                'familyName' => $person['family_name'],
                'url' => self::url('/'),
                'mainEntityOfPage' => self::url('/about'),
                'image' => array_map(self::url(...), $person['images']),
                'description' => $person['description'],
                'jobTitle' => $person['job_titles'],
                'worksFor' => $orgRef,
                'knowsAbout' => $person['knows_about'],
                'knowsLanguage' => $person['languages'],
                'email' => 'mailto:'.$person['email'],
                'telephone' => $person['telephone'],
                'address' => [
                    '@type' => 'PostalAddress',
                    'addressLocality' => $person['locality'],
                    'addressCountry' => $person['country'],
                ],
                'sameAs' => $person['same_as'],
            ],
            [
                '@type' => 'Organization',
                ...$orgRef,
                'name' => $org['name'],
                'url' => $org['url'],
                'foundingDate' => $org['founding_date'],
                'slogan' => $org['slogan'],
                'founder' => $personRef,
                'sameAs' => $org['same_as'],
            ],
            [
                '@type' => 'WebSite',
                ...$siteRef,
                'url' => self::url('/'),
                'name' => config('seo.site_name'),
                'inLanguage' => 'en',
                'publisher' => $personRef,
            ],
            $webPage,
        ];

        if ($routeName !== 'home') {
            $nodes[] = [
                '@type' => 'BreadcrumbList',
                'itemListElement' => [
                    ['@type' => 'ListItem', 'position' => 1, 'name' => 'Waziri Kunambi', 'item' => self::url('/')],
                    ['@type' => 'ListItem', 'position' => 2, 'name' => $page['label'], 'item' => $url],
                ],
            ];
        }

        return ['@context' => 'https://schema.org', '@graph' => $nodes];
    }

    /**
     * HTML of a page for crawlers that don't run JavaScript; React replaces it on load.
     * Built by `npm run build` from the default content, or by the admin's browser
     * after publishing. Never returns HTML that is out of step with the content.
     */
    public static function prerendered(string $component): string
    {
        if (! isset(config('seo.pages')[$component])) {
            return '';
        }

        $file = Content::isDefault()
            ? resource_path("prerendered/$component.html")
            : (self::snapshotStale() ? '' : Content::path("snapshot/$component.html"));

        return $file !== '' && is_file($file) ? (string) file_get_contents($file) : '';
    }

    public static function snapshotStale(): bool
    {
        $file = Content::path('snapshot/version');

        return ! Content::isDefault() && (! is_file($file) || trim((string) file_get_contents($file)) !== Content::version());
    }

    /** @param array<string, string> $pages HTML keyed by page component. */
    public static function storeSnapshot(string $version, array $pages): void
    {
        File::ensureDirectoryExists(Content::path('snapshot'));
        File::delete(Content::path('snapshot/version'));
        foreach ($pages as $component => $html) {
            File::put(Content::path("snapshot/$component.html"), $html);
        }
        File::put(Content::path('snapshot/version'), $version);
    }
}
