import type * as React from 'react';

import type {DOMProps, QAProps} from '../../types';

/** Where the ellipsis replaces the text: at its logical start, in the center, or at its logical end. */
export type TextEllipsisPosition = 'start' | 'center' | 'end';

export interface TextEllipsisProps extends DOMProps, QAProps {
    /** The text to show on one line. */
    children: string;
    /** The root element's id. */
    id?: string;
    /** Where the ellipsis replaces the text. `'end'` by default. */
    position?: TextEllipsisPosition;
}

export interface UseTextEllipsisOptions {
    /** Code units at the end that are removed last (a cluster they cut into is kept whole). */
    keepEnd?: number;
    /** Code units at the start that are removed last (a cluster they cut into is kept whole). */
    keepStart?: number;
    /** Where the ellipsis replaces the text between the kept parts. `'end'` by default. */
    position?: TextEllipsisPosition;
    /** The full text. */
    text: string;
}

/** What `getRootProps` accepts: the root element's props, `ref` included. */
export type TextEllipsisRootProps = React.HTMLAttributes<HTMLElement> & {
    ref?: React.Ref<HTMLElement>;
};

export interface UseTextEllipsisResult {
    /** Props of the element with the full text: transparent, measured, read by screen readers and selected. */
    getFullTextProps: () => {children: React.ReactNode; className: string};
    /** Props of the root element: `className` is merged with the hook's class, `ref` with the hook's ref. */
    getRootProps: <P extends TextEllipsisRootProps = TextEllipsisRootProps>(
        props?: P,
    ) => Omit<P, 'className' | 'ref'> & {className: string; ref: React.RefCallback<HTMLElement>};
    /** Props of the element with the visible string, drawn over the full text and hidden from screen readers. */
    getVisibleTextProps: () => {'aria-hidden': true; children: React.ReactNode; className: string};
    /** Whether part of the text is replaced by the ellipsis. */
    truncated: boolean;
    /** The visible string; the full text until it is measured. */
    visibleText: string;
}
