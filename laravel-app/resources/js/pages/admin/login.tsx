import { Head, useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import { Button, Notice, inputClass } from '@/components/admin/ui';

export default function Login() {
    const form = useForm({ email: '', password: '' });
    const error = form.errors.email ?? form.errors.password;

    return (
        <div className="admin flex min-h-dvh items-center justify-center bg-background p-6 text-foreground">
            <Head title="Sign in · Admin" />
            <form
                className="w-full max-w-sm space-y-5"
                onSubmit={(e) => {
                    e.preventDefault();
                    form.post('/admin/login', { onError: () => form.reset('password') });
                }}
            >
                <h1 className="text-2xl font-semibold">Sign in to edit your site</h1>
                {error && <Notice tone="error">{error}</Notice>}
                <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
                        Email
                    </label>
                    <input id="email" type="email" required autoFocus autoComplete="username" className={inputClass} value={form.data.email} onChange={(e) => form.setData('email', e.target.value)} />
                </div>
                <div>
                    <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
                        Password
                    </label>
                    <input id="password" type="password" required autoComplete="current-password" className={inputClass} value={form.data.password} onChange={(e) => form.setData('password', e.target.value)} />
                </div>
                <Button type="submit" variant="primary" className="w-full" disabled={form.processing}>
                    {form.processing && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                    Sign in
                </Button>
                <p className="text-sm text-foreground/65">
                    Forgot your password? Set a new <b>CMS_PASSWORD</b> in the .env file on your server, then sign in with it.
                </p>
            </form>
        </div>
    );
}
