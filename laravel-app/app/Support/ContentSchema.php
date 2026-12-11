<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Describes every editable section. The admin screens are drawn from this and
 * saved input is validated against it, so a new field only needs adding here,
 * in resources/content/defaults.json, and in the page that shows it.
 */
class ContentSchema
{
    private const MAX_ITEMS = 100;

    public static function sections(): array
    {
        $br = 'Press Enter to start a new line.';
        $photo = 'Leave empty to keep the current photo.';

        return [
            'profile' => self::section('Profile & contacts', 'Pages', '/contact', 'Your name, contact details and social links, used across the whole site.', [
                'name' => self::text('Full name', required: true),
                'role' => self::text('Job title', required: true),
                'company' => self::text('Company role'),
                'location' => self::text('Location'),
                'email' => ['type' => 'email', 'label' => 'Email', 'required' => true],
                'phone' => self::text('Phone number'),
                'whatsapp' => self::text('WhatsApp number', 'With country code, for example +255714085736.'),
                'languages' => self::tags('Languages'),
                'linkedin' => self::url('LinkedIn'),
                'github' => self::url('GitHub'),
                'instagram' => self::url('Instagram'),
                'twitter' => self::url('X / Twitter'),
                'website' => self::url('Website'),
            ]),
            'hero' => self::section('Hero', 'Home page', '/', 'The first thing visitors see.', [
                'portrait' => self::image('Portrait', $photo),
                'title' => self::area('Main title', $br, required: true),
                'name' => self::area('Name', $br, required: true),
                'badge' => self::text('Availability badge', 'Leave empty to hide it.'),
                'tagline' => self::area('Tagline', $br),
                'availability' => self::area('Availability note', $br),
                'intro' => self::area('Small intro', $br),
                'based' => self::area('Location note', $br),
                'chips' => self::tags('Technology buttons'),
                'label' => self::text('Year label'),
                'credit' => self::text('Credit line'),
            ]),
            'home' => self::section('Home sections', 'Home page', '/', 'Show or hide parts of the home page and edit their text.', [
                'show' => self::group('Show on the home page', [
                    'services' => self::bool('Services'),
                    'about' => self::bool('About'),
                    'numbers' => self::bool('By the numbers'),
                    'projects' => self::bool('Featured projects'),
                    'kiootech' => self::bool('KiooTech'),
                    'skills' => self::bool('Moving skills text'),
                    'achievements' => self::bool('Achievements'),
                    'testimonials' => self::bool('Testimonials'),
                ]),
                'about' => self::group('About', [
                    'photo' => self::image('Photo', $photo),
                    'heading' => self::area('Heading', $br),
                    'lead' => self::area('First paragraph'),
                    'statementTitle' => self::text('Highlighted statement'),
                    'statementText' => self::area('Highlighted text'),
                    'paragraphs' => self::paragraphs('More paragraphs'),
                    'button' => self::text('Button text'),
                ]),
                'projects' => self::group('Featured projects', [
                    'heading' => self::area('Heading', $br),
                    'text' => self::area('Text'),
                ]),
                'contact' => self::group('Contact', [
                    'heading' => self::area('Heading', $br),
                    'text' => self::area('Text'),
                ]),
            ]),
            'services' => self::section('Services', 'Home page', '/#services', 'The large scrolling words below the hero.', [
                'topLeft' => self::text('First row, left'),
                'topRight' => self::text('First row, right'),
                'services' => self::tags('Services list'),
                'bottomLeft' => self::text('Second row, left'),
                'bottomRight' => self::text('Second row, right'),
                'focus' => self::tags('Focus list'),
            ]),
            'skills' => self::section('Skills', 'Home page', '/#about', 'Shown on the home page and your resume.', [
                'groups' => self::list('Skill groups', 'title', [
                    'title' => self::text('Group name', required: true),
                    'items' => self::list('Skills', 'name', [
                        'name' => self::text('Skill', required: true),
                        'icon' => ['type' => 'icon', 'label' => 'Icon'],
                    ]),
                ]),
                'marquee' => self::tags('Moving skills text'),
            ]),
            'numbers' => self::section('Numbers', 'Home page', '/#numbers', 'Only publish figures you can prove.', [
                'heading' => self::text('Heading'),
                'items' => self::list('Numbers', 'label', [
                    'value' => ['type' => 'number', 'label' => 'Number'],
                    'suffix' => self::text('After the number', 'For example +'),
                    'label' => self::text('Label', required: true),
                ]),
            ]),
            'achievements' => self::section('Achievements', 'Home page', '/#achievements', 'Certifications and awards, shown on the home page and your resume.', [
                'heading' => self::area('Heading', $br),
                'items' => self::list('Achievements', 'title', [
                    'provider' => self::text('Provider'),
                    'title' => self::text('Title', required: true),
                ]),
            ]),
            'testimonials' => self::section('Testimonials', 'Home page', '/#testimonials', 'Only publish words your clients really said.', [
                'heading' => self::area('Heading', $br),
                'items' => self::list('Testimonials', 'name', [
                    'name' => self::text('Name', required: true),
                    'company' => self::text('Company'),
                    'quote' => self::area('Quote', required: true),
                    'rating' => self::select('Stars', [0 => 'No stars', 1 => '1', 2 => '2', 3 => '3', 4 => '4', 5 => '5']),
                    'icon' => self::select('Icon', ['person' => 'Person', 'building' => 'Building', 'book' => 'Book', 'shop' => 'Shop']),
                ]),
            ]),
            'projects' => self::section('Projects', 'Pages', '/projects', 'Add, edit and reorder your work.', [
                'heading' => self::area('Page heading', $br),
                'intro' => self::area('Intro'),
                'items' => self::list('Projects', 'title', [
                    'title' => self::text('Title', required: true),
                    'description' => self::area('Description'),
                    'image' => self::image('Image', required: true),
                    'url' => self::url('Website address'),
                    'year' => self::text('Year'),
                    'tags' => self::tags('Technologies'),
                    'status' => self::select('Status', ['live' => 'Live', 'soon' => 'Live, with "Coming soon" badge', 'locked' => 'Coming soon, link locked']),
                    'onHome' => self::bool('Show in Featured Work on the home page'),
                    'featured' => self::bool('Show the "Featured" badge'),
                    'sourceUrl' => self::url('Source code address'),
                    'slug' => self::text('Link name', 'Leave empty to create it from the title.'),
                ]),
                'footnote' => self::text('Closing line'),
            ]),
            'about' => self::section('About', 'Pages', '/about', 'Your biography, problem-solver story and photos.', [
                'photo' => self::image('Main photo', $photo),
                'heading' => self::area('Heading', $br, required: true),
                'biography' => self::paragraphs('Biography'),
                'problem' => self::group('Problem solver', [
                    'headline' => self::area('Headline', $br),
                    'intro' => self::area('Intro'),
                    'steps' => self::list('Steps', 'title', ['title' => self::text('Title', required: true), 'text' => self::area('Text')]),
                    'areasTitle' => self::text('Areas heading'),
                    'areas' => self::list('Areas', 'title', [
                        'title' => self::text('Title', required: true),
                        'challenge' => self::area('The challenge'),
                        'solution' => self::area('The solution'),
                    ]),
                    'ctaTitle' => self::text('Call to action'),
                    'ctaText' => self::text('Call to action note'),
                ]),
                'expertise' => self::list('Expertise', 'title', ['title' => self::text('Title', required: true), 'text' => self::area('Text')]),
                'gallery' => self::group('Photo gallery', [
                    'heading' => self::text('Heading'),
                    'caption' => self::area('Caption'),
                    'photos' => self::list('Photos', 'alt', [
                        'image' => self::image('Photo', required: true),
                        'alt' => self::text('Description', 'Describe the photo for Google and screen readers.', required: true),
                    ]),
                ]),
            ]),
            'kiootech' => self::section('KiooTech', 'Pages', '/about#kiootech', 'Shown on the home and About pages.', [
                'url' => self::url('Website address', required: true),
                'tagline' => self::text('Tagline'),
                'description' => self::area('Description'),
                'services' => self::tags('Services'),
                'belief' => self::area('Belief statement'),
                'ideas' => self::list('Ideas', 'title', [
                    'label' => self::text('Small label'),
                    'title' => self::text('Title', required: true),
                    'text' => self::area('Text'),
                ]),
            ]),
            'resume' => self::section('Resume', 'Pages', '/resume', 'Your experience and education.', [
                'intro' => self::area('Intro'),
                'resumeFile' => ['type' => 'file', 'label' => 'Resume PDF', 'help' => 'Adds a Download button. Leave empty to hide it.'],
                'experience' => self::list('Experience', 'title', [
                    'title' => self::text('Job title', required: true),
                    'company' => self::text('Company', required: true),
                    'period' => self::text('Dates'),
                    'description' => self::area('Description'),
                ]),
                'showEducation' => self::bool('Show education on the page'),
                'education' => self::list('Education', 'school', [
                    'school' => self::text('School', required: true),
                    'program' => self::text('Program'),
                    'period' => self::text('Dates'),
                ]),
            ]),
            'contact' => self::section('Contact', 'Pages', '/contact', 'Text on the Contact page. Edit email and phone in Profile & contacts.', [
                'heading' => self::area('Heading', $br, required: true),
                'text' => self::area('Text'),
            ]),
            'seo' => self::section('Google & sharing', 'Search', '', 'How your pages appear on Google and when shared.', [
                'pages' => self::group('Page titles and descriptions', collect(['home' => 'Home', 'about' => 'About', 'projects' => 'Projects', 'resume' => 'Resume', 'contact' => 'Contact'])
                    ->map(fn ($label) => self::group($label, [
                        'title' => [...self::text('Title', required: true), 'ideal' => 60],
                        'description' => [...self::area('Description', required: true), 'ideal' => 160],
                    ]))->all()),
                'shareImage' => self::image('Sharing image', 'Shown on WhatsApp, LinkedIn and others. Best at 1200 × 630. Leave empty to keep the current one.'),
                'person' => self::group('What Google knows about you', [
                    'description' => self::area('Short description'),
                    'jobTitles' => self::tags('Job titles'),
                    'knowsAbout' => self::tags('Topics you know'),
                ]),
            ]),
        ];
    }

