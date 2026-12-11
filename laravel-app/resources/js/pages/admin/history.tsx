import { router, usePage } from '@inertiajs/react';
import { Button } from '@/components/admin/ui';
import AdminLayout from '@/layouts/admin-layout';

interface Version {
    id: string;
    label: string;
    date: string;
}

export default function HistoryPage() {
    const { versions } = usePage<{ versions: Version[]; [key: string]: unknown }>().props;

    return (
        <AdminLayout title="History">
            <div className="mx-auto max-w-3xl space-y-5">
                <p className="text-sm text-foreground/70">Every time you publish, the earlier version is kept here. Undoing a change is also recorded, so you can always go back. The last 50 are kept.</p>
                {versions.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border px-4 py-16 text-center text-sm text-foreground/65">Nothing published yet.</p>
                ) : (
                    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                        {versions.map((v) => {
                            const date = new Date(v.date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
                            return (
                                <li key={v.id} className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5">
                                    <div>
                                        <p className="text-[15px] font-medium">{v.label} changed</p>
                                        <p className="text-sm text-foreground/65">{date}</p>
                                    </div>
                                    <Button
                                        onClick={() =>
                                            window.confirm(`Put ${v.label} back to how it was before ${date}? Your site changes straight away.`) &&
                                            router.post(`/admin/history/${v.id}/restore`)
                                        }
                                    >
                                        Undo this change
                                    </Button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </AdminLayout>
    );
}
