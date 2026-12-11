import { router, usePage } from '@inertiajs/react';
import { Check, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, apiPost } from '@/cms/api';
import { refreshSnapshot } from '@/cms/snapshot';
import { FieldGroup, type Field, type Value } from '@/components/admin/fields';
import { Preview } from '@/components/admin/preview';
import { Button, Notice } from '@/components/admin/ui';
import AdminLayout from '@/layouts/admin-layout';

interface Props {
    section: string;
    schema: { label: string; help: string; preview: string; fields: Record<string, Field> };
    value: Value;
    flash: { status?: string | null };
    [key: string]: unknown;
}

export default function EditorPage() {
    const props = usePage<Props>().props;
    // A fresh editor per section, so one section's edits can't leak into another.
    return <Editor key={props.section} {...props} />;
}

function Editor({ section, schema, value: initial, flash }: Props) {
    const [saved, setSaved] = useState<Value>(initial);
    const [value, setValue] = useState<Value>(initial);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(
        flash.status === 'restored' ? { tone: 'success', text: 'Restored. Your site now shows the earlier version.' } : null,
    );
    const [saving, setSaving] = useState(false);
    const [showPreview, setShowPreview] = useState(() => localStorage.getItem('cms-preview') !== 'off');
    const formRef = useRef<HTMLDivElement>(null);

    const dirty = JSON.stringify(value) !== JSON.stringify(saved);
    const dirtyRef = useRef(dirty);
    dirtyRef.current = dirty;

    useEffect(() => {
        const onUnload = (e: BeforeUnloadEvent) => {
            if (dirtyRef.current) e.preventDefault();
        };
        window.addEventListener('beforeunload', onUnload);
        const off = router.on('before', (event) => {
            if (dirtyRef.current && event.detail.visit.url.pathname !== window.location.pathname) {
                return window.confirm('You have changes that are not published. Leave without publishing?');
            }
        });
        return () => {
            window.removeEventListener('beforeunload', onUnload);
            off();
        };
    }, []);

    const publish = useCallback(async () => {
        if (saving || !dirty) return;
        setSaving(true);
        setMessage(null);
        setErrors({});
        try {
            const result = await apiPost<{ value: Value }>(`/admin/edit/${section}`, { value: JSON.stringify(value) });
            setSaved(result.value);
            setValue(result.value);
            // Keep the browser's Back button from bringing back the older content.
            router.replace({ props: (current: object) => ({ ...current, value: result.value }), preserveState: true, preserveScroll: true } as never);
            setMessage({ tone: 'success', text: 'Published. Your site is updated.' });
            // The content is live already; this only refreshes the copy for search engines.
            refreshSnapshot().catch((e) => console.warn('Search engine copy not refreshed; it will retry on the next admin page.', e));
        } catch (e) {
            const error = e instanceof ApiError ? e : new ApiError('Something went wrong. Your changes are not published yet.');
            setErrors(error.errors);
            setMessage({ tone: 'error', text: error.message });
            requestAnimationFrame(() => formRef.current?.querySelector('[data-error]')?.scrollIntoView({ block: 'center' }));
        }
        setSaving(false);
    }, [dirty, saving, section, value]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                publish();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [publish]);

    const togglePreview = () => {
        localStorage.setItem('cms-preview', showPreview ? 'off' : 'on');
        setShowPreview(!showPreview);
    };
    const withPreview = showPreview && schema.preview !== '';

    return (
        <AdminLayout title={schema.label} fill>
            <div className={withPreview ? 'flex w-full min-w-0 flex-col xl:w-[34rem] xl:shrink-0 xl:border-r xl:border-border' : 'flex w-full min-w-0 flex-col'}>
                <div ref={formRef} className="min-h-0 flex-1 overflow-y-auto">
                    <div className="mx-auto max-w-2xl space-y-6 p-4 sm:p-6">
                        <p className="text-sm text-foreground/70">{schema.help}</p>
                        {section === 'seo' && <GoogleResult page={value.pages?.home} />}
                        <FieldGroup
                            fields={schema.fields}
                            value={value}
                            path=""
                            errors={errors}
                            onChange={(next) => {
                                setValue(next);
                                if (message?.tone === 'success') setMessage(null);
                            }}
                        />
                    </div>
                </div>
                <div className="shrink-0 space-y-3 border-t border-border bg-background px-4 py-3 sm:px-6">
                    {message && <Notice tone={message.tone}>{message.text}</Notice>}
                    <div className="flex items-center gap-2">
                        {schema.preview !== '' && (
                            <Button variant="ghost" className="hidden xl:inline-flex" onClick={togglePreview}>
                                {showPreview ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
                                {showPreview ? 'Hide preview' : 'Show preview'}
                            </Button>
                        )}
                        <div className="ml-auto flex items-center gap-2">
                            {dirty && (
                                <Button
                                    disabled={saving}
                                    onClick={() => {
                                        setValue(saved);
                                        setErrors({});
                                        setMessage(null);
                                    }}
                                >
                                    Discard
                                </Button>
                            )}
                            <Button variant="primary" disabled={!dirty || saving} onClick={publish}>
                                {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : !dirty ? <Check className="h-4 w-4" aria-hidden /> : null}
                                {saving ? 'Publishing…' : dirty ? 'Publish' : 'Up to date'}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
            {withPreview && (
                <div className="hidden min-w-0 flex-1 xl:block">
                    <Preview path={schema.preview} section={section} value={value} />
                </div>
            )}
        </AdminLayout>
    );
}

function GoogleResult({ page }: { page?: { title: string; description: string } }) {
    if (!page) return null;
    return (
        <div className="rounded-xl border border-border bg-white p-5 dark:bg-[#202124]">
            <p className="text-xs text-neutral-600 dark:text-neutral-300">How your home page may look on Google</p>
            <p className="mt-3 text-lg leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">{page.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{page.description}</p>
        </div>
    );
}
