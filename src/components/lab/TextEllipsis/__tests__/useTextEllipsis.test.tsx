import * as React from 'react';

import {act, fireEvent, render, screen} from '../../../../../test-utils/utils';
import type {TextEllipsisRootProps, UseTextEllipsisOptions, UseTextEllipsisResult} from '../types';
import {useTextEllipsis} from '../useTextEllipsis';

import {
    FakeResizeObserver,
    fontsLoaded,
    getResizeObserver,
    layout,
    mockMeasurements,
    widthOf,
} from './measurementMocks';

mockMeasurements();

// 20 characters, 200 px; the root is 100 px wide by default.
const TEXT = 'abcdefghijklmnopqrst';

interface TestTextEllipsisProps extends UseTextEllipsisOptions {
    onResult?: (result: UseTextEllipsisResult) => void;
    /** Passed to the root as a new callback ref on every render. */
    onRoot?: (root: HTMLElement | null) => void;
    qa?: string;
    /** A new key replaces the root element. */
    rootKey?: string;
    rootProps?: TextEllipsisRootProps;
}

function TestTextEllipsis({
    onResult,
    onRoot,
    qa = 'root',
    rootKey,
    rootProps,
    ...options
}: TestTextEllipsisProps) {
    const result = useTextEllipsis(options);
    onResult?.(result);
    const ref = onRoot ? (root: HTMLElement | null) => onRoot(root) : rootProps?.ref;
    return (
        <span key={rootKey} {...result.getRootProps({...rootProps, 'data-qa': qa, ref})}>
            <span {...result.getFullTextProps()} />
            <span {...result.getVisibleTextProps()} />
        </span>
    );
}

function getVisible(qa = 'root') {
    const visible = screen.getByTestId(qa).querySelector('.g-text-ellipsis__visible');
    if (!visible) {
        throw new Error('No visible layer');
    }
    return visible;
}

function getVisibleText(qa = 'root') {
    return getVisible(qa).textContent;
}

function getFullText(qa = 'root') {
    const full = screen.getByTestId(qa).querySelector('.g-text-ellipsis__full > bdi');
    if (!full) {
        throw new Error('No full text');
    }
    return full;
}

