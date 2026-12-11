import { usePage } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';
import { SITE_BASE } from '@/lib/utils';

/** Site text and images. Edited in /admin; the shape is resources/content/defaults.json. */
export type Content = typeof import('../../content/defaults.json');

// Unsaved edits sent by the admin's live preview.
let preview: Content | null = null;
let previewVersion = 0;
const listeners = new Set<() => void>();

const subscribe = (fn: () => void) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
};

export function useContent(): Content {
    const { content } = usePage<{ content: Content }>().props;
    const draft = useSyncExternalStore(
        subscribe,
        () => preview,
        () => null,
    );
    return draft ?? content;
}

/** Changes on each preview update, so the page can remount with fresh animations. */
export function usePreviewVersion(): number {
    return useSyncExternalStore(
        subscribe,
        () => previewVersion,
        () => 0,
    );
}

/** Inside the admin's preview frame: accept draft content, from our own admin only. */
export function listenForPreview(saved: Content) {
    if (window.parent === window || !new URLSearchParams(window.location.search).has('cms-preview')) return;

    const onMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== 'cms-preview') return;
        preview = { ...saved, [event.data.section]: event.data.value };
        previewVersion++;
        listeners.forEach((fn) => fn());
    };
    window.addEventListener('message', onMessage);
    window.parent.postMessage({ type: 'cms-preview-ready' }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
}

/** Text typed on several lines in the admin. */
export const lines = (text: string): string[] => text.split('\n').filter((line) => line.trim() !== '');

/** Site files start with "/"; the GitHub Pages copy lives in a subfolder. */
export const asset = (path: string): string => (/^\/(assets|media)\//.test(path) ? SITE_BASE + path.slice(1) : path);

export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;
export const whatsappHref = (number: string) => `https://wa.me/${number.replace(/\D/g, '')}`;
