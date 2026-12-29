/*
 * @jest-environment node
 */
import {renderToString} from 'react-dom/server';

import {TextEllipsis} from '../TextEllipsis';

const PATH = 'path/to/some/deeply/nested/folder/file-name.tsx';

describe('TextEllipsis: server rendering', () => {
    test.each(['start', 'center', 'end'] as const)(
        'renders the full text, truncated by CSS, at the %s',
        (position) => {
            // The server markup: the name is the one lint expects of a render result
            const view = renderToString(
                <TextEllipsis position={position} qa="text">
                    {PATH}
                </TextEllipsis>,
            );

            expect(view).toContain('data-qa="text" class="g-text-ellipsis"');
            expect(view).toContain(`<span class="g-text-ellipsis__full"><bdi>${PATH}</bdi>`);
            expect(view).toContain(
                `<span aria-hidden="true" class="g-text-ellipsis__visible"><bdi>${PATH}</bdi>`,
            );
            expect(view).not.toContain('g-text-ellipsis_measured');
        },
    );
});
