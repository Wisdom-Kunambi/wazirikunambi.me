import { asset } from '@/cms/content';
import { SITE_BASE } from '@/lib/utils';

const DIR = `${SITE_BASE}assets/img/waziri/`;

/** Optimized photos of Waziri. Each has a .jpg plus one .webp per width. */
const PHOTOS = {
    portrait: {
        file: 'waziri-kunambi-portrait',
        width: 1234,
        height: 704,
        widths: [640, 1234],
        alt: 'Portrait of Waziri Kunambi, Software Engineer and AI Engineer',
    },
    profile: {
        file: 'waziri-kunambi-profile',
        width: 1200,
        height: 1200,
        widths: [400, 800, 1200],
        alt: 'Waziri Kunambi, Software Engineer and AI Engineer based in Dar es Salaam, Tanzania',
    },
    event: {
        file: 'waziri-kunambi-ai-engineer-dar-es-salaam',
        width: 1600,
        height: 900,
        widths: [800, 1600],
        alt: 'Waziri Kunambi standing in front of the Cyber Premier League backdrop',
    },
    thumbsUp: {
        file: 'waziri-kunambi-tech-event',
        width: 1200,
        height: 1200,
        widths: [600, 1200],
        alt: 'Waziri Kunambi giving a thumbs up at the Cyber Premier League event',
    },
    pointing: {
        file: 'waziri-kunambi-cyber-premier-league',
        width: 1200,
        height: 1500,
        widths: [600, 1200],
        alt: 'Waziri Kunambi pointing at the Cyber Premier League event banner',
    },
} as const;

interface PhotoProps {
    /** Built-in photo, optimized in several sizes. */
    name?: keyof typeof PHOTOS;
    /** Photo chosen in the admin; used instead of the built-in one. */
    src?: string;
    alt?: string;
    sizes: string;
    className?: string;
    /** Above the fold: load immediately instead of lazily. */
    priority?: boolean;
}

export function Photo({ name, src, alt, sizes, className, priority = false }: PhotoProps) {
    // A built-in photo picked by its address still gets its optimized sizes.
    const builtIn = src ? Object.values(PHOTOS).find((p) => src === `/assets/img/waziri/${p.file}.jpg`) : name && PHOTOS[name];

    if (!builtIn) {
        return src ? (
            <img src={asset(src)} alt={alt ?? ''} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" className={className} />
        ) : null;
    }
    const photo = builtIn;

    return (
        <picture>
            <source type="image/webp" srcSet={photo.widths.map((w) => `${DIR}${photo.file}-${w}.webp ${w}w`).join(', ')} sizes={sizes} />
            <img
                src={`${DIR}${photo.file}.jpg`}
                alt={alt || photo.alt}
                width={photo.width}
                height={photo.height}
                loading={priority ? 'eager' : 'lazy'}
                fetchPriority={priority ? 'high' : undefined}
                decoding="async"
                className={className}
            />
        </picture>
    );
}

/** Photo inside the site's bordered frame with corner accents. */
export function FramedPhoto({ frameClassName, ...photo }: PhotoProps & { frameClassName?: string }) {
    return (
        <div className={`corner-accents group overflow-hidden rounded-sm border border-border bg-muted/40 ${frameClassName ?? ''}`}>
            <Photo
                {...photo}
                className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] ${photo.className ?? ''}`}
            />
            <span className="corner-tl" />
            <span className="corner-tr" />
            <span className="corner-bl" />
            <span className="corner-br" />
        </div>
    );
}
