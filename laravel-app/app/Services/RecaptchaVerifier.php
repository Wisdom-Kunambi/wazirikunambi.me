<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class RecaptchaVerifier
{
    private const VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';

    /**
     * Verify a reCAPTCHA v3 token for the given action.
     *
     * Returns true when verification is skipped (no secret configured, so local/dev
     * environments keep working) or when Google's API is unreachable, since a
     * portfolio contact form failing outright during a Google outage is worse than
     * accepting a handful of unverified submissions. A genuine failed check
     * (bad token, low score, action mismatch) always returns false.
     */
    public function verify(?string $token, string $action): bool
    {
        $secret = config('services.recaptcha.secret_key');

        if (! $secret) {
            return true;
        }

        if (! $token) {
            return false;
        }

        try {
            $response = Http::asForm()
                ->timeout(5)
                ->post(self::VERIFY_URL, [
                    'secret' => $secret,
                    'response' => $token,
                ]);
        } catch (\Throwable $e) {
            Log::warning('reCAPTCHA verification request failed', ['error' => $e->getMessage()]);

            return true;
        }

        if (! $response->successful()) {
            Log::warning('reCAPTCHA verification returned an error response', ['status' => $response->status()]);

            return true;
        }

        $result = $response->json();

        if (! ($result['success'] ?? false)) {
            return false;
        }

        if (($result['action'] ?? null) !== $action) {
            return false;
        }

        $minScore = (float) config('services.recaptcha.min_score', 0.5);

        return (float) ($result['score'] ?? 0) >= $minScore;
    }
}
