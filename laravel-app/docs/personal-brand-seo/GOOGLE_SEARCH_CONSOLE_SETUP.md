# Google Search Console setup

Do this after deploying.

1. Open https://search.google.com/search-console and sign in.
2. **Add property → Domain**, enter `wazirikunambi.me`.
3. Copy the `google-site-verification=...` value.
4. In the domain's DNS settings (cPanel → Zone Editor), add a TXT record: name `@` (or `wazirikunambi.me.`), value as copied.
5. Wait, then click **Verify**. DNS can take from minutes to a day. Keep the record forever.
6. **Sitemaps:** submit `https://wazirikunambi.me/sitemap.xml`.
7. **URL Inspection:** enter each URL and click **Request indexing**: `/`, `/about`, `/projects`, `/resume`, `/contact`.

If DNS is not an option, add a *URL prefix* property, choose *HTML tag*, and put the code in the server's `.env` as `GOOGLE_SITE_VERIFICATION=...`.

## Monitoring
- **Indexing → Pages:** which pages are indexed, and why others are not.
- **Performance → Search results:** clicks and impressions. Filter **Query containing** `kunambi`.
- **Performance → Search type: Image:** visibility in Google Images.
