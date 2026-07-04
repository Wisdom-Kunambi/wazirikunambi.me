import { useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

const THRESHOLDS = [25, 50, 75, 100];

export function useScrollDepthTracking() {
    useEffect(() => {
        const reached = new Set<number>();

        const onScroll = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (docHeight <= 0) return;

            const percent = (scrollTop / docHeight) * 100;

            for (const threshold of THRESHOLDS) {
                if (percent >= threshold && !reached.has(threshold)) {
                    reached.add(threshold);
                    trackEvent('scroll_depth', { percent: threshold, page_path: window.location.pathname });
                }
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        return () => window.removeEventListener('scroll', onScroll);
    }, []);
}
