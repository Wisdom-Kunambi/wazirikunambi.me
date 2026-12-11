import { ArrowUpRight } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { Reveal } from '@/components/site/reveal';
import { SplitHeading } from '@/components/site/split-heading';
import { lines, useContent, whatsappHref } from '@/cms/content';
import { trackEvent } from '@/lib/analytics';
import { SITE_BASE } from '@/lib/utils';

const LABEL = 'font-mono text-[10px] uppercase tracking-[0.24em] text-foreground/60 sm:text-xs';
const BUTTON =
    'btn-shine inline-flex min-h-11 items-center gap-2 rounded-full border px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em]';

export function ProblemSolverSection() {
    const { about, profile } = useContent();
    const problemSolver = about.problem;
    return (
        <section id="problem-solver" className="border-t border-border px-4 py-16 sm:px-6 sm:py-20 md:px-10 md:py-24 lg:px-14 xl:px-20">
            <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-16">
                <div className="lg:col-span-7">
                    <span className={LABEL}>Problem solver</span>
                    <SplitHeading
                        as="h2"
                        lines={lines(problemSolver.headline)}
                        className="mt-4 font-display text-[clamp(1.5rem,3.5vw,3.25rem)] font-black uppercase leading-[0.98] tracking-tight"
                    />
                </div>
                <p className="max-w-xl text-base leading-relaxed text-foreground/75 sm:text-lg lg:col-span-5">{problemSolver.intro}</p>
            </Reveal>

            <Reveal className="mt-14">
                <h3 className="sr-only">How Waziri works</h3>
                <ol className="grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-3">
                    {problemSolver.steps.map((step, i) => (
                        <li key={step.title} className="bg-background p-6 sm:p-8">
                            <span className={LABEL} aria-hidden>
                                0{i + 1}
                            </span>
                            <h4 className="mt-6 text-xl font-black uppercase tracking-tight sm:text-2xl">{step.title}</h4>
                            <p className="mt-3 text-sm leading-relaxed text-foreground/70 sm:text-base">{step.text}</p>
                        </li>
                    ))}
                </ol>
            </Reveal>

            <div className="mt-16">
                <Reveal>
                    <h3 className="text-xl font-black uppercase tracking-tight sm:text-2xl">{problemSolver.areasTitle}</h3>
                </Reveal>
                <div className="mt-6 border-b border-border">
                    {problemSolver.areas.map((area) => (
                        <Reveal key={area.title} className="grid gap-4 border-t border-border py-6 sm:py-8 md:grid-cols-12 md:gap-8">
                            <h4 className="text-lg font-black uppercase tracking-tight md:col-span-3">{area.title}</h4>
                            <div className="md:col-span-4">
                                <p className={LABEL}>The challenge</p>
                                <p className="mt-2 text-sm leading-relaxed text-foreground/65 sm:text-base">{area.challenge}</p>
                            </div>
                            <div className="md:col-span-5">
                                <p className={LABEL}>The solution</p>
                                <p className="mt-2 text-sm leading-relaxed text-foreground/90 sm:text-base">{area.solution}</p>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </div>

            <Reveal className="mt-12 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <p className="text-lg font-bold sm:text-xl">{problemSolver.ctaTitle}</p>
                    <p className="mt-1 text-sm text-foreground/70">{problemSolver.ctaText}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <a
                        href={`${SITE_BASE}contact`}
                        onClick={() => trackEvent('cta_click', { label: 'start_project' })}
                        className={`${BUTTON} border-foreground bg-foreground text-background hover:bg-foreground/85`}
                    >
                        Start your project
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </a>
                    <a
                        href={whatsappHref(profile.whatsapp)}
                        target="_blank"
                        rel="noopener"
                        onClick={() => trackEvent('contact_link_click', { channel: 'whatsapp' })}
                        className={`${BUTTON} border-border text-foreground/80 hover:border-foreground/40 hover:bg-muted hover:text-foreground`}
                    >
                        <FaWhatsapp className="h-4 w-4" aria-hidden />
                        WhatsApp
                    </a>
                </div>
            </Reveal>
        </section>
    );
}
