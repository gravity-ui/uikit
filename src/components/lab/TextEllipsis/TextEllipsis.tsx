'use client';

import * as React from 'react';

import type {TextEllipsisProps} from './types';
import {useTextEllipsis} from './useTextEllipsis';

/** One line of text, truncated at its start, center or end; anything more goes through `useTextEllipsis`. */
export const TextEllipsis = React.forwardRef<HTMLSpanElement, TextEllipsisProps>(
    function TextEllipsis({children, className, id, position, qa, style}, ref) {
        const {getFullTextProps, getRootProps, getVisibleTextProps} = useTextEllipsis({
            position,
            text: children,
        });

        return (
            <span {...getRootProps({className, 'data-qa': qa, id, ref, style})}>
                <span {...getFullTextProps()} />
                <span {...getVisibleTextProps()} />
            </span>
        );
    },
);
