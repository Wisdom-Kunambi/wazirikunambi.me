import { Fragment } from 'react';
import { lines } from '@/cms/content';

/** Multi-line CMS text with its line breaks. */
export function Lines({ text }: { text: string }) {
    return lines(text).map((line, i) => (
        <Fragment key={i}>
            {i > 0 && (
                <>
                    {' '}
                    <br />
                </>
            )}
            {line}
        </Fragment>
    ));
}
