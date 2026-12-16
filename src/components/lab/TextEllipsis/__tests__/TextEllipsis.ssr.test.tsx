/*
 * @jest-environment node
 */
import {renderToString} from 'react-dom/server';

import {TextEllipsis} from '../TextEllipsis';

// The result is server markup, not a Testing Library render result.
/* eslint-disable testing-library/render-result-naming-convention */

const PATH = 'path/to/some/deeply/nested/folder/file-name.tsx';

describe('TextEllipsis: server rendering', () => {
    test.each(['start', 'center', 'end'] as const)(
        'renders the full text, truncated by CSS, at the %s',
        (position) => {
            const html = renderToString(
                <TextEllipsis position={position} qa="text">
                    {PATH}
                </TextEllipsis>,
            );

            expect(html).toContain('data-qa="text" class="g-text-ellipsis"');
            expect(html).toContain(`<span class="g-text-ellipsis__full"><bdi>${PATH}</bdi>`);
            expect(html).toContain(
                `<span aria-hidden="true" class="g-text-ellipsis__visible"><bdi>${PATH}</bdi>`,
            );
            expect(html).not.toContain('g-text-ellipsis_measured');
        },
    );
});
