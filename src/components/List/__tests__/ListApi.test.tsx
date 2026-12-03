import * as React from 'react';

import userEvent from '@testing-library/user-event';

import {act, render, screen} from '../../../../test-utils/utils';
import {useLayoutEffect} from '../../../hooks';
import {ListVirtualizer} from '../../Virtualizer/ListVirtualizer';
import {List} from '../List';
import type {ListApi, ListProps} from '../types';

import {
    ComboboxHarness,
    FRUITS,
    mockLayout,
    preloadListVirtualizer,
    spyOnReducedMotion,
} from './helpers';

const VIEWPORT_HEIGHT = 400;
const ROW_HEIGHT = 36;

mockLayout({viewport: VIEWPORT_HEIGHT, row: ROW_HEIGHT});
preloadListVirtualizer();

const ITEMS = Array.from({length: 200}, (_, index) => `Item ${index + 1}`);

/** Where `start`, `center` and `end` put Item N (1-based) in the scrollport of the root */
const startOf = (n: number) => (n - 1) * ROW_HEIGHT;
const centerOf = (n: number) => startOf(n) + (ROW_HEIGHT - VIEWPORT_HEIGHT) / 2;
const endOf = (n: number) => n * ROW_HEIGHT - VIEWPORT_HEIGHT;

function renderList(listProps?: Partial<ListProps<string>>) {
    const apiRef = React.createRef<ListApi>();
    const view = render(<List aria-label="Fruits" items={FRUITS} apiRef={apiRef} {...listProps} />);
    return {...view, apiRef, api: () => apiRef.current as ListApi};
}

function VirtualizedList(listProps: Partial<ListProps<string>>) {
    return (
        <ListVirtualizer estimateItemSize={ROW_HEIGHT}>
            <List
                aria-label="Logs"
                items={ITEMS}
                style={{maxHeight: VIEWPORT_HEIGHT}}
                {...listProps}
            />
        </ListVirtualizer>
    );
}

function renderVirtualized(listProps?: Partial<ListProps<string>>) {
    const apiRef = React.createRef<ListApi>();
    const view = render(<VirtualizedList apiRef={apiRef} {...listProps} />);
    return {
        ...view,
        api: () => apiRef.current as ListApi,
        listbox: screen.getByRole('listbox'),
    };
}

describe('List: apiRef', () => {
    test('the api object stays the same across renders', () => {
        const {apiRef, rerender} = renderList();
        const api = apiRef.current;

        rerender(<List aria-label="Fruits" items={[...FRUITS, 'Kiwi']} apiRef={apiRef} />);

        expect(api).not.toBeNull();
        expect(apiRef.current).toBe(api);
    });

    test('a callback ref gets the api, and null on unmount', () => {
        const apiRef = jest.fn();
        const {unmount} = render(<List aria-label="Fruits" items={FRUITS} apiRef={apiRef} />);

        expect(apiRef).toHaveBeenLastCalledWith(
            expect.objectContaining({focus: expect.any(Function)}),
        );
        unmount();
        expect(apiRef).toHaveBeenLastCalledWith(null);
    });
});

