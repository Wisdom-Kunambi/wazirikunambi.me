import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/site/reveal';
import { SplitHeading } from '@/components/site/split-heading';
import { kiootech } from '@/data/site';
import { trackEvent } from '@/lib/analytics';

export function KiooTechSection() {
    return (
        <section id="kiootech" className="border-t border-border px-4 py-16 sm:px-6 sm:py-20 md:px-10 md:py-24 lg:px-14 xl:px-20">
            <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-16">
                <div className="lg:col-span-6">
                    <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-foreground/55 sm:text-xs">Founder &amp; CTO</span>
                    <SplitHeading
                        as="h2"
                        lines={['KiooTech']}
                        className="mt-4 font-display text-[clamp(2rem,5vw,4rem)] font-black uppercase leading-[0.95] tracking-tight"
                    />
                </div>
                <div className="lg:col-span-6">
                    <p className="max-w-xl text-sm leading-relaxed text-foreground/70 sm:text-base md:text-lg">{kiootech.description}</p>
                    <a
                        href={kiootech.url}
                        target="_blank"
                        rel="noopener"
                        onClick={() => trackEvent('external_link_click', { label: 'kiootech' })}
                        className="btn-shine mt-6 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.24em] text-foreground/70 hover:border-foreground/40 hover:bg-muted hover:text-foreground"
                    >
                        <span>Visit KiooTech</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                </div>
            </Reveal>
        </section>
    );
}
