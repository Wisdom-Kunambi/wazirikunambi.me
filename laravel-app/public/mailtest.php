<?php
/**
 * TEMPORARY diagnostic — upload to public_html/, run once, then DELETE.
 * Visit: https://www.wazirikunambi.me/mailtest.php?token=waziri2026
 */
if (($_GET['token'] ?? '') !== 'waziri2026') { http_response_code(404); exit; }

// ── Bootstrap Laravel ────────────────────────────────────────────────────────
define('LARAVEL_START', microtime(true));
require __DIR__ . '/../app/vendor/autoload.php';
$app    = require __DIR__ . '/../app/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$to = env('ADMIN_EMAIL', 'kunambiwaziri1@gmail.com');

// ── Port probe ───────────────────────────────────────────────────────────────
function probe(string $host, int $port): array {
    $t0   = microtime(true);
    $sock = @fsockopen($host, $port, $errno, $errstr, 8);
    $ms   = round((microtime(true) - $t0) * 1000);
    if ($sock) { fclose($sock); return ['ok' => true,  'ms' => $ms]; }
    return ['ok' => false, 'err' => "$errstr ($errno)", 'ms' => $ms];
}

$host  = config('mail.mailers.smtp.host', 'smtp.gmail.com');
$p587  = probe($host, 587);
$p465  = probe($host, 465);

// ── Try sending a real test email ────────────────────────────────────────────
$mailResult = null;
$mailError  = null;
try {
    Illuminate\Support\Facades\Mail::raw(
        "Test from wazirikunambi.me at " . now(),
        fn($m) => $m->to($to)->subject('[wazirikunambi.me] Mail test — ' . now())
    );
    $mailResult = 'SUCCESS';
} catch (\Throwable $e) {
    $mailError = $e->getMessage();
}

// ── Output ───────────────────────────────────────────────────────────────────
function badge(bool $ok, string $yes = 'OPEN', string $no = 'BLOCKED'): string {
    $color = $ok ? '#22c55e' : '#ef4444';
    $label = $ok ? $yes : $no;
    return "<span style='background:{$color};color:#fff;padding:2px 10px;border-radius:4px;font-weight:700'>{$label}</span>";
}
?>
<!DOCTYPE html><html><head><meta charset="utf-8">
<title>Mail Diagnostic — wazirikunambi.me</title>
<style>
  body{font-family:monospace;background:#0a0a0a;color:#e5e5e5;padding:40px;line-height:1.8}
  h2{color:#6677ff;margin-bottom:4px}
  table{border-collapse:collapse;width:100%;max-width:700px;margin:20px 0}
  td,th{padding:10px 14px;border:1px solid #333;text-align:left}
  th{background:#111;color:#888;font-size:11px;letter-spacing:.1em;text-transform:uppercase}
  .box{border:1px solid #333;border-radius:6px;padding:20px 24px;max-width:700px;margin:20px 0}
  .err{color:#ef4444;word-break:break-all}
  .ok{color:#22c55e}
  .warn{color:#f59e0b}
  h3{margin:28px 0 8px;color:#aaa;font-size:13px;text-transform:uppercase;letter-spacing:.1em}
</style>
</head><body>
<h2>Mail Diagnostic</h2>
<p style="color:#666;font-size:12px">wazirikunambi.me · <?= now() ?></p>

<h3>SMTP Config</h3>
<table>
  <tr><th>Key</th><th>Value</th></tr>
  <tr><td>Mailer</td><td><?= config('mail.default') ?></td></tr>
  <tr><td>Host</td><td><?= config('mail.mailers.smtp.host') ?></td></tr>
  <tr><td>Port</td><td><?= config('mail.mailers.smtp.port') ?></td></tr>
  <tr><td>Encryption</td><td><?= config('mail.mailers.smtp.encryption') ?></td></tr>
  <tr><td>Username</td><td><?= config('mail.mailers.smtp.username') ?></td></tr>
  <tr><td>From</td><td><?= config('mail.from.address') ?></td></tr>
  <tr><td>Sending to</td><td><?= htmlspecialchars($to) ?></td></tr>
</table>

<h3>Port Connectivity</h3>
<table>
  <tr><th>Port</th><th>Status</th><th>Time</th><th>Note</th></tr>
  <tr>
    <td><strong>587</strong> (TLS)</td>
    <td><?= badge($p587['ok']) ?></td>
    <td><?= $p587['ms'] ?>ms</td>
    <td><?= $p587['ok'] ? 'Your .env uses this port' : htmlspecialchars($p587['err'] ?? '') ?></td>
  </tr>
  <tr>
    <td><strong>465</strong> (SSL)</td>
    <td><?= badge($p465['ok']) ?></td>
    <td><?= $p465['ms'] ?>ms</td>
    <td><?= $p465['ok'] ? 'Alternative — works with MAIL_ENCRYPTION=ssl' : htmlspecialchars($p465['err'] ?? '') ?></td>
  </tr>
</table>

<h3>Send Test Email</h3>
<div class="box">
<?php if ($mailResult === 'SUCCESS'): ?>
  <p class="ok">✅ Email sent successfully to <?= htmlspecialchars($to) ?>. Check your inbox.</p>
<?php else: ?>
  <p class="err">❌ Send failed: <?= htmlspecialchars($mailError ?? 'Unknown error') ?></p>
  <?php if (!$p587['ok'] && !$p465['ok']): ?>
    <p class="warn">⚠ Both ports 587 and 465 are blocked by your host.<br>
    You need to use Hostinger's SMTP relay or a transactional email service (e.g. Resend, Brevo).</p>
  <?php elseif (!$p587['ok'] && $p465['ok']): ?>
    <p class="warn">⚠ Port 587 is blocked but 465 is open.<br>
    Fix: change <code>MAIL_PORT=465</code> and <code>MAIL_ENCRYPTION=ssl</code> in your .env</p>
  <?php else: ?>
    <p class="warn">⚠ Port 587 is reachable but sending still failed — likely a credential or TLS issue.<br>
    Double-check your Gmail App Password.</p>
  <?php endif; ?>
<?php endif; ?>
</div>

<p style="color:#555;font-size:11px;margin-top:40px">⚠ Delete this file from public_html/ after use.</p>
</body></html>
