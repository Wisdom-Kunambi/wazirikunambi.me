# Implementation report

## What changed
- **Metadata:** `config/seo.php` holds every title, description and identity fact. `resources/views/partials/seo.blade.php` prints them.
- **Structured data and sitemap:** `app/Support/Seo.php`, `SitemapController`, `/sitemap.xml`, `robots.txt`.
- **Pages:** new `/about` and `/contact`. `/portfolio` redirects to `/projects`; `/skills` and `/experience` redirect to `/resume`. Separate pages would have duplicated existing content.
- **Prerendering:** `npm run build` also writes `resources/prerendered/*.html`, which crawlers receive as real HTML.
- **Redirects:** `public/.htaccess` sends www and http to `https://wazirikunambi.me`.

## Verified locally
- 23 SEO and contact-form tests pass (`php artisan test --filter='SeoTest|ContactFormTest'`).
- All five pages checked in Chromium at 1440px and 390px: one H1, one description, one canonical, no horizontal scroll, no broken images.

## Not yet verified (needs the live site)
Redirects, Rich Results Test, PageSpeed Insights, share previews, and Google indexing.

## Deploying to cPanel
Packages are in `cpanel-deploy/`.
1. Back up `app/` and `public_html/`.
2. Upload `seo-app-patch.zip` into `app/` and extract, overwriting.
3. Upload `seo-public-html-patch.zip` into `public_html/` and extract, overwriting.
4. In `public_html/.htaccess`, paste the "One address for search engines" block from `laravel-app/public/.htaccess` directly under `RewriteEngine On`. Optionally add the caching block at the end. Do not replace the whole file: cPanel may keep its PHP settings there.
5. In `app/bootstrap/cache/`, delete `config.php` and `routes-v7.php` if present.
6. Check that `/about` and `/sitemap.xml` load, and that `http://www.wazirikunambi.me` lands on `https://wazirikunambi.me`.
