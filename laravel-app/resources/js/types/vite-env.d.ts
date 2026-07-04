/// <reference types="vite/client" />

interface Window {
    grecaptcha?: {
        ready: (callback: () => void) => void;
        execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
}
