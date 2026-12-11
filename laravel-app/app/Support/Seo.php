<?php

namespace App\Support;

class Seo
{
    public static function url(string $path = '/'): string
    {
        return rtrim(config('seo.url'), '/').'/'.ltrim($path, '/');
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
     * HTML rendered from the React pages at build time (npm run build).
     * React replaces it on load; crawlers that don't run JavaScript read it.
     */
    public static function prerendered(string $component): string
    {
        $file = resource_path('prerendered/'.basename($component).'.html');

        return is_file($file) ? file_get_contents($file) : '';
    }
}
