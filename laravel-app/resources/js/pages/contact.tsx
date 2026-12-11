import { Mail, MapPin, Phone } from 'lucide-react';
import { FaGithub, FaInstagram, FaLinkedin, FaTwitter, FaWhatsapp } from 'react-icons/fa';
import { ContactForm } from '@/components/site/contact-form';
import { SiteFooter } from '@/components/site/site-footer';
import { SplitHeading } from '@/components/site/split-heading';
import { location, phone, socialLinks } from '@/data/site';
import SiteLayout from '@/layouts/site-layout';
import { trackEvent } from '@/lib/analytics';

const channels = [
    { label: 'Email', value: socialLinks.email, href: `mailto:${socialLinks.email}`, Icon: Mail },
    { label: 'Phone', value: phone.display, href: `tel:${phone.e164}`, Icon: Phone },
    { label: 'WhatsApp', value: 'Send a message', href: `https://wa.me/${phone.e164.slice(1)}`, Icon: FaWhatsapp },
    { label: 'Location', value: location, href: null, Icon: MapPin },
];

const profiles = [
    { label: 'LinkedIn', href: socialLinks.linkedin, Icon: FaLinkedin },
    { label: 'GitHub', href: socialLinks.github, Icon: FaGithub },
    { label: 'Instagram', href: socialLinks.instagram, Icon: FaInstagram },
    { label: 'X / Twitter', href: socialLinks.twitter, Icon: FaTwitter },
];

export default function Contact() {
    return (
        <SiteLayout title="Contact Waziri Kunambi">
            <section className="px-4 pt-28 pb-20 sm:px-6 sm:pt-32 md:px-10 lg:px-14 xl:px-20">
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-foreground/55 sm:text-xs">Contact</span>
                <SplitHeading
                    as="h1"
                    lines={['Contact', 'Waziri Kunambi']}
                    className="mt-4 font-display text-[clamp(2.2rem,7vw,5.5rem)] font-black uppercase leading-[0.92] tracking-tight"
                />
                <p className="mt-6 max-w-xl text-sm leading-relaxed text-foreground/65 sm:text-base">
                    Have a web app to build, an AI integration to ship, or an idea to discuss? Reach me directly, or send a message here and I&apos;ll
                    get back to you shortly.
                </p>

                <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-20">
                    <div>
                        <ul className="divide-y divide-border border-y border-border">
                            {channels.map(({ label, value, href, Icon }) => (
                                <li key={label} className="flex items-center gap-4 py-4">
                                    <Icon className="h-5 w-5 shrink-0 text-foreground/55" aria-hidden />
                                    <div className="min-w-0">
                                        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-foreground/55">{label}</div>
                                        {href ? (
                                            <a
                                                href={href}
                                                onClick={() => trackEvent('contact_link_click', { channel: label.toLowerCase() })}
                                                className="text-sm break-words text-foreground/85 underline-offset-4 hover:underline sm:text-base"
                                            >
                                                {value}
                                            </a>
                                        ) : (
                                            <span className="text-sm text-foreground/85 sm:text-base">{value}</span>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-6 flex gap-3">
                            {profiles.map(({ label, href, Icon }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="me noopener"
                                    aria-label={label}
                                    className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-muted/30 text-foreground/60 transition-colors hover:border-transparent hover:bg-foreground hover:text-background"
                                >
                                    <Icon />
                                </a>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h2 className="mb-6 text-xl font-black uppercase tracking-tight">Send a message</h2>
                        <ContactForm />
                    </div>
                </div>
            </section>

            <SiteFooter />
        </SiteLayout>
    );
}
