/// <reference types="vite/client" />

interface Window {
    grecaptcha?: {
        ready: (callback: () => void) => void;
        execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
    dataLayer?: unknown[];
    /** Set while the admin renders pages to static HTML. */
    __cmsSnapshot?: boolean;
    gtag?: (...args: unknown[]) => void;
}