    /**
     * Validate submitted values against a section's fields.
     *
     * @return array{0: array, 1: array<string, string>} Clean values, and errors keyed by dotted path.
     */
    public static function clean(string $section, array $input): array
    {
        $errors = [];
        $value = self::cleanGroup(self::sections()[$section]['fields'], $input, '', $errors);

        if ($section === 'projects') {
            $value['items'] = self::uniqueSlugs($value['items']);
        }

        return [$value, $errors];
    }

    /** Guarantee every field exists, so pages never meet a missing key after an upgrade. */
    public static function fill(array $content): array
    {
        $out = [];
        foreach (self::sections() as $key => $section) {
            $ignored = [];
            $out[$key] = self::cleanGroup($section['fields'], is_array($content[$key] ?? null) ? $content[$key] : [], '', $ignored);
        }
        $out['projects']['items'] = self::uniqueSlugs($out['projects']['items']);

        return $out;
    }

    private static function cleanGroup(array $fields, array $input, string $path, array &$errors): array
    {
        $out = [];
        foreach ($fields as $key => $field) {
            $out[$key] = self::cleanField($field, $input[$key] ?? null, ltrim("$path.$key", '.'), $errors);
        }

        return $out;
    }

    private static function cleanField(array $field, mixed $value, string $path, array &$errors): mixed
    {
        $label = $field['label'];

        switch ($field['type']) {
            case 'group':
                return self::cleanGroup($field['fields'], is_array($value) ? $value : [], $path, $errors);

            case 'list':
                $items = [];
                foreach (array_slice(array_values(is_array($value) ? $value : []), 0, self::MAX_ITEMS) as $i => $item) {
                    $items[] = self::cleanGroup($field['fields'], is_array($item) ? $item : [], "$path.$i", $errors);
                }

                return $items;

            case 'tags':
            case 'paragraphs':
                $strings = array_filter(is_array($value) ? $value : [], 'is_string');
                $max = $field['type'] === 'tags' ? 100 : 5000;

                return array_slice(array_values(array_filter(array_map(
                    fn ($s) => mb_substr(trim($s), 0, $max), $strings), fn ($s) => $s !== '')), 0, self::MAX_ITEMS);

            case 'bool':
                return filter_var($value, FILTER_VALIDATE_BOOL);

            case 'number':
                if ($value !== null && (! is_numeric($value) || $value < 0 || $value > 1000000)) {
                    $errors[$path] = "$label must be a number from 0 to 1,000,000.";
                }

                return is_numeric($value) ? (int) $value : 0;

            case 'select':
                $options = array_keys($field['options']);
                foreach ($options as $option) {
                    if (is_scalar($value) && (string) $option === (string) $value) {
                        return $option;
                    }
                }

                return $options[0];
        }

        $text = is_scalar($value) ? trim(str_replace("\r\n", "\n", (string) $value)) : '';

        if ($text === '') {
            if ($field['required'] ?? false) {
                $errors[$path] = "$label is required.";
            }

            return '';
        }

        $max = $field['type'] === 'textarea' ? 5000 : 500;
        if (mb_strlen($text) > $max) {
            $errors[$path] = "$label is too long (maximum $max characters).";
        }

        $ok = match ($field['type']) {
            'email' => (bool) filter_var($text, FILTER_VALIDATE_EMAIL),
            'url' => (bool) preg_match('#^https?://[^\s<>"\']+$#i', $text),
            'image' => (bool) preg_match('#^(/(assets|media)/[\w./-]+|https://[^\s<>"\']+)$#i', $text) && ! str_contains($text, '..'),
            'file' => (bool) preg_match('#^(/media/[\w.-]+\.pdf|https://[^\s<>"\']+)$#i', $text),
            'icon' => (bool) preg_match('/^[A-Za-z0-9]{2,40}$/', $text),
            default => true,
        };
        if (! $ok) {
            $errors[$path] = match ($field['type']) {
                'email' => "$label must be a valid email address.",
                'url' => "$label must be a full address starting with https://",
                default => "$label is not valid. Choose one from the list.",
            };

            return '';
        }

        return $field['type'] === 'textarea' ? $text : preg_replace('/\s+/', ' ', $text);
    }

