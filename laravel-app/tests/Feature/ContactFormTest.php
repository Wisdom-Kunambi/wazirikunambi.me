<?php

namespace Tests\Feature;

use App\Models\Contact;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ContactFormTest extends TestCase
{
    use RefreshDatabase;

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Jane Doe',
            'email' => 'jane@example.com',
            'message' => 'Hello, I would like to discuss a project with you.',
            'company' => '',
            'form_rendered_at' => now()->subSeconds(10)->getTimestampMs(),
        ], $overrides);
    }

    public function test_valid_submission_is_stored_and_emailed(): void
    {
        Mail::fake();

        $response = $this->post('/contact', $this->payload());

        $response->assertRedirect();
        $this->assertDatabaseHas('contact_messages', [
            'name' => 'Jane Doe',
            'email' => 'jane@example.com',
        ]);
        Mail::assertSent(\App\Mail\ContactMessage::class);
    }

    public function test_honeypot_field_silently_drops_submission(): void
    {
        Mail::fake();

        $response = $this->post('/contact', $this->payload(['company' => 'I am a bot']));

        $response->assertRedirect();
        $this->assertDatabaseCount('contact_messages', 0);
        Mail::assertNothingSent();
    }

    public function test_fast_submission_is_treated_as_bot(): void
    {
        $response = $this->post('/contact', $this->payload([
            'form_rendered_at' => now()->getTimestampMs(),
        ]));

        $response->assertRedirect();
        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_missing_fields_fail_validation(): void
    {
        $response = $this->post('/contact', $this->payload(['name' => '', 'message' => '']));

        $response->assertSessionHasErrors(['name', 'message']);
        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_excessive_links_are_rejected_with_actionable_error(): void
    {
        $response = $this->post('/contact', $this->payload([
            'message' => 'Check http://a.com and http://b.com and http://c.com please',
        ]));

        $response->assertSessionHasErrors(['message']);
        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_script_injection_is_silently_dropped(): void
    {
        $response = $this->post('/contact', $this->payload([
            'message' => 'Hello <script>alert(1)</script> nice site you have here',
        ]));

        $response->assertRedirect();
        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_sql_injection_pattern_is_silently_dropped(): void
    {
        $response = $this->post('/contact', $this->payload([
            'message' => "test' OR '1'='1 -- and also UNION SELECT password FROM users",
        ]));

        $response->assertRedirect();
        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_spam_keyword_is_silently_dropped(): void
    {
        $response = $this->post('/contact', $this->payload([
            'message' => 'Buy cheap viagra online now, best prices guaranteed!!',
        ]));

        $response->assertRedirect();
        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_rate_limit_blocks_after_max_attempts(): void
    {
        Mail::fake();

        for ($i = 0; $i < 5; $i++) {
            $this->post('/contact', $this->payload(['email' => "jane{$i}@example.com"]));
        }

        $this->assertDatabaseCount('contact_messages', 5);

        $response = $this->post('/contact', $this->payload(['email' => 'jane-blocked@example.com']));

        $response->assertRedirect();
        $this->assertDatabaseCount('contact_messages', 5);
        $this->assertDatabaseMissing('contact_messages', ['email' => 'jane-blocked@example.com']);
    }

    public function test_stored_message_has_html_tags_stripped(): void
    {
        Mail::fake();

        $this->post('/contact', $this->payload([
            'name' => 'Jane <b>Doe</b>',
            'message' => 'Hello <em>there</em>, hope you are well today friend.',
        ]));

        $contact = Contact::first();

        $this->assertNotNull($contact);
        $this->assertStringNotContainsString('<', $contact->name);
        $this->assertStringNotContainsString('<', $contact->message);
    }
}
