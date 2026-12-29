import * as React from 'react';

import {act, render, screen} from '../../../../../test-utils/utils';
import {TextEllipsis} from '../TextEllipsis';

import {getResizeObserver, layout, mockMeasurements} from './measurementMocks';

mockMeasurements();

// 47 characters, 470 px; the root is 100 px wide by default.
const PATH = 'path/to/some/deeply/nested/folder/file-name.tsx';

function getVisible() {
    const visible = screen.getByTestId('text').querySelector('.g-text-ellipsis__visible');
    if (!visible) {
        throw new Error('No visible layer');
    }
    return visible;
}

function getVisibleText() {
    return getVisible().textContent;
}

describe('TextEllipsis', () => {
    test.each([
        ['end', 'path/to/s…'],
        ['start', '…-name.tsx'],
        ['center', 'path/….tsx'],
    ] as const)('truncates at the %s', (position, expected) => {
        render(
            <TextEllipsis qa="text" position={position}>
                {PATH}
            </TextEllipsis>,
        );

        expect(getVisibleText()).toBe(expected);
    });

    test('truncates at the end by default', () => {
        render(<TextEllipsis qa="text">{PATH}</TextEllipsis>);

        expect(getVisibleText()).toBe('path/to/s…');
    });

    test('renders the full text for screen readers and hides the visible string', () => {
        render(<TextEllipsis qa="text">{PATH}</TextEllipsis>);

        const root = screen.getByTestId('text');
        const full = root.querySelector('.g-text-ellipsis__full');
        expect(full?.textContent).toBe(`${PATH}…`);
        expect(full).not.toHaveAttribute('aria-hidden');
        expect(full?.querySelector('bdi')).toHaveTextContent(PATH);
        expect(full?.querySelector('.g-text-ellipsis__probe')).toHaveAttribute(
            'aria-hidden',
            'true',
        );
        expect(getVisible()).toHaveAttribute('aria-hidden', 'true');
    });

    test('marks the root as measured and truncated', () => {
        const {rerender} = render(<TextEllipsis qa="text">{PATH}</TextEllipsis>);
        const root = screen.getByTestId('text');
        expect(root).toHaveClass(
            'g-text-ellipsis',
            'g-text-ellipsis_measured',
            'g-text-ellipsis_truncated',
        );

        rerender(<TextEllipsis qa="text">file.tsx</TextEllipsis>);
        expect(root).toHaveClass('g-text-ellipsis_measured');
        expect(root).not.toHaveClass('g-text-ellipsis_truncated');
        expect(getVisibleText()).toBe('file.tsx');
    });

    test('recomputes when its container resizes', () => {
        render(<TextEllipsis qa="text">{PATH}</TextEllipsis>);

        layout.width = 200;
        act(() => getResizeObserver().trigger());
        expect(getVisibleText()).toBe('path/to/some/deeply…');
    });

    test('forwards the ref to the root and passes the DOM props', () => {
        const ref = React.createRef<HTMLSpanElement>();
        render(
            <TextEllipsis ref={ref} qa="text" id="file" className="custom" style={{maxWidth: 50}}>
                {PATH}
            </TextEllipsis>,
        );

        const root = screen.getByTestId('text');
        expect(ref.current).toBe(root);
        expect(root.tagName).toBe('SPAN');
        expect(root).toHaveAttribute('id', 'file');
        expect(root).toHaveClass('custom', 'g-text-ellipsis');
        expect(root).toHaveStyle({maxWidth: '50px'});
        expect(getResizeObserver().observed).toContain(root);
    });
});
