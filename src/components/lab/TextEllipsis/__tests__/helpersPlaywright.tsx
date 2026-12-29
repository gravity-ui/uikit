import * as React from 'react';

import {File} from '@gravity-ui/icons';

import {Icon} from '../../../Icon';
import {Label} from '../../../Label';
import {TextEllipsis} from '../TextEllipsis';
import type {TextEllipsisPosition} from '../types';

const POSITIONS: TextEllipsisPosition[] = ['start', 'center', 'end'];
const ALIGNMENTS = ['start', 'end'] as const;

const boxStyle: React.CSSProperties = {outline: '1px dashed var(--g-color-line-generic)'};

interface TextEllipsisGridProps {
    dir: 'ltr' | 'rtl';
    text: string;
    width: number;
}

/** Every position with `text-align: start` and `end`; each box is `<position>-<alignment>`. */
export function TextEllipsisGrid({dir, text, width}: TextEllipsisGridProps) {
    return (
        <div dir={dir} style={{display: 'flex', flexDirection: 'column', gap: 8, padding: 8}}>
            {POSITIONS.map((position) =>
                ALIGNMENTS.map((alignment) => (
                    <div
                        key={`${position}-${alignment}`}
                        data-qa={`${position}-${alignment}`}
                        style={{...boxStyle, width, textAlign: alignment}}
                    >
                        <TextEllipsis position={position}>{text}</TextEllipsis>
                    </div>
                )),
            )}
        </div>
    );
}

/** A row of an icon, the text and a badge; the text takes the space left. */
export function TextEllipsisFlexRow({text, width}: {text: string; width: number}) {
    return (
        <div style={{padding: 8}}>
            <div
                data-qa="row"
                style={{...boxStyle, display: 'flex', alignItems: 'center', gap: 8, width}}
            >
                <Icon data={File} size={16} />
                <TextEllipsis qa="text" position="center">
                    {text}
                </TextEllipsis>
                <Label qa="badge" size="xs">
                    new
                </Label>
            </div>
        </div>
    );
}
