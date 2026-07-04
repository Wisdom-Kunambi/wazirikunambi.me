<?php

namespace App\Http\Controllers;

use App\Mail\ContactMessage;
use App\Models\Contact;
use App\Services\RecaptchaVerifier;
use App\Services\SpamGuard;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Validator;

class ContactController extends Controller
{
    private const RATE_LIMIT_KEY_PREFIX = 'contact-form:';

    private const RATE_LIMIT_MAX_ATTEMPTS = 5;

    private const RATE_LIMIT_DECAY_MINUTES = 10;

    /**
     * Minimum time (seconds) between the form rendering and a submission being
     * accepted as human. Scripts that fill and submit instantly are almost
     * always bots.
     */
    private const MIN_FILL_SECONDS = 3;

    /**
     * Note: this deliberately takes a plain Request (not a FormRequest). A
     * FormRequest validates during dependency resolution, before any of this
     * method's body runs — which would let malformed bot submissions throw a
     * validation error *before* the honeypot/timing/rate-limit checks below
     * ever execute. Validating manually keeps those cheap bot filters first.
     */
    public function store(Request $request, RecaptchaVerifier $recaptcha): RedirectResponse
    {
        $ip = $request->ip();
        $rateLimitKey = self::RATE_LIMIT_KEY_PREFIX.$ip;

        // Honeypot: a hidden field real visitors never see or fill in.
        if ($request->filled('company')) {
            Log::warning('Contact form blocked: honeypot triggered', ['ip' => $ip]);

            return back()->with('status', 'sent');
        }

        // Bot-speed check: forms filled and submitted faster than a human can type.
        $renderedAt = $request->integer('form_rendered_at');
        if ($renderedAt > 0 && (now()->getTimestampMs() - $renderedAt) < self::MIN_FILL_SECONDS * 1000) {
            Log::warning('Contact form blocked: submitted too quickly to be human', ['ip' => $ip]);

            return back()->with('status', 'sent');
        }

        if (RateLimiter::tooManyAttempts($rateLimitKey, self::RATE_LIMIT_MAX_ATTEMPTS)) {
            Log::warning('Contact form blocked: rate limit exceeded', ['ip' => $ip]);

            return back()->with('status', 'rate_limited');
        }

        RateLimiter::hit($rateLimitKey, self::RATE_LIMIT_DECAY_MINUTES * 60);

        $data = Validator::make($request->all(), [
            'name' => ['required', 'string', 'min:2', 'max:255'],
            'email' => ['required', 'string', 'email:rfc', 'max:255'],
            'message' => ['required', 'string', 'min:20', 'max:5000'],
        ])->validate();

        $data['name'] = trim($data['name']);
        $data['email'] = trim(strtolower($data['email']));
        $data['message'] = trim($data['message']);

        if ($reason = SpamGuard::detect($data)) {
            Log::warning('Contact form blocked: spam signature detected', [
                'ip' => $ip,
                'reason' => $reason,
            ]);

            // Excessive links is the one signature a genuine visitor could trip,
            // so give them an actionable error instead of a silent drop.
            if ($reason === 'excessive_links') {
                return back()->withErrors(['message' => 'Please limit your message to at most 2 links.']);
            }

            return back()->with('status', 'sent');
        }

        if (! $recaptcha->verify($request->string('recaptcha_token')->toString() ?: null, 'contact')) {
            Log::warning('Contact form blocked: reCAPTCHA verification failed', ['ip' => $ip]);

            return back()->with('status', 'recaptcha_failed');
        }

        $sanitized = [
            'name' => strip_tags($data['name']),
            'email' => filter_var($data['email'], FILTER_SANITIZE_EMAIL),
            'message' => strip_tags($data['message']),
        ];

        Contact::create([
            'name' => $sanitized['name'],
            'email' => $sanitized['email'],
            'message' => $sanitized['message'],
            'ip_address' => $ip,
        ]);

        try {
            Mail::to(env('ADMIN_EMAIL', 'kunambiwaziri1@gmail.com'))->send(new ContactMessage(
                name: $sanitized['name'],
                email: $sanitized['email'],
                body: $sanitized['message'],
                ipAddress: $ip,
                userAgent: $request->userAgent(),
            ));
        } catch (\Throwable $e) {
            Log::error('Contact email failed', [
                'error' => $e->getMessage(),
                'mailer' => config('mail.default'),
                'host' => config('mail.mailers.smtp.host'),
                'port' => config('mail.mailers.smtp.port'),
                'encryption' => config('mail.mailers.smtp.encryption'),
                'from' => config('mail.from.address'),
            ]);

            return back()->with('status', 'mail_failed');
        }

        return back()->with('status', 'sent');
    }
}
