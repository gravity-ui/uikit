import * as React from 'react';

import {TextInput} from '../../TextInput';
import type {TextAreaProps} from '../TextArea';
import {TextArea} from '../TextArea';

const sizes = ['s', 'm', 'l', 'xl'] as const;
const views = ['normal', 'clear'] as const;
const directions = ['ltr', 'rtl'] as const;
const longValue = 'A long value that must wrap before the error icon and the clear button. '.repeat(
    8,
);

export function InsideErrorLayoutCases({
    hasClear,
    scrollbar,
}: {
    hasClear: boolean;
    scrollbar: 'hidden' | 'classic';
}) {
    return (
        <div className="text-area-error-layout" style={{width: 260}}>
            <style>{`.text-area-error-layout textarea::-webkit-scrollbar {width: ${scrollbar === 'classic' ? 12 : 0}px;}`}</style>
            {sizes.flatMap((size) =>
                views.flatMap((view) =>
                    directions.map((dir) => (
                        <div key={`${size}-${view}-${dir}`} data-qa="layout-case" dir={dir}>
                            <div>{`${size} / ${view} / ${dir}`}</div>
                            <TextArea
                                size={size}
                                view={view}
                                rows={2}
                                value="Text"
                                hasClear={hasClear}
                                errorPlacement="inside"
                                errorMessage="Test error message"
                                validationState="invalid"
                            />
                            <TextArea
                                size={size}
                                view={view}
                                rows={2}
                                value={longValue}
                                hasClear={hasClear}
                                errorPlacement="inside"
                                errorMessage="Test error message"
                                validationState="invalid"
                            />
                        </div>
                    )),
                ),
            )}
        </div>
    );
}

export function ErrorIconComparison({size, hasClear}: Pick<TextAreaProps, 'size' | 'hasClear'>) {
    const props = {
        size,
        hasClear,
        value: 'Text',
        errorPlacement: 'inside',
        errorMessage: 'Test error message',
        validationState: 'invalid',
    } as const;

    return (
        <div style={{width: 260}}>
            <TextArea {...props} rows={1} />
            <TextInput {...props} />
        </div>
    );
}

export function ResizableInsideError() {
    const [narrow, setNarrow] = React.useState(false);

    return (
        <div className="text-area-error-resize" style={{width: narrow ? 160 : 600}}>
            <style>{'.text-area-error-resize textarea::-webkit-scrollbar {width: 12px;}'}</style>
            <button onClick={() => setNarrow((value) => !value)}>Toggle width</button>
            <TextArea
                rows={2}
                value="A long value that wraps when the container becomes narrower."
                errorPlacement="inside"
                errorMessage="Test error message"
                validationState="invalid"
            />
        </div>
    );
}
