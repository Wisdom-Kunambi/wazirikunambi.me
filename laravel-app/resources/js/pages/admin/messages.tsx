import { router, usePage } from '@inertiajs/react';
import { Mail, MailOpen, Reply, Trash2 } from 'lucide-react';
import { Button, buttonClass } from '@/components/admin/ui';
import AdminLayout from '@/layouts/admin-layout';

interface Message {
    id: number;
    name: string;
    email: string;
    message: string;
    is_read: boolean;
    created_at: string;
}

export default function Messages() {
    const { messages } = usePage<{ messages: Message[]; [key: string]: unknown }>().props;
    const act = (id: number, action: 'toggle' | 'delete') => router.post(`/admin/messages/${id}/${action}`, {}, { preserveScroll: true });

    return (
        <AdminLayout title="Messages">
            <div className="mx-auto max-w-3xl">
                {messages.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border px-4 py-16 text-center text-sm text-foreground/65">Messages from your contact form will appear here.</p>
                ) : (
                    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                        {messages.map((m) => (
                            <li key={m.id} className="space-y-3 p-4 sm:p-5">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                    <p className={m.is_read ? 'text-[15px] text-foreground/80' : 'text-[15px] font-semibold'}>
                                        {m.name}
                                        {!m.is_read && <span className="ml-2 rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-medium text-white">New</span>}
                                        <span className="block text-sm font-normal break-all text-foreground/65">{m.email}</span>
                                    </p>
                                    <time className="text-sm text-foreground/60">{new Date(m.created_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</time>
                                </div>
                                <p className="text-[15px] leading-relaxed break-words whitespace-pre-wrap text-foreground/85">{m.message}</p>
                                <div className="flex flex-wrap gap-2">
                                    <a href={`mailto:${m.email}`} className={buttonClass('outline')}>
                                        <Reply className="h-4 w-4" aria-hidden />
                                        Reply
                                    </a>
                                    <Button variant="ghost" onClick={() => act(m.id, 'toggle')}>
                                        {m.is_read ? <Mail className="h-4 w-4" aria-hidden /> : <MailOpen className="h-4 w-4" aria-hidden />}
                                        {m.is_read ? 'Mark unread' : 'Mark read'}
                                    </Button>
                                    <Button variant="danger" onClick={() => window.confirm(`Delete the message from ${m.name}? This can't be undone.`) && act(m.id, 'delete')}>
                                        <Trash2 className="h-4 w-4" aria-hidden />
                                        Delete
                                    </Button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </AdminLayout>
    );
}
