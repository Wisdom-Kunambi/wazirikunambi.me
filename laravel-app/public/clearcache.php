<?php
/**
 * TEMPORARY — upload to public_html/, run once, then DELETE.
 * Visit: https://www.wazirikunambi.me/clearcache.php?token=waziri2026
 */
if (($_GET['token'] ?? '') !== 'waziri2026') { http_response_code(404); exit; }

$base  = __DIR__ . '/../app/bootstrap/cache/';
$store = __DIR__ . '/../app/storage/framework/';

$targets = [
    $base  . 'config.php'   => 'config cache',
    $base  . 'routes-v7.php'=> 'routes cache',
    $store . 'views/'       => 'compiled views',
    $store . 'cache/data/'  => 'app cache',
];

function clearDir(string $dir): int {
    $count = 0;
    if (!is_dir($dir)) return 0;
    foreach (new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS),
        RecursiveIteratorIterator::CHILD_FIRST
    ) as $f) {
        if ($f->isFile() && $f->getFilename() !== '.gitignore') {
            @unlink($f->getPathname()); $count++;
        }
    }
    return $count;
}

$results = [];
foreach ($targets as $path => $label) {
    if (str_ends_with($path, '/')) {
        $n = clearDir($path);
        $results[] = ['label' => $label, 'ok' => true, 'msg' => "$n files deleted"];
    } else {
        if (file_exists($path)) {
            $ok = @unlink($path);
            $results[] = ['label' => $label, 'ok' => $ok, 'msg' => $ok ? 'deleted' : 'could not delete'];
        } else {
            $results[] = ['label' => $label, 'ok' => true, 'msg' => 'not present (already clear)'];
        }
    }
}
?>
<!DOCTYPE html><html><head><meta charset="utf-8">
<title>Clear Cache — wazirikunambi.me</title>
<style>
  body{font-family:monospace;background:#0a0a0a;color:#e5e5e5;padding:40px}
  h2{color:#6677ff}
  ul{list-style:none;padding:0}
  li{padding:8px 0;border-bottom:1px solid #222}
  .ok{color:#22c55e} .fail{color:#ef4444}
</style>
</head><body>
<h2>Cache Cleared</h2>
<ul>
<?php foreach ($results as $r): ?>
  <li>
    <span class="<?= $r['ok'] ? 'ok' : 'fail' ?>"><?= $r['ok'] ? '✅' : '❌' ?></span>
    <strong><?= $r['label'] ?></strong> — <?= htmlspecialchars($r['msg']) ?>
  </li>
<?php endforeach; ?>
</ul>
<p style="color:#22c55e;margin-top:24px">Done. Now run the mail test.</p>
<p style="color:#555;font-size:11px;margin-top:40px">⚠ Delete this file from public_html/ after use.</p>
</body></html>
