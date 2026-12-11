<?php

namespace App\Support;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use RuntimeException;

/**
 * Site content edited in /admin. Defaults ship in resources/content/defaults.json;
 * saved sections live in storage as JSON, so no database migration is needed.
 */
class Content
{
    private static ?array $cache = null;

    public static function all(): array
    {
        return self::$cache ??= ContentSchema::fill(self::merge(self::defaults(), self::saved()));
    }

    public static function section(string $section): array
    {
        return self::all()[$section];
    }

    public static function defaults(): array
    {
        return json_decode(File::get(resource_path('content/defaults.json')), true, flags: JSON_THROW_ON_ERROR);
    }

    /** True until something has been published from /admin. */
    public static function isDefault(): bool
    {
        return self::saved() === [];
    }

    public static function updatedAt(string $section): ?string
    {
        return self::file()['updated'][$section] ?? null;
    }

    /** Replace one section, keeping the previous state in history. */
    public static function save(string $section, array $value): void
    {
        File::ensureDirectoryExists(self::path());
        $lock = fopen(self::path('lock'), 'c');
        if ($lock === false || ! flock($lock, LOCK_EX)) {
            throw new RuntimeException('Content storage is not writable.');
        }

        try {
            $file = self::file();
            self::archive($file, $section);
            $file['sections'][$section] = $value;
            $file['updated'][$section] = now()->toIso8601String();
            self::write($file);
        } finally {
            fclose($lock);
        }
    }

    /** @return list<array{id: string, section: string, date: string}> Newest first. */
    public static function history(): array
    {
        $files = File::isDirectory(self::path('history')) ? File::files(self::path('history')) : [];

        return collect($files)
            ->map(fn ($f) => $f->getFilenameWithoutExtension())
            ->filter(fn ($id) => preg_match('/^\d+-[a-z]+$/', $id))
            ->sortDesc()
            ->map(function ($id) {
                [$ms, $section] = explode('-', $id);

                return ['id' => $id, 'section' => $section, 'date' => date(DATE_ATOM, intdiv((int) $ms, 1000))];
            })
            ->values()
            ->all();
    }

    /** Put back the section as it was before the change that created this version. */
    public static function restore(string $id): string
    {
        [, $section] = explode('-', $id);
        $path = self::path("history/$id.json");
        abort_unless(is_file($path) && isset(ContentSchema::sections()[$section]), 404);

        $old = json_decode(File::get($path), true)['sections'][$section] ?? self::defaults()[$section];
        self::save($section, $old);

        return $section;
    }

    /** Changes whenever the content or the built front end changes. */
    public static function version(): string
    {
        $manifest = public_path('build/manifest.json');

        return sha1(json_encode(self::all()).(is_file($manifest) ? md5_file($manifest) : ''));
    }

    /** Feed edited text into the config the SEO layer already reads. */
    public static function applySeo(): void
    {
        $c = self::all();
        $p = $c['profile'];
        $seo = config('seo');

        // Pages whose visible content comes from each section, for sitemap dates.
        $shownOn = [
            'profile' => ['home', 'about', 'projects', 'resume', 'contact'],
            'hero' => ['home'], 'home' => ['home'], 'services' => ['home'], 'numbers' => ['home'],
            'testimonials' => ['home'], 'skills' => ['home', 'resume'], 'achievements' => ['home', 'resume'],
            'projects' => ['home', 'projects', 'about'], 'about' => ['about'], 'kiootech' => ['home', 'about'],
            'resume' => ['resume', 'about'], 'contact' => ['contact'],
        ];
        foreach ($shownOn as $section => $pages) {
            if ($date = self::updatedAt($section)) {
                foreach ($pages as $page) {
                    $seo['pages'][$page]['lastmod'] = max($seo['pages'][$page]['lastmod'], substr($date, 0, 10));
                }
            }
        }

        foreach ($c['seo']['pages'] as $name => $page) {
            $seo['pages'][$name] = array_merge($seo['pages'][$name], array_filter($page));
        }

        if ($image = $c['seo']['shareImage']) {
            $seo['share_image'] = ['path' => $image, 'width' => null, 'height' => null, 'alt' => $p['name'].', '.$p['role']];
        }

        $names = explode(' ', $p['name'], 2);
        $seo['person'] = array_merge($seo['person'], [
            'name' => $p['name'],
            'given_name' => $names[0],
            'family_name' => $names[1] ?? '',
            'description' => $c['seo']['person']['description'],
            'job_titles' => $c['seo']['person']['jobTitles'],
            'knows_about' => $c['seo']['person']['knowsAbout'],
            'email' => $p['email'],
            'telephone' => preg_replace('/[^+\d]/', '', $p['phone']),
            'locality' => trim(explode(',', $p['location'])[0]),
            'languages' => $p['languages'],
            'same_as' => array_values(array_filter([$p['linkedin'], $p['github'], $p['instagram'], $p['twitter']])),
        ]);
        $seo['organization']['url'] = $c['kiootech']['url'];
        $seo['organization']['slogan'] = $c['kiootech']['tagline'];

        config(['seo' => $seo]);
    }

    public static function path(string $file = ''): string
    {
        return rtrim(config('cms.path').'/'.$file, '/');
    }

    public static function flush(): void
    {
        self::$cache = null;
    }

    private static function saved(): array
    {
        return self::file()['sections'] ?? [];
    }

    private static function file(): array
    {
        $path = self::path('content.json');
        if (! is_file($path)) {
            return [];
        }

        $data = json_decode((string) file_get_contents($path), true);
        if (! is_array($data)) {
            // Never take the public site down over a damaged file.
            Log::error('CMS content file is unreadable; showing default content.', ['path' => $path]);

            return [];
        }

        return $data;
    }

    private static function write(array $file): void
    {
        $tmp = self::path('content.json.tmp');
        $json = json_encode($file, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);

        if (file_put_contents($tmp, $json) !== strlen($json) || ! rename($tmp, self::path('content.json'))) {
            throw new RuntimeException('Content storage is not writable.');
        }
        self::flush();
    }

    private static function archive(array $file, string $section): void
    {
        File::ensureDirectoryExists(self::path('history'));
        $value = $file['sections'][$section] ?? null;
        $id = now()->getTimestampMs().'-'.$section;
        file_put_contents(self::path("history/$id.json"), json_encode(['sections' => $value === null ? [] : [$section => $value]]));

        foreach (array_slice(self::history(), config('cms.max_versions')) as $old) {
            File::delete(self::path("history/{$old['id']}.json"));
        }
    }

    /** Saved values win; groups merge by key and lists are replaced whole. */
    private static function merge(array $base, array $over): array
    {
        foreach ($over as $key => $value) {
            $isGroup = is_array($value) && is_array($base[$key] ?? null) && ! array_is_list($base[$key]);
            $base[$key] = $isGroup ? self::merge($base[$key], $value) : $value;
        }

        return $base;
    }
}
