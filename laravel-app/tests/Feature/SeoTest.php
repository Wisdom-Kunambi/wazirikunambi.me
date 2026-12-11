<?php

namespace Tests\Feature;

use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class SeoTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public static function pages(): array
    {
        return [['home', '/'], ['about', '/about'], ['projects', '/projects'], ['resume', '/resume'], ['contact', '/contact']];
    }

    #[DataProvider('pages')]
    public function test_page_has_complete_metadata(string $name, string $path): void
    {
        $html = $this->get($path)->assertOk()->getContent();
        $canonical = 'https://wazirikunambi.me'.$path;

        $this->assertSame(1, substr_count($html, '<title'));
        $this->assertSame(1, substr_count($html, 'name="description"'));
        $this->assertStringContainsString('<link rel="canonical" href="'.$canonical.'"', $html);
        $this->assertStringContainsString('<meta property="og:url" content="'.$canonical.'">', $html);
        $this->assertStringNotContainsString('noindex', $html);
    }

    #[DataProvider('pages')]
    public function test_page_has_valid_structured_data(string $name, string $path): void
    {
        $html = $this->get($path)->getContent();
        $this->assertSame(1, preg_match('#<script type="application/ld\+json">(.*?)</script>#s', $html, $match));

        $graph = json_decode($match[1], true, flags: JSON_THROW_ON_ERROR)['@graph'];
        $byType = array_column($graph, null, '@type');

        $this->assertSame('Waziri Kunambi', $byType['Person']['name']);
        foreach ($byType['Person']['image'] as $url) {
            $this->assertFileExists(public_path(parse_url($url, PHP_URL_PATH)));
        }
        if ($name === 'about') {
            $this->assertSame($byType['Person']['@id'], $byType['ProfilePage']['mainEntity']['@id']);
        }
    }

    public function test_titles_and_descriptions_are_unique_and_fit_search_results(): void
    {
        $pages = collect(config('seo.pages'));
        $this->assertCount($pages->count(), $pages->pluck('title')->unique());
        $this->assertCount($pages->count(), $pages->pluck('description')->unique());

        foreach ($pages as $page) {
            $this->assertLessThanOrEqual(60, mb_strlen($page['title']), $page['title']);
            $this->assertLessThanOrEqual(160, mb_strlen($page['description']), $page['description']);
        }
    }

    public function test_sitemap_lists_every_page_with_existing_images(): void
    {
        $response = $this->get('/sitemap.xml')->assertOk();
        $this->assertStringStartsWith('application/xml', $response->headers->get('Content-Type'));

        $xml = simplexml_load_string($response->getContent());
        $this->assertCount(count(config('seo.pages')), $xml->url);

        foreach ($xml->url as $url) {
            $this->get(parse_url((string) $url->loc, PHP_URL_PATH) ?: '/')->assertOk();
            foreach ($url->children('image', true) as $image) {
                $this->assertFileExists(public_path(parse_url((string) $image->loc, PHP_URL_PATH)));
            }
        }
    }

    public function test_alternate_urls_redirect_permanently(): void
    {
        $this->get('/portfolio')->assertStatus(301)->assertRedirect('/projects');
        $this->get('/skills')->assertStatus(301)->assertRedirect('/resume#skills');
        $this->get('/experience')->assertStatus(301)->assertRedirect('/resume#experience');
    }
}
