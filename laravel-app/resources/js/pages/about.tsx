import { ArrowUpRight } from 'lucide-react';
import { KiooTechSection } from '@/components/site/kiootech-section';
import { FramedPhoto } from '@/components/site/photo';
import { ProblemSolverSection } from '@/components/site/problem-solver-section';
import { Reveal } from '@/components/site/reveal';
import { SiteFooter } from '@/components/site/site-footer';
import { SplitHeading } from '@/components/site/split-heading';
import { lines, useContent } from '@/cms/content';
import { useSocialLinks } from '@/components/site/social-links';
import SiteLayout from '@/layouts/site-layout';
import { SITE_BASE } from '@/lib/utils';

const SECTION = 'border-t border-border px-4 py-16 sm:px-6 sm:py-20 md:px-10 md:py-24 lg:px-14 xl:px-20';
const EYEBROW = 'font-mono text-[10px] uppercase tracking-[0.3em] text-foreground/55 sm:text-xs';
const H2 = 'mt-4 font-display text-[clamp(1.75rem,5vw,3.5rem)] font-black uppercase leading-[0.95] tracking-tight';
const PILL =
    'btn-shine inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.24em] text-foreground/70 hover:border-foreground/40 hover:bg-muted hover:text-foreground';

export default function About() {
    const { profile, about, resume, projects } = useContent();
    const { biography, expertise, gallery } = about;
    const experience = resume.experience;
    const featuredProjects = projects.items.filter((project) => project.onHome);
    const profileLinks = useSocialLinks();
    const facts = [
        { label: 'Name', value: profile.name },
        { label: 'Roles', value: profile.role },
        { label: 'Company', value: profile.company },
        { label: 'Location', value: profile.location },
        { label: 'Languages', value: profile.languages.join(', ') },
    ].filter((fact) => fact.value);

    return (
        <SiteLayout title="About Waziri Kunambi">
            <section className="px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-20 md:px-10 md:pb-24 lg:px-14 xl:px-20">
                <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
                    <div className="lg:col-span-5">
                        <FramedPhoto name="profile" src={about.photo} priority sizes="(min-width: 1024px) 40vw, 92vw" frameClassName="aspect-square" />
                        <dl className="mt-6 divide-y divide-border border-y border-border">
                            {facts.map((fact) => (
                                <div key={fact.label} className="grid grid-cols-3 gap-4 py-3">
                                    <dt className="font-mono text-[10px] uppercase leading-5 tracking-[0.2em] text-foreground/55">{fact.label}</dt>
                                    <dd className="col-span-2 text-sm text-foreground/80">{fact.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>

                    <div className="lg:col-span-7">
                        <span className={EYEBROW}>About</span>
                        <SplitHeading
                            as="h1"
                            lines={lines(about.heading)}
                            className="mt-4 font-display text-[clamp(2.6rem,8vw,6.5rem)] font-black uppercase leading-[0.9] tracking-tight"
                        />
                        <p className="mt-4 font-mono text-xs uppercase tracking-[0.2em] text-foreground/60 sm:text-sm">
                            {profile.role}
                        </p>
                        <div className="mt-8 max-w-2xl space-y-5">
                            {biography.map((paragraph, i) => (
                                <p
                                    key={paragraph}
                                    className={i === 0 ? 'text-base leading-relaxed text-foreground/85 sm:text-lg' : 'text-sm leading-relaxed text-foreground/65 sm:text-base'}
                                >
                                    {paragraph}
                                </p>
                            ))}
                        </div>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <a href={`${SITE_BASE}contact`} className={PILL}>
                                Contact Waziri
                            </a>
                            <a href={`${SITE_BASE}resume`} className={PILL}>
                                View resume
                            </a>
                        </div>
                        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
                            {profileLinks.map((profile) => (
                                <a
                                    key={profile.href}
                                    href={profile.href}
                                    target="_blank"
                                    rel="me noopener"
                                    className="inline-flex items-center gap-1.5 text-sm text-foreground/65 underline-offset-4 hover:text-foreground hover:underline"
                                >
                                    {profile.label}
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <ProblemSolverSection />

            <section className={SECTION}>
                <Reveal>
                    <span className={EYEBROW}>What I do</span>
                    <SplitHeading as="h2" lines={['Expertise']} className={H2} />
                </Reveal>
                <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
                    {expertise.map((item) => (
                        <Reveal key={item.title} className="border-t border-foreground/30 pt-5">
                            <h3 className="text-lg font-black uppercase leading-tight tracking-tight">{item.title}</h3>
                            <p className="mt-3 text-sm leading-relaxed text-foreground/65 sm:text-base">{item.text}</p>
                        </Reveal>
                    ))}
                </div>
            </section>

            <KiooTechSection detailed />

            <section className={SECTION}>
                <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
                    <Reveal>
                        <span className={EYEBROW}>Career</span>
                        <SplitHeading as="h2" lines={['Experience']} className={H2} />
                        <ul className="mt-8 divide-y divide-border border-y border-border">
                            {experience.slice(0, 5).map((entry) => (
                                <li key={entry.company + entry.title} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
                                    <div>
                                        <h3 className="text-sm font-bold sm:text-base">{entry.title}</h3>
                                        <p className="text-sm text-foreground/60">{entry.company}</p>
                                    </div>
                                    <span className="text-xs tabular-nums text-foreground/55">{entry.period}</span>
                                </li>
                            ))}
                        </ul>
                        <a href={`${SITE_BASE}resume`} className={`${PILL} mt-6`}>
                            Full resume
                        </a>
                    </Reveal>

                    <Reveal>
                        <span className={EYEBROW}>Selected work</span>
                        <SplitHeading as="h2" lines={['Projects']} className={H2} />
                        <ul className="mt-8 divide-y divide-border border-y border-border">
                            {featuredProjects.map((project) => (
                                <li key={project.slug} className="py-4">
                                    <h3 className="text-sm font-bold sm:text-base">
                                        <a href={`${SITE_BASE}projects#${project.slug}`} className="underline-offset-4 hover:underline">
                                            {project.title}
                                        </a>
                                    </h3>
                                    <p className="mt-1 text-sm leading-relaxed text-foreground/60">{project.description}</p>
                                </li>
                            ))}
                        </ul>
                        <a href={`${SITE_BASE}projects`} className={`${PILL} mt-6`}>
                            All projects
                        </a>
                    </Reveal>
                </div>
            </section>

            {gallery.photos.length > 0 && (
            <section className={SECTION}>
                <Reveal>
                    <span className={EYEBROW}>Photos</span>
                    <SplitHeading as="h2" lines={lines(gallery.heading)} className={H2} />
                    <p className="mt-4 max-w-xl text-sm leading-relaxed text-foreground/65 sm:text-base">{gallery.caption}</p>
                </Reveal>
                <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {gallery.photos.map((photo, i) => (
                        <FramedPhoto
                            key={i}
                            src={photo.image}
                            alt={photo.alt}
                            sizes="(min-width: 1024px) 45vw, 92vw"
                            frameClassName={i % 3 === 0 ? 'aspect-video sm:col-span-2 lg:aspect-auto lg:h-96' : 'h-96'}
                        />
                    ))}
                </div>
            </section>
            )}

            <SiteFooter />
        </SiteLayout>
    );
}
