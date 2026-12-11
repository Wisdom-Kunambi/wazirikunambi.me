import { useForm, usePage } from '@inertiajs/react';
import { Button, Notice, inputClass } from '@/components/admin/ui';
import AdminLayout from '@/layouts/admin-layout';

export default function Account() {
    const { setupPasswordActive, flash, auth } = usePage<{
        setupPasswordActive: boolean;
        flash: { status?: string | null };
        auth: { user: { email: string } };
        [key: string]: unknown;
    }>().props;
    const form = useForm({ current_password: '', password: '', password_confirmation: '' });

    const field = (key: 'current_password' | 'password' | 'password_confirmation', label: string, autoComplete: string, help?: string) => (
        <div>
            <label htmlFor={key} className="mb-1.5 block text-sm font-medium">
                {label}
            </label>
            <input id={key} type="password" required autoComplete={autoComplete} className={inputClass} value={form.data[key]} aria-invalid={form.errors[key] ? true : undefined} onChange={(e) => form.setData(key, e.target.value)} />
            {help && <p className="mt-1.5 text-xs text-foreground/65">{help}</p>}
            {form.errors[key] && <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">{form.errors[key]}</p>}
        </div>
    );

    return (
        <AdminLayout title="Account">
            <div className="mx-auto max-w-lg space-y-6">
                {setupPasswordActive && (
                    <Notice>
                        The setup password is still active. After setting your own password below, remove the <b>CMS_PASSWORD</b> line from the .env file on your server.
                    </Notice>
                )}
                {flash.status === 'password_updated' && <Notice tone="success">Your password is changed.</Notice>}
                <form
                    className="space-y-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.post('/admin/account/password', { preserveScroll: true, onSuccess: () => form.reset() });
                    }}
                >
                    <div>
                        <h2 className="text-xl font-semibold">Change password</h2>
                        <p className="mt-1 text-sm text-foreground/70">Signed in as {auth.user.email}</p>
                    </div>
                    {field('current_password', 'Current password', 'current-password')}
                    {field('password', 'New password', 'new-password', 'At least 12 characters.')}
                    {field('password_confirmation', 'New password again', 'new-password')}
                    <Button type="submit" variant="primary" disabled={form.processing}>
                        Change password
                    </Button>
                </form>
            </div>
        </AdminLayout>
    );
}
