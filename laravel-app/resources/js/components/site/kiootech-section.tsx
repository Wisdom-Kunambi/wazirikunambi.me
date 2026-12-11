import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/site/reveal';
import { SplitHeading } from '@/components/site/split-heading';
import { useContent } from '@/cms/content';
import { trackEvent } from '@/lib/analytics';

const LABEL = 'font-mono text-[10px] uppercase tracking-[0.24em] text-foreground/60 sm:text-xs';

interface KiooTechSectionProps {
    /** Also show the four ideas behind the company (About page). */
    detailed?: boolean;
}

export function KiooTechSection({ detailed = false }: KiooTechSectionProps) {
    const { kiootech } = useContent();
    return (
        <section id="kiootech" className="border-t border-border px-4 py-16 sm:px-6 sm:py-20 md:px-10 md:py-24 lg:px-14 xl:px-20">
            <Reveal className="grid gap-8 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-6">
                    <span className={LABEL}>Founder &amp; CTO</span>
                    <SplitHeading
                        as="h2"
                        lines={['KiooTech']}
                        className="mt-4 font-display text-[clamp(2rem,5vw,4rem)] font-black uppercase leading-[0.95] tracking-tight"
                    />
                    <p className="mt-4 text-base font-bold sm:text-lg">{kiootech.tagline}</p>
                </div>
                <div className="lg:col-span-6">
                    <p className="max-w-xl text-sm leading-relaxed text-foreground/75 sm:text-base md:text-lg">{kiootech.description}</p>
                    <ul className="mt-6 flex flex-wrap gap-2" aria-label="KiooTech services">
                        {kiootech.services.map((service) => (
                            <li key={service} className="rounded-full bg-muted px-3 py-1.5 text-xs text-foreground/80">
                                {service}
                            </li>
                        ))}
                    </ul>
                    <a
                        href={kiootech.url}
                        target="_blank"
                        rel="noopener"
                        onClick={() => trackEvent('external_link_click', { label: 'kiootech' })}
                        className="btn-shine mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-foreground/80 hover:border-foreground/40 hover:bg-muted hover:text-foreground"
                    >
                        <span>Visit KiooTech</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </a>
                </div>
            </Reveal>

            {detailed && (
                <div className="mt-14">
                    <Reveal>
                        <h3 className="max-w-3xl text-xl font-black leading-tight tracking-tight sm:text-2xl">{kiootech.belief}</h3>
                    </Reveal>
                    <div className="mt-8 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
                        {kiootech.ideas.map((idea) => (
                            <article key={idea.title} className="bg-background p-6 sm:p-8">
                                <Reveal>
                                    <p className={LABEL}>{idea.label}</p>
                                    <h4 className="mt-4 text-lg font-black uppercase tracking-tight sm:text-xl">{idea.title}</h4>
                                    <p className="mt-3 text-sm leading-relaxed text-foreground/70 sm:text-base">{idea.text}</p>
                                </Reveal>
                            </article>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
