import { Head, Link, router, usePage } from '@inertiajs/react';
import { ExternalLink, History, Image, KeyRound, LayoutDashboard, LogOut, Menu, MessageSquare, Moon, Sun, X, type LucideIcon } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { refreshSnapshot } from '@/cms/snapshot';
import { Button } from '@/components/admin/ui';
import { cn } from '@/lib/utils';

interface AdminProps {
    cms: { nav: { key: string; label: string; area: string }[]; stale: boolean };
    [key: string]: unknown;
}

export default function AdminLayout({ title, fill = false, children }: { title: string; /** Use the whole screen height without page padding. */ fill?: boolean; children: ReactNode }) {
    const { cms } = usePage<AdminProps>().props;
    const { url } = usePage();
    const [open, setOpen] = useState(false);
    const path = url.split('?')[0];

    // Catches up after a new version is deployed, or if a past publish was interrupted.
    useEffect(() => {
        if (cms.stale) refreshSnapshot().catch(() => {});
    }, [cms.stale]);

    useEffect(() => setOpen(false), [path]);

    const areas = [...new Set(cms.nav.map((item) => item.area))];

    const toggleTheme = () => {
        const dark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('appearance', dark ? 'dark' : 'light');
    };

    const item = (href: string, label: string, Icon?: LucideIcon) => (
        <Link
            key={href}
            href={href}
            aria-current={path === href ? 'page' : undefined}
            className={cn(
                'flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-foreground/40',
                path === href ? 'bg-foreground font-medium text-background' : 'text-foreground/75 hover:bg-foreground/10 hover:text-foreground',
            )}
        >
            {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden />}
            {label}
        </Link>
    );

    return (
        <div className="admin flex h-dvh overflow-hidden bg-background text-foreground">
            <Head title={`${title} · Admin`} />

            {open && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}

            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-background transition-transform lg:static lg:visible lg:translate-x-0',
                    open ? 'translate-x-0' : 'invisible -translate-x-full',
                )}
            >
                <div className="flex h-16 shrink-0 items-center justify-between px-5">
                    <Link href="/admin" className="text-base font-semibold">
                        Waziri Kunambi
                    </Link>
                    <Button variant="ghost" className="w-10 px-0 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
                        <X className="h-5 w-5" />
                    </Button>
                </div>
                <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-6" aria-label="Admin">
                    <div className="space-y-0.5">
                        {item('/admin', 'Dashboard', LayoutDashboard)}
                        {item('/admin/messages', 'Messages', MessageSquare)}
                        {item('/admin/media', 'Media', Image)}
                        {item('/admin/history', 'History', History)}
                    </div>
                    {areas.map((area) => (
                        <div key={area}>
                            <p className="px-3 pb-1.5 text-xs font-medium text-foreground/60">{area}</p>
                            <div className="space-y-0.5">{cms.nav.filter((n) => n.area === area).map((n) => item(`/admin/edit/${n.key}`, n.label))}</div>
                        </div>
                    ))}
                </nav>
                <div className="space-y-0.5 border-t border-border p-3">
                    {item('/admin/account', 'Account', KeyRound)}
                    <Button variant="ghost" className="w-full justify-start gap-3 px-3 font-normal" onClick={() => router.post('/admin/logout')}>
                        <LogOut className="h-4 w-4" aria-hidden />
                        Sign out
                    </Button>
                </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4 sm:px-6">
                    <Button variant="ghost" className="w-10 px-0 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
                        <Menu className="h-5 w-5" />
                    </Button>
                    <h1 className="truncate text-lg font-semibold">{title}</h1>
                    <div className="ml-auto flex items-center gap-1">
                        <Button variant="ghost" className="w-10 px-0" onClick={toggleTheme} aria-label="Switch light or dark">
                            <Sun className="hidden h-4 w-4 dark:block" />
                            <Moon className="h-4 w-4 dark:hidden" />
                        </Button>
                        <a
                            href="/"
                            target="_blank"
                            rel="noopener"
                            className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm text-foreground/75 hover:bg-foreground/10 hover:text-foreground"
                        >
                            <span className="hidden sm:inline">View site</span>
                            <ExternalLink className="h-4 w-4" aria-label="View site" />
                        </a>
                    </div>
                </header>
                <main className={cn('min-h-0 flex-1', fill ? 'flex' : 'overflow-y-auto p-4 sm:p-8')}>{children}</main>
            </div>
        </div>
    );
}