describe('useTextEllipsis', () => {
    test('shows the full text with the CSS ellipsis until the text is measured', () => {
        layout.rendered = false;
        render(<TestTextEllipsis text={TEXT} />);

        const root = screen.getByTestId('root');
        expect(root).toHaveClass('g-text-ellipsis');
        expect(root).not.toHaveClass('g-text-ellipsis_measured');
        expect(root.querySelector('.g-text-ellipsis__full')).toHaveTextContent(TEXT);
        expect(getVisibleText()).toBe(TEXT);
        expect(getVisible()).toHaveAttribute('aria-hidden', 'true');
    });

    test('keeps the full text readable and hides the visible string from screen readers', () => {
        render(<TestTextEllipsis text={TEXT} />);

        const full = screen.getByTestId('root').querySelector('.g-text-ellipsis__full');
        expect(full).not.toHaveAttribute('aria-hidden');
        expect(full?.querySelector('bdi')).toHaveTextContent(TEXT, {normalizeWhitespace: false});
        expect(full?.querySelector('.g-text-ellipsis__probe')).toHaveAttribute(
            'aria-hidden',
            'true',
        );
        expect(getVisible()).toHaveAttribute('aria-hidden', 'true');
    });

    test.each([
        ['end', 'abcdefghi…'],
        ['start', '…lmnopqrst'],
        ['center', 'abcde…qrst'],
    ] as const)('truncates at the %s', (position, expected) => {
        let result: UseTextEllipsisResult | undefined;
        render(
            <TestTextEllipsis
                text={TEXT}
                position={position}
                onResult={(value) => {
                    result = value;
                }}
            />,
        );

        expect(getVisibleText()).toBe(expected);
        expect(result?.visibleText).toBe(expected);
        expect(result?.truncated).toBe(true);
        expect(screen.getByTestId('root')).toHaveClass(
            'g-text-ellipsis_measured',
            'g-text-ellipsis_truncated',
        );
    });

    test('truncates at the end by default', () => {
        render(<TestTextEllipsis text={TEXT} />);

        expect(getVisibleText()).toBe('abcdefghi…');
    });

    test('renders a text that fits as is', () => {
        let result: UseTextEllipsisResult | undefined;
        render(
            <TestTextEllipsis
                text="short"
                onResult={(value) => {
                    result = value;
                }}
            />,
        );

        expect(getVisibleText()).toBe('short');
        expect(result?.truncated).toBe(false);
        const root = screen.getByTestId('root');
        expect(root).toHaveClass('g-text-ellipsis_measured');
        expect(root).not.toHaveClass('g-text-ellipsis_truncated');
    });

    test('renders an empty text', () => {
        render(<TestTextEllipsis text="" />);

        expect(getVisibleText()).toBe('');
        expect(screen.getByTestId('root')).toHaveClass('g-text-ellipsis_measured');
    });

    test('keeps the end and the start', () => {
        const {rerender} = render(<TestTextEllipsis text="abcdefghijklmnop.tsx" keepEnd={4} />);
        expect(getVisibleText()).toBe('abcde….tsx');

        rerender(<TestTextEllipsis text="src/abcdefghijklmnop" keepStart={4} position="start" />);
        expect(getVisibleText()).toBe('src/…lmnop');
    });

    test('cuts into the kept parts when they do not fit', () => {
        render(
            <TestTextEllipsis
                text="abcdefghijklmnopqrst"
                keepStart={8}
                keepEnd={8}
                position="center"
            />,
        );

        // 9 graphemes fit besides the ellipsis: the kept parts lose 4 and 3 next to it.
        expect(getVisibleText()).toBe('abcd…pqrst');
    });

    test('recomputes when the text, the position or the kept parts change', () => {
        const {rerender} = render(<TestTextEllipsis text={TEXT} />);
        expect(getVisibleText()).toBe('abcdefghi…');

        rerender(<TestTextEllipsis text="ABCDEFGHIJKLMNOPQRST" />);
        expect(getVisibleText()).toBe('ABCDEFGHI…');

        rerender(<TestTextEllipsis text="ABCDEFGHIJKLMNOPQRST" position="start" />);
        expect(getVisibleText()).toBe('…LMNOPQRST');

        rerender(<TestTextEllipsis text="ABCDEFGHIJKLMNOPQRST" position="start" keepStart={2} />);
        expect(getVisibleText()).toBe('AB…NOPQRST');

        rerender(<TestTextEllipsis text="ABCDEFGHIJKLMNOPQRST" position="end" keepEnd={2} />);
        expect(getVisibleText()).toBe('ABCDEFG…ST');

        rerender(<TestTextEllipsis text="short" position="end" keepEnd={2} />);
        expect(getVisibleText()).toBe('short');
    });

    test('recomputes when the root resizes, and restores the full text when it grows back', () => {
        let result: UseTextEllipsisResult | undefined;
        render(
            <TestTextEllipsis
                text={TEXT}
                onResult={(value) => {
                    result = value;
                }}
            />,
        );
        const observer = getResizeObserver();
        expect(observer.observed).toContain(screen.getByTestId('root'));

        layout.width = 60;
        act(() => observer.trigger());
        expect(getVisibleText()).toBe('abcde…');

        layout.width = 300;
        act(() => observer.trigger());
        expect(getVisibleText()).toBe(TEXT);
        expect(result?.truncated).toBe(false);
        expect(screen.getByTestId('root')).not.toHaveClass('g-text-ellipsis_truncated');
    });

    test('measures the committed text when a render with another text is not committed', async () => {
        const never = new Promise<never>(() => {});
        function Suspend({suspend}: {suspend: boolean}) {
            if (suspend) {
                throw never;
            }
            return null;
        }
        const renderedTexts: string[] = [];
        let setState: (state: {suspend: boolean; text: string}) => void = () => {};
        function App() {
            const [state, set] = React.useState({suspend: false, text: TEXT});
            setState = set;
            return (
                <React.Suspense fallback={null}>
                    <TestTextEllipsis
                        text={state.text}
                        onResult={() => renderedTexts.push(state.text)}
                    />
                    <Suspend suspend={state.suspend} />
                </React.Suspense>
            );
        }
        render(<App />);
        expect(getVisibleText()).toBe('abcdefghi…');

        // A longer text is rendered, but the transition suspends and is never committed.
        const longer = TEXT.repeat(2);
        await act(async () => {
            React.startTransition(() => setState({suspend: true, text: longer}));
        });
        expect(renderedTexts).toContain(longer);
        const full = screen.getByTestId('root').querySelector('.g-text-ellipsis__full bdi');
        expect(full?.textContent).toBe(TEXT);

        layout.width = 60;
        act(() => getResizeObserver().trigger());
        expect(getVisibleText()).toBe('abcde…');
    });

    test('uses one observer for every instance and recomputes them in one callback', () => {
        render(
            <React.Fragment>
                <TestTextEllipsis qa="first" text={TEXT} />
                <TestTextEllipsis qa="second" text={TEXT} position="start" />
            </React.Fragment>,
        );
        const observer = getResizeObserver();
        expect(observer.observed).toContain(screen.getByTestId('first'));
        expect(observer.observed).toContain(screen.getByTestId('second'));

        layout.width = 60;
        act(() => observer.trigger());
        expect(getVisibleText('first')).toBe('abcde…');
        expect(getVisibleText('second')).toBe('…pqrst');
    });

    test('stops observing the root and the full text on unmount', () => {
        const {unmount} = render(<TestTextEllipsis text={TEXT} />);
        const observer = getResizeObserver();
        const root = screen.getByTestId('root');
        const full = getFullText();
        expect(observer.observed).toContain(root);
        expect(observer.observed).toContain(full);

        unmount();
        expect(observer.observed).not.toContain(root);
        expect(observer.observed).not.toContain(full);
    });

    test('recomputes when the full text alone resizes', () => {
        render(<TestTextEllipsis text={TEXT} />);
        expect(getVisibleText()).toBe('abcdefghi…');

        // A wider font (an ancestor's letter-spacing): the root keeps its width, the text grows.
        layout.charWidth = 12;
        act(() => getResizeObserver().trigger([getFullText()]));
        expect(getVisibleText()).toBe('abcdefg…');
    });

    test('recomputes an instance once when its root and its full text resize together', () => {
        render(<TestTextEllipsis text={TEXT} />);
        const full = getFullText();
        const computedStyle = jest.spyOn(window, 'getComputedStyle');

        layout.width = 60;
        act(() => getResizeObserver().trigger([screen.getByTestId('root'), full]));
        // Each recompute reads the direction of the full text once.
        const recomputes = computedStyle.mock.calls.filter(([element]) => element === full);
        computedStyle.mockRestore();
        expect(recomputes).toHaveLength(1);
        expect(getVisibleText()).toBe('abcde…');
    });

    describe('when the observer reports the sizes the string was measured at', () => {
        // Each recompute reads the direction of the full text once.
        function countRecomputes(run: () => void) {
            const full = getFullText();
            const computedStyle = jest.spyOn(window, 'getComputedStyle');
            run();
            const recomputes = computedStyle.mock.calls.filter(([element]) => element === full);
            computedStyle.mockRestore();
            return recomputes.length;
        }

        test('does not measure the string again after mount', () => {
            render(<TestTextEllipsis text={TEXT} />);
            expect(getVisibleText()).toBe('abcdefghi…');

            // The first batch after mount: the sizes of the root and the full text as observed.
            const recomputes = countRecomputes(() =>
                act(() => getResizeObserver().trigger([screen.getByTestId('root'), getFullText()])),
            );
            expect(recomputes).toBe(0);
            expect(getVisibleText()).toBe('abcdefghi…');
        });

        test('measures a replaced root', () => {
            const {rerender} = render(<TestTextEllipsis text={TEXT} rootKey="first" />);
            rerender(<TestTextEllipsis text={TEXT} rootKey="second" />);

            const recomputes = countRecomputes(() =>
                act(() => getResizeObserver().trigger([screen.getByTestId('root'), getFullText()])),
            );
            expect(recomputes).toBe(1);
            expect(getVisibleText()).toBe('abcdefghi…');
        });

        test('measures a text mounted while it is not rendered', () => {
            layout.rendered = false;
            render(<TestTextEllipsis text={TEXT} />);
            expect(getVisibleText()).toBe(TEXT);

            layout.rendered = true;
            act(() => getResizeObserver().trigger());
            expect(getVisibleText()).toBe('abcdefghi…');
        });

        test('measures a text that changed while it was not rendered', () => {
            const {rerender} = render(<TestTextEllipsis text={TEXT} />);
            expect(getVisibleText()).toBe('abcdefghi…');

            layout.rendered = false;
            rerender(<TestTextEllipsis text={TEXT} position="start" />);
            expect(getVisibleText()).toBe('abcdefghi…');

            layout.rendered = true;
            act(() => getResizeObserver().trigger());
            expect(getVisibleText()).toBe('…lmnopqrst');
        });
    });

    describe('with a consumer ref that changes on every render', () => {
        let observe: jest.SpyInstance;
        let unobserve: jest.SpyInstance;

        beforeEach(() => {
            observe = jest.spyOn(FakeResizeObserver.prototype, 'observe');
            unobserve = jest.spyOn(FakeResizeObserver.prototype, 'unobserve');
        });

        afterEach(() => {
            observe.mockRestore();
            unobserve.mockRestore();
        });

        function resizeSeveralTimes() {
            for (const width of [60, 80, 50, 100]) {
                layout.width = width;
                act(() => getResizeObserver().trigger());
            }
        }

        test('observes the root once and calls the consumer ref', () => {
            const onRoot = jest.fn();
            const {unmount} = render(<TestTextEllipsis text={TEXT} onRoot={onRoot} />);
            const root = screen.getByTestId('root');

            resizeSeveralTimes();
            expect(getVisibleText()).toBe('abcdefghi…');
            // Every render gives a new callback, and React calls each of them with the root.
            expect(
                onRoot.mock.calls.filter(([element]) => element === root).length,
            ).toBeGreaterThan(4);
            expect(onRoot).toHaveBeenLastCalledWith(root);
            expect(observe.mock.calls.filter(([target]) => target === root)).toHaveLength(1);
            expect(unobserve).not.toHaveBeenCalledWith(root);

            unmount();
            expect(unobserve).toHaveBeenCalledWith(root);
            expect(getResizeObserver().observed).not.toContain(root);
        });

        test('observes the root once under StrictMode', () => {
            const onRoot = jest.fn();
            const {unmount} = render(
                <React.StrictMode>
                    <TestTextEllipsis text={TEXT} onRoot={onRoot} />
                </React.StrictMode>,
            );
            const root = screen.getByTestId('root');
            expect(getResizeObserver().observed).toContain(root);
            observe.mockClear();
            unobserve.mockClear();

            resizeSeveralTimes();
            expect(getVisibleText()).toBe('abcdefghi…');
            expect(onRoot).toHaveBeenLastCalledWith(root);
            expect(observe).not.toHaveBeenCalledWith(root);
            expect(unobserve).not.toHaveBeenCalledWith(root);
            expect(getResizeObserver().observed).toContain(root);

            unmount();
            expect(getResizeObserver().observed).not.toContain(root);
        });
    });

    test('observes a root that replaces another one in its place', () => {
        const {rerender} = render(<TestTextEllipsis text={TEXT} rootKey="first" />);
        const first = screen.getByTestId('root');
        const firstFull = getFullText();

        rerender(<TestTextEllipsis text={TEXT} rootKey="second" />);
        const second = screen.getByTestId('root');
        expect(second).not.toBe(first);
        const observer = getResizeObserver();
        expect(observer.observed).toContain(second);
        expect(observer.observed).toContain(getFullText());
        expect(observer.observed).not.toContain(first);
        expect(observer.observed).not.toContain(firstFull);

        layout.width = 60;
        act(() => observer.trigger());
        expect(getVisibleText()).toBe('abcde…');
    });

    test('recomputes when web fonts finish loading', () => {
        render(<TestTextEllipsis text={TEXT} />);
        expect(getVisibleText()).toBe('abcdefghi…');

        layout.charWidth = 5;
        act(() => fontsLoaded());
        expect(getVisibleText()).toBe(TEXT);
    });

    test('recomputes with slack when the rendered string overshoots its box', () => {
        // Kerning makes 'abcdefghi…' 3 px wider than its slices.
        layout.overshoot = (text) => (text === 'abcdefghi…' ? 3 : 0);
        render(<TestTextEllipsis text={TEXT} />);

        expect(getVisibleText()).toBe('abcdefgh…');
        expect(widthOf(getVisibleText() ?? '')).toBeLessThanOrEqual(layout.width);
    });

    test('stops the overshoot retries after a few attempts', () => {
        // Every string is rendered 10 px wider than its box.
        layout.overshoot = (text) => layout.width + 10 - widthOf(text);
        render(<TestTextEllipsis text={TEXT} />);

        // Three retries: 90, 80 and 70 px.
        expect(getVisibleText()).toBe('abcdef…');
    });

    test('checks the shown string again when a resize gives the same string', () => {
        // Kerning makes 'abcdefghi…' 3 px wider than its slices: 103 px fit in 105.
        layout.overshoot = (text) => (text === 'abcdefghi…' ? 3 : 0);
        layout.width = 105;
        render(<TestTextEllipsis text={TEXT} />);
        expect(getVisibleText()).toBe('abcdefghi…');

        // The root narrows by less than a character: its slices still fit, the string does not.
        layout.width = 101;
        act(() => getResizeObserver().trigger());
        expect(getVisibleText()).toBe('abcdefgh…');
    });

    test('stops the overshoot retries of a resize that gives the same string', () => {
        layout.width = 105;
        render(<TestTextEllipsis text={TEXT} />);
        expect(getVisibleText()).toBe('abcdefghi…');

        // The root narrows by less than a character, and every string is now rendered 10 px wider
        // than its box.
        layout.width = 101;
        layout.overshoot = (text) => layout.width + 10 - widthOf(text);
        act(() => getResizeObserver().trigger());
        // Three retries: 91, 81 and 71 px.
        expect(getVisibleText()).toBe('abcdef…');
    });

    test('measures again from no slack when the root resizes', () => {
        layout.overshoot = (text) => (text === 'abcdefghi…' ? 3 : 0);
        render(<TestTextEllipsis text={TEXT} />);
        expect(getVisibleText()).toBe('abcdefgh…');

        // With the 3 px of slack, 101 px would leave room for 'abcdefgh…' only.
        layout.overshoot = () => 0;
        layout.width = 101;
        act(() => getResizeObserver().trigger());
        expect(getVisibleText()).toBe('abcdefghi…');
    });

    test('keeps what is shown while the text is not rendered', () => {
        render(<TestTextEllipsis text={TEXT} />);
        expect(getVisibleText()).toBe('abcdefghi…');

        layout.rendered = false;
        layout.width = 60;
        act(() => getResizeObserver().trigger());
        expect(getVisibleText()).toBe('abcdefghi…');
    });

    test('merges a consumer ref and className into the root props', () => {
        const objectRef = React.createRef<HTMLElement>();
        const callbackRef = jest.fn();
        const {rerender} = render(
            <TestTextEllipsis text={TEXT} rootProps={{className: 'custom', ref: objectRef}} />,
        );

        const root = screen.getByTestId('root');
        expect(objectRef.current).toBe(root);
        expect(root).toHaveClass('custom', 'g-text-ellipsis', 'g-text-ellipsis_truncated');
        // The hook's own ref is attached too: the root is observed.
        expect(getResizeObserver().observed).toContain(root);

        rerender(
            <TestTextEllipsis text={TEXT} rootProps={{className: 'custom', ref: callbackRef}} />,
        );
        expect(callbackRef).toHaveBeenCalledWith(root);
        callbackRef.mockClear();

        // The merged ref is cached: rerendering with the same ref does not attach the root again.
        rerender(
            <TestTextEllipsis
                text="ABCDEFGHIJKLMNOPQRST"
                rootProps={{className: 'custom', ref: callbackRef}}
            />,
        );
        expect(callbackRef).not.toHaveBeenCalled();
        expect(getVisibleText()).toBe('ABCDEFGHI…');
    });

    test('passes other root props through', () => {
        render(<TestTextEllipsis text={TEXT} rootProps={{id: 'path', title: TEXT}} />);

        const root = screen.getByTestId('root');
        expect(root).toHaveAttribute('id', 'path');
        expect(root).toHaveAttribute('title', TEXT);
    });

    describe('without ResizeObserver', () => {
        let ResizeObserverBefore: typeof ResizeObserver;

        beforeEach(() => {
            ResizeObserverBefore = window.ResizeObserver;
            // Old browsers have no ResizeObserver
            delete (window as {ResizeObserver?: unknown}).ResizeObserver;
        });

        afterEach(() => {
            window.ResizeObserver = ResizeObserverBefore;
        });

        test('recomputes on window resize', () => {
            render(<TestTextEllipsis text={TEXT} />);
            expect(getVisibleText()).toBe('abcdefghi…');

            layout.width = 60;
            fireEvent(window, new Event('resize'));
            expect(getVisibleText()).toBe('abcde…');
        });
    });

    describe('without document.fonts', () => {
        let fontsBefore: PropertyDescriptor | undefined;

        beforeEach(() => {
            fontsBefore = Object.getOwnPropertyDescriptor(document, 'fonts');
            // Old browsers have no document.fonts
            delete (document as {fonts?: unknown}).fonts;
        });

        afterEach(() => {
            if (fontsBefore) {
                Object.defineProperty(document, 'fonts', fontsBefore);
            }
        });

        test('mounts, recomputes on resize and unmounts', () => {
            expect('fonts' in document).toBe(false);
            const {unmount} = render(<TestTextEllipsis text={TEXT} />);
            expect(getVisibleText()).toBe('abcdefghi…');

            layout.width = 60;
            act(() => getResizeObserver().trigger());
            expect(getVisibleText()).toBe('abcde…');

            // Before document.fonts is back: the listeners are removed without it too.
            unmount();
        });
    });
});
