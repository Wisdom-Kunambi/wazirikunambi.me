# SEO audit (11 December 2026)

Audited: the live Laravel app at wazirikunambi.me, before the changes in this folder.

| Priority | Issue found | Status |
| --- | --- | --- |
| High | `www`, non-`www`, `http` and `https` all returned the site (200) with no canonical | Fixed in code; needs the `.htaccess` rules deployed |
| High | HTML sent to crawlers had no page content; everything needed JavaScript | Fixed: pages are prerendered at build time |
| High | No structured data, sitemap or share-preview tags; descriptions set only by JavaScript | Fixed |
| High | Homepage had two H1s, neither containing the name | Fixed: one H1 |
| High | Résumé page published a Tabata postcode | Fixed: city and country only |
| Medium | 3D viewer code (1 MB) and model (10 MB) downloaded on every visit | Fixed: loads only when the visitor reaches for Shoot mode |
| Medium | Hero photo was a 1.5 MB PNG | Fixed: WebP, 7–26 kB |
| Medium | No biography or contact page | Fixed: `/about` and `/contact` added |
| Medium | GitHub Pages copy of the site competes as a duplicate | Canonical tags added; live after merge to master |
| Open | Testimonials and "by the numbers" figures should be confirmed as genuine | Owner to confirm; kept out of structured data |
| Open | 24 starter-kit tests fail because their login/dashboard routes no longer exist | Predates this work |
