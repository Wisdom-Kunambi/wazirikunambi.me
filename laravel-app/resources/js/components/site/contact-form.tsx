import { useForm, usePage } from '@inertiajs/react';
import { AlertCircle, ArrowUpRight, CheckCircle2, Loader2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { MagneticButton } from '@/components/site/magnetic';
import { trackEvent } from '@/lib/analytics';
import type { SharedData } from '@/types';

type Field = 'name' | 'email' | 'message';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FEEDBACK_COPY: Record<string, { type: 'success' | 'error'; text: string }> = {
    sent: { type: 'success', text: "Message sent — thanks! I'll reply soon." },
    mail_failed: { type: 'error', text: 'Saved, but email delivery failed — please email me directly.' },
    rate_limited: { type: 'error', text: 'Too many messages sent recently — please try again in a few minutes.' },
    recaptcha_failed: { type: 'error', text: "We couldn't verify you're human — please try again." },
};

function validateField(field: Field, value: string): string | undefined {
    const trimmed = value.trim();
    if (field === 'name') {
        if (!trimmed) return 'Please enter your full name.';
        if (trimmed.length < 2) return 'Name must be at least 2 characters.';
    }
    if (field === 'email') {
        if (!trimmed) return 'Please enter your email address.';
        if (!EMAIL_PATTERN.test(trimmed)) return 'Please enter a valid email address.';
    }
    if (field === 'message') {
        if (!trimmed) return 'Please write a message.';
        if (trimmed.length < 20) return 'Message must be at least 20 characters.';
    }
    return undefined;
}

export function ContactForm() {
    const { flash, recaptchaSiteKey } = usePage<SharedData>().props;
    const form = useForm({ name: '', email: '', message: '', company: '' });
    const formRenderedAt = useRef(Date.now());

    const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
    const [clientErrors, setClientErrors] = useState<Partial<Record<Field, string>>>({});
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    useEffect(() => {
        if (!flash?.status) return;
        const next = FEEDBACK_COPY[flash.status];
        if (!next) return;

        setFeedback(next);
        trackEvent('contact_form_submit', { status: next.type, reason: flash.status });

        const timer = setTimeout(() => setFeedback(null), next.type === 'success' ? 6000 : 8000);
        return () => clearTimeout(timer);
    }, [flash]);

    const handleChange = (field: Field, value: string) => {
        form.setData(field, value);
        if (touched[field]) {
            setClientErrors((prev) => ({ ...prev, [field]: validateField(field, value) }));
        }
    };

    const handleBlur = (field: Field) => {
        setTouched((prev) => ({ ...prev, [field]: true }));
        setClientErrors((prev) => ({ ...prev, [field]: validateField(field, form.data[field]) }));
    };

    const getRecaptchaToken = (): Promise<string> =>
        new Promise((resolve) => {
            if (!recaptchaSiteKey || !window.grecaptcha) {
                resolve('');
                return;
            }
            window.grecaptcha.ready(() => {
                window
                    .grecaptcha!.execute(recaptchaSiteKey, { action: 'contact' })
                    .then(resolve)
                    .catch(() => resolve(''));
            });
        });

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (form.processing) return;

        const fields: Field[] = ['name', 'email', 'message'];
        const errors: Partial<Record<Field, string>> = {};
        fields.forEach((field) => {
            const error = validateField(field, form.data[field]);
            if (error) errors[field] = error;
        });

        setTouched({ name: true, email: true, message: true });
        setClientErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setFeedback(null);
        const recaptchaToken = await getRecaptchaToken();

        form.transform((data) => ({
            ...data,
            recaptcha_token: recaptchaToken,
            form_rendered_at: formRenderedAt.current,
        }));

        form.post('/contact', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset('name', 'email', 'message');
                setTouched({});
                setClientErrors({});
            },
        });
    };

    const fieldError = (field: Field) => form.errors[field] || (touched[field] ? clientErrors[field] : undefined);
    const fieldValid = (field: Field) => touched[field] && !fieldError(field) && form.data[field].trim().length > 0;

    return (
        <form onSubmit={submit} noValidate>
            <div className="space-y-5">
                <div>
                    <label htmlFor="contact-name" className="block font-mono text-[10px] uppercase tracking-[0.25em] text-foreground/55">
                        Name
                    </label>
                    <div className="relative">
                        <input
                            id="contact-name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            value={form.data.name}
                            onChange={(e) => handleChange('name', e.target.value)}
                            onBlur={() => handleBlur('name')}
                            placeholder="Your name"
                            aria-invalid={!!fieldError('name')}
                            className={`mt-2 w-full border-b bg-transparent py-2.5 pr-7 text-sm text-foreground placeholder:text-foreground/35 transition-colors duration-300 focus:outline-none ${
                                fieldError('name') ? 'border-red-500/70 focus:border-red-500' : 'border-border focus:border-foreground/50'
                            }`}
                        />
                        {fieldValid('name') && <CheckCircle2 className="absolute right-1 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500" />}
                    </div>
                    <AnimatePresence>
                        {fieldError('name') && (
                            <motion.p
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-1 text-xs text-red-500"
                            >
                                {fieldError('name')}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </div>

                <div>
                    <label htmlFor="contact-email" className="block font-mono text-[10px] uppercase tracking-[0.25em] text-foreground/55">
                        Email
                    </label>
                    <div className="relative">
                        <input
                            id="contact-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={form.data.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            onBlur={() => handleBlur('email')}
                            placeholder="you@example.com"
                            aria-invalid={!!fieldError('email')}
                            className={`mt-2 w-full border-b bg-transparent py-2.5 pr-7 text-sm text-foreground placeholder:text-foreground/35 transition-colors duration-300 focus:outline-none ${
                                fieldError('email') ? 'border-red-500/70 focus:border-red-500' : 'border-border focus:border-foreground/50'
                            }`}
                        />
                        {fieldValid('email') && <CheckCircle2 className="absolute right-1 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500" />}
                    </div>
                    <AnimatePresence>
                        {fieldError('email') && (
                            <motion.p
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-1 text-xs text-red-500"
                            >
                                {fieldError('email')}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </div>

                <div>
                    <label htmlFor="contact-message" className="block font-mono text-[10px] uppercase tracking-[0.25em] text-foreground/55">
                        Message
                    </label>
                    <div className="relative">
                        <textarea
                            id="contact-message"
                            name="message"
                            rows={4}
                            value={form.data.message}
                            onChange={(e) => handleChange('message', e.target.value)}
                            onBlur={() => handleBlur('message')}
                            placeholder="Tell me about your project..."
                            aria-invalid={!!fieldError('message')}
                            className={`mt-2 w-full resize-none border-b bg-transparent py-2.5 text-sm text-foreground placeholder:text-foreground/35 transition-colors duration-300 focus:outline-none ${
                                fieldError('message') ? 'border-red-500/70 focus:border-red-500' : 'border-border focus:border-foreground/50'
                            }`}
                        />
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2">
                        <AnimatePresence>
                            {fieldError('message') && (
                                <motion.p
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="text-xs text-red-500"
                                >
                                    {fieldError('message')}
                                </motion.p>
                            )}
                        </AnimatePresence>
                        <span className="ml-auto font-mono text-[10px] text-foreground/35">{form.data.message.trim().length}/20 min</span>
                    </div>
                </div>

                <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-company">Company</label>
                    <input
                        id="contact-company"
                        name="company"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.data.company}
                        onChange={(e) => form.setData('company', e.target.value)}
                    />
                </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
                <MagneticButton
                    type="submit"
                    disabled={form.processing}
                    className="btn-shine group inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[10px] font-mono uppercase tracking-[0.24em] text-foreground/70 transition-colors hover:border-foreground/40 hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {form.processing ? (
                        <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Sending...</span>
                        </>
                    ) : (
                        <>
                            <span>Send message</span>
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </>
                    )}
                </MagneticButton>

                <AnimatePresence mode="wait">
                    {feedback && (
                        <motion.div
                            key={feedback.text}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -6 }}
                            transition={{ duration: 0.25 }}
                            role="status"
                            aria-live="polite"
                            className={`flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.18em] ${
                                feedback.type === 'success'
                                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                                    : 'border-red-500/30 bg-red-500/10 text-red-500'
                            }`}
                        >
                            {feedback.type === 'success' ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                            ) : (
                                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span>{feedback.text}</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </form>
    );
}
