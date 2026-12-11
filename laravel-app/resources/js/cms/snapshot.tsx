import { createInertiaApp } from '@inertiajs/react';
import type { ReactElement } from 'react';
import { apiGet, apiPost } from './api';

/**
 * Re-renders the public pages to HTML and stores it on the server, so search
 * engines get real text without running JavaScript. The live host has no Node,
 * so the admin's browser does what `npm run build` does in resources/js/prerender.jsx.
 */
const PAGES = { home: '/', about: '/about', projects: '/projects', resume: '/resume', contact: '/contact' };

const modules = import.meta.glob<{ default: () => ReactElement }>('../pages/{home,about,projects,resume,contact}.tsx');

function toBase64(text: string): string {
    let binary = '';
    for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
    return btoa(binary);
}

let running: Promise<void> | null = null;

/** Safe to call at any time: does nothing when the stored pages are current. */
export function refreshSnapshot(): Promise<void> {
    running = (running ?? Promise.resolve()).catch(() => {}).then(run);
    return running;
}

async function run() {
    const { version, stale, content } = await apiGet<{ version: string; stale: boolean; content: unknown }>('/admin/snapshot');
    if (!stale) return;

    const { renderToStaticMarkup } = await import('react-dom/server');
    const pages: Record<string, string> = {};

    for (const [component, url] of Object.entries(PAGES)) {
        const page = (await modules[`../pages/${component}.tsx`]()).default;
        await createInertiaApp({
            page: {
                component,
                url,
                version: null,
                props: { errors: {}, auth: { user: null }, flash: { status: null }, recaptchaSiteKey: null, seo: null, content, snapshot: true },
            } as never,
            progress: false,
            // Inertia sets the tab title while it starts; keep the admin's.
            title: () => document.title,
            resolve: () => page as never,
            setup: ({ App, props }) => {
                window.__cmsSnapshot = true;
                try {
                    pages[component] = toBase64(renderToStaticMarkup(<App {...props} />));
                } finally {
                    window.__cmsSnapshot = false;
                }
            },
        });
    }

    // Base64, because some hosts' firewalls reject requests that contain HTML.
    await apiPost('/admin/snapshot', { version, pages });
}
