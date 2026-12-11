import { Mail } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useContent } from '@/cms/content';
import { useSocialLinks } from '@/components/site/social-links';
import { trackEvent } from '@/lib/analytics';

export function SocialRail() {
    const { profile } = useContent();
    const socials = useSocialLinks();
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const update = () => {
            el.classList.toggle('is-visible', window.scrollY > 300);
        };

        window.addEventListener('scroll', update, { passive: true });
        update();

        return () => window.removeEventListener('scroll', update);
    }, []);

    const linkClass =
        'flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground/55 transition-all hover:border-foreground/40 hover:bg-muted hover:text-foreground';

    return (
        <div ref={ref} id="social-rail" className="fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-4 xl:flex">
            {socials.map(({ id, label, href, Icon }) => (
                <a key={id} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={linkClass}
                    onClick={() => trackEvent('social_link_click', { platform: id })}>
                    <Icon className="text-xl" />
                </a>
            ))}
            <a href={`mailto:${profile.email}`} aria-label="Email" className={linkClass}
                onClick={() => trackEvent('social_link_click', { platform: 'email' })}>
                <Mail className="h-5 w-5" />
            </a>
        </div>
    );
}
