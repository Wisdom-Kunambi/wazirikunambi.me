# Maintenance checklist

**When content changes:** update `lastmod` in `config/seo.php`, run `npm run build`, deploy both `build/` copies and `resources/prerendered/`.

**When adding a page:** add its route, its `config/seo.php` entry, and its name in `resources/js/prerender.jsx`. Then run the SEO tests.

**Monthly:** check Search Console (Pages, Performance, Images); search "Waziri Kunambi" in a private window; check the site's links.

**Every six months:** review résumé, headshot and job titles; run PageSpeed Insights and the Rich Results Test.
