<?php
// TEMPORARY — delete after use
// Visit: https://www.wazirikunambi.me/checkbuild.php?token=waziri2026
if (($_GET['token'] ?? '') !== 'waziri2026') { http_response_code(404); exit; }

define('LARAVEL_START', microtime(true));
require __DIR__ . '/../app/vendor/autoload.php';
$app    = require __DIR__ . '/../app/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$laravelManifestPath = public_path('build/manifest.json');
$webManifestPath     = __DIR__ . '/build/manifest.json';

function readManifestFiles(string $path): array {
    if (!file_exists($path)) return [];
    $data = json_decode(file_get_contents($path), true) ?? [];
    $files = [];
    foreach ($data as $entry) {
        if (!empty($entry['file'])) $files[] = basename($entry['file']);
    }
    sort($files);
    return $files;
}

$laravelFiles = readManifestFiles($laravelManifestPath);
$webFiles     = readManifestFiles($webManifestPath);
$same         = $laravelFiles === $webFiles;
?><!DOCTYPE html><html><head><meta charset="utf-8">
<title>Build Check 2</title>
<style>
body{font-family:monospace;background:#0a0a0a;color:#e5e5e5;padding:32px}
h2{color:#6677ff} h3{color:#aaa;font-size:12px;letter-spacing:.1em;text-transform:uppercase;margin:24px 0 8px}
.ok{color:#22c55e} .err{color:#ef4444}
.box{border:1px solid #333;border-radius:4px;padding:16px;margin:12px 0;font-size:13px}
</style></head><body>
<h2>Manifest Path Check</h2>

<h3>Laravel reads manifest from (public_path)</h3>
<div class="box">
  <div><?= htmlspecialchars($laravelManifestPath) ?></div>
  <div><?= file_exists($laravelManifestPath) ? '<span class="ok">✅ File exists</span>' : '<span class="err">❌ File NOT found</span>' ?></div>
  <?php if ($laravelFiles): ?>
    <div style="margin-top:8px">Key JS files in this manifest:</div>
    <ul><?php foreach ($laravelFiles as $f): ?><li><?= htmlspecialchars($f) ?></li><?php endforeach; ?></ul>
  <?php endif; ?>
</div>

<h3>public_html/build/manifest.json (what we upload to)</h3>
<div class="box">
  <div><?= htmlspecialchars($webManifestPath) ?></div>
  <div><?= file_exists($webManifestPath) ? '<span class="ok">✅ File exists</span>' : '<span class="err">❌ File NOT found</span>' ?></div>
  <?php if ($webFiles): ?>
    <div style="margin-top:8px">Key JS files in this manifest:</div>
    <ul><?php foreach ($webFiles as $f): ?><li><?= htmlspecialchars($f) ?></li><?php endforeach; ?></ul>
  <?php endif; ?>
</div>

<h3>Are they the same?</h3>
<div class="box">
  <?= $same
    ? '<span class="ok">✅ Both manifests match — paths are the same location (symlink)</span>'
    : '<span class="err">❌ MISMATCH — Laravel reads a different manifest than what is in public_html/. Upload the build zip to the app/ folder instead.</span>'
  ?>
</div>

<p style="color:#555;font-size:11px;margin-top:40px">Delete checkbuild.php after use.</p>
</body></html>
