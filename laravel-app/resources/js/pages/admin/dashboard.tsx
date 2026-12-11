import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Download } from 'lucide-react';
import { Notice, buttonClass } from '@/components/admin/ui';
import AdminLayout from '@/layouts/admin-layout';

interface Props {
    sections: Record<string, { label: string; help: string; area: string; updated: string | null }>;
    unread: number;
    writable: boolean;
    [key: string]: unknown;
}

export default function Dashboard() {
    const { sections, unread, writable } = usePage<Props>().props;
    const entries = Object.entries(sections);
    const areas = [...new Set(entries.map(([, s]) => s.area))];

    return (
        <AdminLayout title="Dashboard">
            <div className="mx-auto max-w-5xl space-y-10">
                {!writable && <Notice tone="error">The server can&apos;t save changes: the folder storage/app is not writable. Set its permissions to 755 in cPanel File Manager.</Notice>}

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-semibold">Edit your website</h2>
                        <p className="mt-1 text-sm text-foreground/70">Choose a section, make your changes, then press Publish.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link href="/admin/messages" className={buttonClass('outline')}>
                            {unread > 0 ? `${unread} unread message${unread === 1 ? '' : 's'}` : 'Messages'}
                        </Link>
                        <a href="/admin/backup" className={buttonClass('outline')}>
                            <Download className="h-4 w-4" aria-hidden />
                            Download backup
                        </a>
                    </div>
                </div>

                {areas.map((area) => (
                    <section key={area}>
                        <h3 className="mb-2 text-sm font-semibold">{area}</h3>
                        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                            {entries
                                .filter(([, s]) => s.area === area)
                                .map(([key, s]) => (
                                    <li key={key}>
                                        <Link
                                            href={`/admin/edit/${key}`}
                                            className="group flex items-center gap-4 px-4 py-3.5 outline-none hover:bg-foreground/5 focus-visible:bg-foreground/5 sm:px-5"
                                        >
                                            <span className="min-w-0 flex-1">
                                                <span className="block text-[15px] font-medium">{s.label}</span>
                                                <span className="block text-sm text-foreground/65">{s.help}</span>
                                            </span>
                                            <span className="hidden shrink-0 text-sm text-foreground/60 sm:block">
                                                {s.updated && `Edited ${new Date(s.updated).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`}
                                            </span>
                                            <ArrowRight className="h-4 w-4 shrink-0 text-foreground/50 transition-transform group-hover:translate-x-0.5" aria-hidden />
                                        </Link>
                                    </li>
                                ))}
                        </ul>
                    </section>
                ))}
            </div>
        </AdminLayout>
    );
}
