import { createInertiaApp } from '@inertiajs/react';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import content from '../content/defaults.json';
import { renderToStaticMarkup } from 'react-dom/server';

/**
 * Renders the public pages to resources/prerendered/*.html so the server can
 * send real content to crawlers that don't run JavaScript. Run by `npm run build`.
 */
const PAGES = { home: '/', about: '/about', projects: '/projects', resume: '/resume', contact: '/contact' };

const modules = import.meta.glob('./pages/{home,about,projects,resume,contact}.tsx', { eager: true });
const outDir = resolve(process.cwd(), 'resources/prerendered');
mkdirSync(outDir, { recursive: true });

for (const [component, url] of Object.entries(PAGES)) {
    const result = await createInertiaApp({
        page: {
            component,
            url,
            version: null,
            props: { errors: {}, auth: { user: null }, flash: { status: null }, recaptchaSiteKey: null, seo: null, content },
        },
        render: renderToStaticMarkup,
        resolve: (name) => modules[`./pages/${name}.tsx`].default,
        setup: ({ App, props }) => <App {...props} />,
    });

    // Strip Inertia's wrapper; app.blade.php prints that element itself.
    // React may put image preloads before it, so match it by id.
    const inner = result.body.replace(/<div id="app"[^>]*>/, '').replace(/<\/div>$/, '');
    writeFileSync(resolve(outDir, `${component}.html`), inner);
    console.log(`prerendered ${component} (${(inner.length / 1024).toFixed(1)} kB)`);
}

process.exit(0);