describe('List: apiRef.focus()', () => {
    test('enters the list at the first row when nothing is active or selected', () => {
        const onActiveItemUpdate = jest.fn();
        const {api} = renderList({onActiveItemUpdate});

        api().focus();

        const row = screen.getByRole('option', {name: 'Apple'});
        expect(row).toHaveFocus();
        expect(row).toHaveAttribute('tabindex', '0');
        expect(onActiveItemUpdate).toHaveBeenCalledWith('Apple');
    });

    test('enters the list at the first selected row', () => {
        const {api} = renderList({selectionMode: 'single', defaultSelectedIds: ['Cherry']});

        api().focus();

        expect(screen.getByRole('option', {name: 'Cherry'})).toHaveFocus();
    });

    test('enters the list at the active row and keeps it active', () => {
        const onActiveItemUpdate = jest.fn();
        const {api} = renderList({
            selectionMode: 'single',
            defaultSelectedIds: ['Cherry'],
            activeItemId: 'Banana',
            onActiveItemUpdate,
        });

        api().focus();

        expect(screen.getByRole('option', {name: 'Banana'})).toHaveFocus();
        expect(onActiveItemUpdate).not.toHaveBeenCalled();
    });

    test('skips the disabled rows', () => {
        const {api} = renderList({
            items: ['Apple', 'Banana'],
            getItemDisabled: (item) => item === 'Apple',
        });

        api().focus();

        expect(screen.getByRole('option', {name: 'Banana'})).toHaveFocus();
    });

    test('does nothing while the focus is in the list already', () => {
        // The focus is in the content of a row: the tab stop is that row, and focusing it would
        // take the focus out of the button
        const {api} = renderList({
            role: 'grid',
            renderItem: (ctx, helpers) => (
                <List.ItemView {...helpers.getItemProps()} {...helpers.getItemViewProps()}>
                    <div {...helpers.getCellProps()}>
                        {ctx.content}
                        <button tabIndex={-1}>Star {ctx.id}</button>
                    </div>
                </List.ItemView>
            ),
        });
        const button = screen.getByRole('button', {name: 'Star Banana'});
        act(() => button.focus());

        api().focus();

        expect(button).toHaveFocus();
    });

    test('does nothing when no row can take the focus', () => {
        const {api} = renderList({getItemDisabled: () => true});
        const button = document.createElement('button');
        document.body.appendChild(button);
        button.focus();

        api().focus();

        expect(button).toHaveFocus();
        button.remove();
    });

    test('does nothing with a focus owner: the owner keeps the focus', () => {
        const apiRef = React.createRef<ListApi>();
        render(<ComboboxHarness items={FRUITS} apiRef={apiRef} />);
        const input = screen.getByRole('combobox');
        act(() => input.focus());
        // Its rows are not focusable, so a call to focus() would leave the focus where it is too
        const focusSpy = jest.spyOn(HTMLElement.prototype, 'focus');
        try {
            apiRef.current?.focus();

            expect(focusSpy).not.toHaveBeenCalled();
            expect(input).toHaveFocus();
        } finally {
            focusSpy.mockRestore();
        }
    });

    test.each([
        ['a layout effect', useLayoutEffect],
        ['an effect', React.useEffect],
    ])(
        'called on mount from %s of a virtualized list, it lands once the rows of the window come',
        (_, useMountEffect) => {
            // The window is there at once — its code has loaded — and its rows come a commit later
            function Column() {
                const apiRef = React.useRef<ListApi>(null);
                useMountEffect(() => {
                    apiRef.current?.focus({scroll: 'center'});
                }, []);
                return (
                    <VirtualizedList
                        apiRef={apiRef}
                        selectionMode="single"
                        defaultSelectedIds={['Item 150']}
                    />
                );
            }
            render(<Column />);

            expect(screen.getByRole('option', {name: 'Item 150'})).toHaveFocus();
            expect(screen.getByRole('listbox').scrollTop).toBe(centerOf(150));
        },
    );

    test('called on Tab from below the list, still enters at the tab stop', async () => {
        const user = userEvent.setup();
        const apiRef = React.createRef<ListApi>();
        render(
            <React.Fragment>
                <List aria-label="Fruits" items={FRUITS} apiRef={apiRef} />
                <button
                    onKeyDown={(event) => {
                        if (event.key === 'Tab') {
                            event.preventDefault();
                            apiRef.current?.focus();
                        }
                    }}
                >
                    Next
                </button>
            </React.Fragment>,
        );
        screen.getByRole('button').focus();

        // A Tab entry from below would take the last row
        await user.keyboard('{Tab}');

        expect(screen.getByRole('option', {name: 'Apple'})).toHaveFocus();
    });

    test('`scroll: none` leaves the scroll alone', () => {
        const {api, listbox} = renderVirtualized({
            selectionMode: 'single',
            defaultSelectedIds: ['Item 150'],
        });

        api().focus({scroll: 'none'});

        expect(screen.getByRole('option', {name: 'Item 150'})).toHaveFocus();
        expect(listbox.scrollTop).toBe(0);
    });

    test('brings the row into view where `scroll` says', () => {
        const {api, listbox} = renderVirtualized({
            selectionMode: 'single',
            defaultSelectedIds: ['Item 150'],
        });

        api().focus({scroll: 'center'});

        expect(screen.getByRole('option', {name: 'Item 150'})).toHaveFocus();
        expect(listbox.scrollTop).toBe(centerOf(150));
    });

    test('by the nearest edge by default', () => {
        const {api, listbox} = renderVirtualized({
            selectionMode: 'single',
            defaultSelectedIds: ['Item 150'],
        });

        api().focus();

        expect(listbox.scrollTop).toBe(endOf(150));
    });
});