    private static function uniqueSlugs(array $items): array
    {
        $used = [];
        foreach ($items as &$item) {
            $base = Str::slug($item['slug'] ?: $item['title']) ?: 'project';
            for ($slug = $base, $n = 2; isset($used[$slug]); $n++) {
                $slug = "$base-$n";
            }
            $used[$slug] = true;
            $item['slug'] = $slug;
        }

        return $items;
    }

    private static function section(string $label, string $area, string $preview, string $help, array $fields): array
    {
        return compact('label', 'area', 'preview', 'help', 'fields');
    }

    private static function text(string $label, string $help = '', bool $required = false): array
    {
        return ['type' => 'text', ...compact('label', 'help', 'required')];
    }

    private static function area(string $label, string $help = '', bool $required = false): array
    {
        return ['type' => 'textarea', ...compact('label', 'help', 'required')];
    }

    private static function url(string $label, string $help = '', bool $required = false): array
    {
        return ['type' => 'url', ...compact('label', 'help', 'required')];
    }

    private static function image(string $label, string $help = '', bool $required = false): array
    {
        return ['type' => 'image', ...compact('label', 'help', 'required')];
    }

    private static function bool(string $label): array
    {
        return ['type' => 'bool', 'label' => $label];
    }

    private static function tags(string $label): array
    {
        return ['type' => 'tags', 'label' => $label, 'help' => 'One per line.'];
    }

    private static function paragraphs(string $label): array
    {
        return ['type' => 'paragraphs', 'label' => $label, 'help' => 'Leave an empty line between paragraphs.'];
    }

    private static function select(string $label, array $options): array
    {
        return ['type' => 'select', ...compact('label', 'options')];
    }

    private static function group(string $label, array $fields): array
    {
        return ['type' => 'group', ...compact('label', 'fields')];
    }

    private static function list(string $label, string $titleField, array $fields): array
    {
        return ['type' => 'list', ...compact('label', 'titleField', 'fields')];
    }
}
