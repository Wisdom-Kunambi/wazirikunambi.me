import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export const inputClass =
    'w-full rounded-lg border border-border bg-background px-3 py-2.5 text-[15px] leading-relaxed text-foreground outline-none transition-colors placeholder:text-foreground/40 focus-visible:border-foreground/60 focus-visible:ring-2 focus-visible:ring-foreground/20 aria-invalid:border-red-500';

const VARIANTS = {
    primary: 'bg-foreground text-background hover:bg-foreground/85',
    outline: 'border border-border hover:bg-foreground/5',
    ghost: 'text-foreground/70 hover:bg-foreground/10 hover:text-foreground',
    danger: 'text-red-600 hover:bg-red-500/10 dark:text-red-400',
};

export function buttonClass(variant: keyof typeof VARIANTS = 'outline', className?: string) {
    return cn(
        'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 disabled:pointer-events-none disabled:opacity-45',
        VARIANTS[variant],
        className,
    );
}

export function Button({ variant, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS }) {
    return <button type="button" {...props} className={buttonClass(variant, className)} />;
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error' | 'success'; children: ReactNode }) {
    return (
        <div
            role={tone === 'error' ? 'alert' : 'status'}
            className={cn(
                'rounded-lg border px-4 py-3 text-sm leading-relaxed',
                tone === 'error' && 'border-red-500/40 bg-red-500/10',
                tone === 'success' && 'border-emerald-500/40 bg-emerald-500/10',
                tone === 'info' && 'border-border bg-foreground/5',
            )}
        >
            {children}
        </div>
    );
}
