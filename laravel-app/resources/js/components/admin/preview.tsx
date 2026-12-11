import { Monitor, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Value } from './fields';
import { Button } from './ui';

/** The real page in a frame, showing edits before they are published. */
export function Preview({ path, section, value }: { path: string; section: string; value: Value }) {
    const frameRef = useRef<HTMLIFrameElement>(null);
    const boxRef = useRef<HTMLDivElement>(null);
    const [phone, setPhone] = useState(false);
    const [box, setBox] = useState({ w: 0, h: 0 });
    const [ready, setReady] = useState(false);
    const latest = useRef(value);
    const first = useRef(value);
    const sent = useRef(false);
    latest.current = value;

    const [page, hash] = path.split('#');
    const src = `${page}?cms-preview=1${hash ? `#${hash}` : ''}`;

    useEffect(() => {
        const onMessage = (e: MessageEvent) => {
            if (e.origin === window.location.origin && e.source === frameRef.current?.contentWindow && e.data?.type === 'cms-preview-ready') setReady(true);
        };
        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, []);

    useEffect(() => {
        // Nothing to send until the first edit: the page already shows the saved content.
        if (!ready || (!sent.current && value === first.current)) return;
        sent.current = true;
        const timer = setTimeout(() => {
            frameRef.current?.contentWindow?.postMessage({ type: 'cms-preview', section, value: latest.current }, window.location.origin);
        }, 500);
        return () => clearTimeout(timer);
    }, [ready, section, value]);

    useEffect(() => {
        const el = boxRef.current!;
        const observer = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const width = phone ? 390 : 1280;
    const scale = Math.min(1, box.w / width) || 1;

    return (
        <div className="flex h-full min-w-0 flex-1 flex-col bg-foreground/5">
            <div className="flex h-14 shrink-0 items-center justify-between px-4">
                <p className="text-sm text-foreground/70">Preview</p>
                <div className="flex gap-1">
                    <Button variant="ghost" className={phone ? 'w-10 px-0' : 'w-10 bg-foreground/10 px-0'} aria-pressed={!phone} aria-label="Desktop preview" onClick={() => setPhone(false)}>
                        <Monitor className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" className={phone ? 'w-10 bg-foreground/10 px-0' : 'w-10 px-0'} aria-pressed={phone} aria-label="Phone preview" onClick={() => setPhone(true)}>
                        <Smartphone className="h-4 w-4" />
                    </Button>
                </div>
            </div>
            <div ref={boxRef} className="relative min-h-0 flex-1 overflow-hidden">
                <iframe
                    ref={frameRef}
                    src={src}
                    title="Page preview"
                    className="absolute top-0 border-0 bg-background"
                    style={{ width, height: box.h / scale, left: Math.max(0, (box.w - width * scale) / 2), transform: `scale(${scale})`, transformOrigin: '0 0' }}
                />
            </div>
        </div>
    );
}