describe('List: apiRef.scrollToItem()', () => {
    test.each([
        ['nearest', endOf(150)],
        ['start', startOf(150)],
        ['center', centerOf(150)],
        ['end', endOf(150)],
    ] as const)('`%s` puts a row outside the window there', (align, scrollTop) => {
        const {api, listbox} = renderVirtualized();

        api().scrollToItem('Item 150', {align});

        expect(listbox.scrollTop).toBe(scrollTop);
    });

    test('is clamped to the scroll range', () => {
        const {api, listbox} = renderVirtualized();

        api().scrollToItem('Item 200', {align: 'start'});
        expect(listbox.scrollTop).toBe(endOf(200));

        api().scrollToItem('Item 1', {align: 'center'});
        expect(listbox.scrollTop).toBe(0);
    });

    test('an unknown id is ignored', () => {
        const {api, listbox} = renderVirtualized();

        expect(() => api().scrollToItem('Item 1000', {align: 'start'})).not.toThrow();
        expect(listbox.scrollTop).toBe(0);
    });

    test('`smooth` does not jump to the row', () => {
        // The animation is timed by performance.now: the clock stands still here
        const nowSpy = jest.spyOn(performance, 'now').mockReturnValue(0);
        try {
            const {api, listbox} = renderVirtualized();

            api().scrollToItem('Item 150', {align: 'start', behavior: 'smooth'});

            // The first frame of the animation is where the scroll starts
            expect(listbox.scrollTop).toBe(0);
        } finally {
            nowSpy.mockRestore();
        }
    });

    test('`smooth` is instant with prefers-reduced-motion', () => {
        const matchMediaSpy = spyOnReducedMotion();
        try {
            const {api, listbox} = renderVirtualized();

            api().scrollToItem('Item 150', {align: 'start', behavior: 'smooth'});

            expect(listbox.scrollTop).toBe(startOf(150));
        } finally {
            matchMediaSpy.mockRestore();
        }
    });

    test('works with a focus owner', () => {
        const apiRef = React.createRef<ListApi>();
        render(
            <ListVirtualizer estimateItemSize={ROW_HEIGHT}>
                <ComboboxHarness
                    items={ITEMS}
                    apiRef={apiRef}
                    style={{maxHeight: VIEWPORT_HEIGHT}}
                />
            </ListVirtualizer>,
        );

        apiRef.current?.scrollToItem('Item 150', {align: 'start'});

        expect(screen.getByRole('listbox').scrollTop).toBe(startOf(150));
    });

    test('a render right after it does not take the list back to the active row', () => {
        const apiRef = React.createRef<ListApi>();
        const getList = () => (
            <VirtualizedList apiRef={apiRef} items={[...ITEMS]} defaultActiveItemId="Item 1" />
        );
        const {rerender} = render(getList());

        apiRef.current?.scrollToItem('Item 150', {align: 'start'});
        // New rows: the list brings the active row back only if the reader had it in view
        rerender(getList());

        expect(screen.getByRole('listbox').scrollTop).toBe(startOf(150));
    });

    test('an active row left in view by it is brought back when the rows move it', () => {
        const apiRef = React.createRef<ListApi>();
        const earlier = Array.from({length: 30}, (_, index) => `Earlier ${index + 1}`);
        const {rerender} = render(
            <VirtualizedList apiRef={apiRef} defaultActiveItemId="Item 10" />,
        );

        apiRef.current?.scrollToItem('Item 1', {align: 'start'});
        // 30 rows above push the active row out of the view the reader had it in
        rerender(
            <VirtualizedList
                apiRef={apiRef}
                defaultActiveItemId="Item 10"
                items={[...earlier, ...ITEMS]}
            />,
        );

        expect(screen.getByRole('listbox').scrollTop).toBe(endOf(40));
    });

    test('in StrictMode, a smooth scroll asked for as the list mounts lands', () => {
        // The effects of a list that mounts run twice: the scroll asked for by a parent that does
        // not mount with it is not asked for again
        jest.useFakeTimers();
        try {
            function Popup() {
                const [open, setOpen] = React.useState(false);
                const apiRef = React.useRef<ListApi>(null);
                useLayoutEffect(() => {
                    if (open) {
                        apiRef.current?.scrollToItem('Item 150', {
                            align: 'center',
                            behavior: 'smooth',
                        });
                    }
                }, [open]);
                return (
                    <React.Fragment>
                        <button onClick={() => setOpen(true)}>Open</button>
                        {open ? <VirtualizedList apiRef={apiRef} /> : null}
                    </React.Fragment>
                );
            }
            render(
                <React.StrictMode>
                    <Popup />
                </React.StrictMode>,
            );

            act(() => screen.getByRole('button', {name: 'Open'}).click());
            act(() => {
                jest.advanceTimersByTime(2000);
            });

            expect(screen.getByRole('listbox').scrollTop).toBe(centerOf(150));
        } finally {
            jest.useRealTimers();
        }
    });

    test('called on mount from a layout effect, it lands', () => {
        function Column() {
            const apiRef = React.useRef<ListApi>(null);
            useLayoutEffect(() => {
                apiRef.current?.scrollToItem('Item 150', {align: 'center'});
            }, []);
            return <VirtualizedList apiRef={apiRef} />;
        }
        render(<Column />);

        expect(screen.getByRole('listbox').scrollTop).toBe(centerOf(150));
    });

    test('an activation from the outside scrolls the list first, a layout effect of yours after it', () => {
        const apiRef = React.createRef<ListApi>();
        function Column({active}: {active: string}) {
            useLayoutEffect(() => {
                apiRef.current?.scrollToItem('Item 120', {align: 'center'});
            }, [active]);
            return <VirtualizedList apiRef={apiRef} activeItemId={active} />;
        }
        const {rerender} = render(<Column active="Item 1" />);

        rerender(<Column active="Item 150" />);

        expect(screen.getByRole('listbox').scrollTop).toBe(centerOf(120));
    });
});
