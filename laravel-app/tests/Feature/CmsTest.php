<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Content;
use App\Support\ContentSchema;
use App\Support\Seo;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\RateLimiter;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class CmsTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'a-long-test-password';

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        config(['inertia.testing.ensure_pages_exist' => false, 'cms.admin_email' => 'admin@example.com']);
        File::deleteDirectory(config('cms.path'));
        Content::flush();
    }

    protected function tearDown(): void
    {
        File::deleteDirectory(config('cms.path'));
        Content::flush();
        RateLimiter::clear('admin-login:127.0.0.1');
        parent::tearDown();
    }

    private function admin(): static
    {
        return $this->actingAs(User::factory()->create(['email' => 'admin@example.com', 'password' => self::PASSWORD]));
    }

    private function publish(string $section, array $change)
    {
        return $this->postJson("/admin/edit/$section", ['value' => json_encode(array_replace_recursive(Content::section($section), $change))]);
    }

    public static function adminUrls(): array
    {
        return array_map(fn ($u) => [$u], ['', '/edit/hero', '/history', '/backup', '/snapshot', '/media', '/media/files', '/messages', '/account']);
    }

    #[DataProvider('adminUrls')]
    public function test_every_admin_page_needs_the_admin(string $path): void
    {
        $this->get("/admin$path")->assertRedirect('/admin/login');

        $this->actingAs(User::factory()->create(['email' => 'someone@example.com']));
        $this->get("/admin$path")->assertRedirect('/admin/login');

        $this->admin()->get("/admin$path")->assertOk()->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    }

    public function test_visitors_cannot_change_anything(): void
    {
        $this->publish('hero', ['badge' => 'Hacked'])->assertUnauthorized();
        $this->postJson('/admin/media', ['file' => UploadedFile::fake()->image('a.jpg')])->assertUnauthorized();
        $this->postJson('/admin/snapshot', [])->assertUnauthorized();
        $this->assertTrue(Content::isDefault());
    }

    public function test_the_published_default_password_never_works(): void
    {
        User::factory()->create(['email' => 'admin@example.com', 'password' => 'Waziri@2026!']);
        config(['cms.setup_password' => 'Waziri@2026!']);

        $this->post('/admin/login', ['email' => 'admin@example.com', 'password' => 'Waziri@2026!'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_setup_password_creates_the_admin_and_can_be_replaced(): void
    {
        config(['cms.setup_password' => self::PASSWORD]);
        $this->post('/admin/login', ['email' => 'admin@example.com', 'password' => self::PASSWORD])->assertRedirect('/admin');
        $this->assertAuthenticated();

        $this->post('/admin/account/password', [
            'current_password' => self::PASSWORD, 'password' => 'another-long-one', 'password_confirmation' => 'another-long-one',
        ])->assertSessionHasNoErrors();

        config(['cms.setup_password' => null]);
        $this->post('/admin/logout');
        $this->post('/admin/login', ['email' => 'admin@example.com', 'password' => self::PASSWORD])->assertSessionHasErrors();
        $this->post('/admin/login', ['email' => 'admin@example.com', 'password' => 'another-long-one'])->assertRedirect('/admin');
    }

    public function test_short_setup_password_is_ignored(): void
    {
        config(['cms.setup_password' => 'short']);
        $this->post('/admin/login', ['email' => 'admin@example.com', 'password' => 'short'])->assertSessionHasErrors('email');
    }

    public function test_login_is_rate_limited_even_when_emails_change(): void
    {
        foreach (range(1, 5) as $i) {
            $this->post('/admin/login', ['email' => "x$i@example.com", 'password' => 'wrong']);
        }
        User::factory()->create(['email' => 'admin@example.com', 'password' => self::PASSWORD]);
        $this->post('/admin/login', ['email' => 'admin@example.com', 'password' => self::PASSWORD])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_publishing_changes_the_public_site(): void
    {
        $this->admin()->publish('hero', ['badge' => 'Booked until May'])->assertOk();

        $this->get('/')->assertOk()->assertSee('Booked until May');
        $this->assertSame('Booked until May', Content::section('hero')['badge']);
    }

    public function test_publishing_profile_and_seo_updates_what_google_reads(): void
    {
        $this->admin()->publish('seo', ['pages' => ['about' => ['title' => 'My new title']]])->assertOk();
        $this->publish('profile', ['phone' => '+255 700 000 001', 'linkedin' => 'https://www.linkedin.com/in/new'])->assertOk();

        Content::applySeo();
        $html = $this->get('/about')->getContent();
        $this->assertStringContainsString('<title inertia>My new title</title>', $html);
        $this->assertStringContainsString('"telephone":"+255700000001"', $html);
        $this->assertStringContainsString('https://www.linkedin.com/in/new', $html);
        $this->get('/sitemap.xml')->assertSee(now()->toDateString());
    }

    public function test_bad_input_is_refused_and_nothing_is_saved(): void
    {
        $this->admin();
        $this->publish('profile', ['email' => 'nope', 'github' => 'javascript:alert(1)', 'name' => ''])
            ->assertUnprocessable()->assertJsonStructure(['errors' => ['email', 'github', 'name']]);
        $this->publish('projects', ['items' => [['image' => '/media/../../.env']]])
            ->assertUnprocessable()->assertJsonPath('errors', fn ($e) => isset($e['items.0.image']));
        $this->assertTrue(Content::isDefault());

        $this->postJson('/admin/edit/hero', ['value' => 'not json'])->assertUnprocessable();
        $this->postJson('/admin/edit/nothing', ['value' => '{}'])->assertNotFound();
    }

    public function test_unknown_fields_are_dropped_and_markup_is_escaped(): void
    {
        $this->admin()->publish('hero', ['badge' => '</script><script>alert(1)</script>', 'evil' => 'x'])->assertOk();

        $this->assertArrayNotHasKey('evil', Content::section('hero'));
        $this->assertStringNotContainsString('<script>alert(1)', $this->get('/')->getContent());
    }

    public function test_items_can_be_removed_and_lists_emptied(): void
    {
        $projects = Content::section('projects');
        $projects['items'] = [[...$projects['items'][0], 'slug' => '', 'title' => 'Twin'], [...$projects['items'][1], 'slug' => '', 'title' => 'Twin']];
        $this->admin()->postJson('/admin/edit/projects', ['value' => json_encode($projects)])->assertOk();
        $this->assertSame(['twin', 'twin-2'], array_column(Content::section('projects')['items'], 'slug'));

        $projects['items'] = [];
        $this->postJson('/admin/edit/projects', ['value' => json_encode($projects)])->assertOk();
        $this->assertSame([], Content::section('projects')['items']);
        $this->get('/projects')->assertOk();
    }

    public function test_history_restores_the_version_before_a_change(): void
    {
        $original = Content::section('hero')['badge'];
        $this->admin()->publish('hero', ['badge' => 'One'])->assertOk();
        $this->travel(1)->seconds();
        $this->publish('hero', ['badge' => 'Two'])->assertOk();

        [$second, $first] = Content::history();
        $this->travel(1)->seconds();
        $this->post("/admin/history/{$second['id']}/restore")->assertRedirect('/admin/edit/hero');
        $this->assertSame('One', Content::section('hero')['badge']);

        $this->travel(1)->seconds();
        $this->post("/admin/history/{$first['id']}/restore");
        $this->assertSame($original, Content::section('hero')['badge']);
    }

    public function test_damaged_content_file_does_not_break_the_site(): void
    {
        File::ensureDirectoryExists(Content::path());
        File::put(Content::path('content.json'), '{"sections": {"hero"');
        Content::flush();
        $this->get('/')->assertOk()->assertSee('Open for work');

        File::put(Content::path('content.json'), '{"sections": {"hero": "text", "projects": {"items": "x"}}}');
        Content::flush();
        $this->get('/')->assertOk();
        $this->get('/projects')->assertOk();
    }

    public function test_uploads_are_checked_served_and_protected_while_in_use(): void
    {
        $this->admin();
        // Real files: Laravel's fakes report their type from the name.
        foreach (['photo.jpg' => '<?php echo 1;', 'x.png' => '<svg xmlns="http://www.w3.org/2000/svg"><script>1</script></svg>', 'a.pdf' => '<html>'] as $name => $body) {
            file_put_contents($path = tempnam(sys_get_temp_dir(), 'cms'), $body);
            $this->postJson('/admin/media', ['file' => new UploadedFile($path, $name, null, null, true)])->assertUnprocessable();
        }

        $url = $this->postJson('/admin/media', ['file' => UploadedFile::fake()->image('My Photo.php.jpg')])->assertOk()->json('url');
        $this->assertMatchesRegularExpression('#^/media/my-photophp-[a-z0-9]{6}\.jpg$#', $url);
        $this->get($url)->assertOk()->assertHeader('Content-Type', 'image/jpeg')->assertHeader('X-Content-Type-Options', 'nosniff');

        $this->publish('hero', ['portrait' => $url])->assertOk();
        $this->postJson("/admin$url/delete")->assertUnprocessable();
        $this->publish('hero', ['portrait' => ''])->assertOk();
        $this->postJson("/admin$url/delete")->assertOk();
        $this->get($url)->assertNotFound();
    }

    public function test_static_html_is_only_served_while_it_matches_the_content(): void
    {
        $this->assertNotSame('', Seo::prerendered('about'));

        $this->admin()->publish('hero', ['badge' => 'New'])->assertOk();
        $this->assertSame('', Seo::prerendered('about'));

        $pages = array_map(fn () => base64_encode('<p>Fresh</p>'), config('seo.pages'));
        $this->postJson('/admin/snapshot', ['version' => 'old', 'pages' => $pages])->assertConflict();
        $this->postJson('/admin/snapshot', ['version' => Content::version(), 'pages' => $pages])->assertOk();
        $this->get('/about')->assertSee('<p>Fresh</p>', false);

        $this->publish('hero', ['badge' => 'Newer'])->assertOk();
        $this->assertSame('', Seo::prerendered('about'));
    }

    public function test_defaults_match_the_schema(): void
    {
        $this->assertSame([], array_diff_key(Content::defaults(), ContentSchema::sections()));
        foreach (Content::defaults() as $section => $value) {
            [$clean, $errors] = ContentSchema::clean($section, $value);
            $this->assertSame([], $errors, $section);
            $this->assertEquals($value, $clean, $section);
        }
    }
}
