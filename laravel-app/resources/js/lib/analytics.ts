function gtag(...args: unknown[]) {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
    window.gtag(...args);
}

export function trackPageview(path: string, title?: string) {
    gtag('event', 'page_view', { page_path: path, page_title: title });
}

export function trackEvent(name: string, params?: Record<string, unknown>) {
    gtag('event', name, params);
}
