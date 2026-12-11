<?php
/**
 * TEMPORARY diagnostic — upload to public_html/, run once, then DELETE.
 * Visit: https://www.wazirikunambi.me/diag.php?token=waziri2026
 */
if (($_GET['token'] ?? '') !== 'waziri2026') { http_response_code(404); exit; }

define('LARAVEL_START', microtime(true));
require __DIR__ . '/../app/vendor/autoload.php';
$app    = require __DIR__ . '/../app/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$logPath = __DIR__ . '/../app/storage/logs/laravel.log';
$logTail = '(log file not found or empty)';
if (file_exists($logPath)) {
    $lines = file($logPath);
    $logTail = htmlspecialchars(implode('', array_slice($lines, -80)));
}

$writable = [
    'storage/logs' => is_writable(__DIR__ . '/../app/storage/logs'),
    'storage/framework/cache' => is_writable(__DIR__ . '/../app/storage/framework/cache'),
    'storage/framework/sessions' => is_writable(__DIR__ . '/../app/storage/framework/sessions'),
    'storage/framework/views' => is_writable(__DIR__ . '/../app/storage/framework/views'),
];

$dbOk = null;
$dbError = null;
try {
    Illuminate\Support\Facades\DB::connection()->getPdo();
    $count = Illuminate\Support\Facades\DB::table('contact_messages')->count();
    $dbOk = "connected — {$count} rows in contact_messages";
} catch (\Throwable $e) {
    $dbError = $e->getMessage();
}
?>
<!DOCTYPE html><html><head><meta charset="utf-8">
<title>Diagnostic — wazirikunambi.me</title>
<style>
  body{font-family:monospace;background:#0a0a0a;color:#e5e5e5;padding:32px;line-height:1.6}
  h2{color:#6677ff} h3{color:#aaa;font-size:12px;letter-spacing:.1em;text-transform:uppercase;margin:24px 0 8px}
  .box{border:1px solid #333;border-radius:4px;padding:16px;margin:8px 0;font-size:12px;white-space:pre-wrap;word-break:break-all;max-height:500px;overflow:auto}
  .ok{color:#22c55e} .err{color:#ef4444}
  table{border-collapse:collapse;width:100%} td,th{padding:6px 10px;border:1px solid #333;text-align:left;font-size:12px}
</style>
</head><body>
<h2>Diagnostic</h2>
<p style="color:#666;font-size:12px"><?= now() ?></p>

<h3>App config</h3>
<table>
<tr><td>APP_ENV</td><td><?= config('app.env') ?></td></tr>
<tr><td>APP_DEBUG</td><td><?= config('app.debug') ? 'true' : 'false' ?></td></tr>
<tr><td>MAIL_MAILER</td><td><?= config('mail.default') ?></td></tr>
<tr><td>CACHE_STORE</td><td><?= config('cache.default') ?></td></tr>
<tr><td>RECAPTCHA_SITE_KEY set</td><td><?= config('services.recaptcha.site_key') ? 'yes' : 'no' ?></td></tr>
<tr><td>RECAPTCHA_SECRET_KEY set</td><td><?= config('services.recaptcha.secret_key') ? 'yes' : 'no' ?></td></tr>
</table>

<h3>Database</h3>
<div class="box"><?= $dbOk ? "<span class='ok'>✅ {$dbOk}</span>" : "<span class='err'>❌ ".htmlspecialchars($dbError)."</span>" ?></div>

<h3>Storage permissions</h3>
<table>
<?php foreach ($writable as $path => $ok): ?>
<tr><td><?= $path ?></td><td class="<?= $ok ? 'ok' : 'err' ?>"><?= $ok ? '✅ writable' : '❌ NOT writable' ?></td></tr>
<?php endforeach; ?>
</table>

<h3>Last 80 lines of storage/logs/laravel.log</h3>
<div class="box"><?= $logTail ?></div>

<p style="color:#555;font-size:11px;margin-top:40px">⚠ Delete this file from public_html/ after use.</p>
</body></html>
