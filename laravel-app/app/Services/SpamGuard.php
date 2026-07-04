<?php

namespace App\Services;

class SpamGuard
{
    private const MAX_LINKS = 2;

    private const DANGEROUS_MARKUP_PATTERN = '/<\s*(script|iframe|object|embed|svg|link|meta|style)\b|on\w+\s*=|javascript\s*:|data\s*:\s*text\/html/i';

    private const SQL_INJECTION_PATTERN = '/\b(union\s+select|select\s+.+\s+from|insert\s+into|drop\s+table|alter\s+table|update\s+.+\s+set|delete\s+from|xp_cmdshell|information_schema)\b|(\-\-\s)|(;\s*--)|(\/\*.*\*\/)|(\'\s*or\s*\'?1\'?\s*=\s*\'?1)/i';

    private const SPAM_KEYWORDS = [
        'viagra', 'cialis', 'casino', 'porn', 'xxx',
        'crypto airdrop', 'forex signals', 'loan approved', 'work from home',
        'make money fast', 'buy followers', 'seo services', 'backlink package',
        'bitcoin investment', 'guaranteed profit', 'weight loss pill',
    ];

    /**
     * Scan submitted contact-form fields for spam or attack signatures.
     *
     * @return string|null a short machine-readable reason, or null if the content looks clean
     */
    public static function detect(array $data): ?string
    {
        $name = (string) ($data['name'] ?? '');
        $email = (string) ($data['email'] ?? '');
        $message = (string) ($data['message'] ?? '');
        $haystack = $name."\n".$email."\n".$message;

        if (self::countLinks($message) > self::MAX_LINKS) {
            return 'excessive_links';
        }

        if (preg_match(self::DANGEROUS_MARKUP_PATTERN, $haystack)) {
            return 'html_injection';
        }

        if (preg_match(self::SQL_INJECTION_PATTERN, $haystack)) {
            return 'sql_injection';
        }

        foreach (self::SPAM_KEYWORDS as $keyword) {
            if (stripos($haystack, $keyword) !== false) {
                return 'spam_keyword';
            }
        }

        return null;
    }

    private static function countLinks(string $message): int
    {
        return preg_match_all('/\bhttps?:\/\/|\bwww\./i', $message);
    }
}
