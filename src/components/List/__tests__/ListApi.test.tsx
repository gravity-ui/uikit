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
    createTracker,
    mockLayout,
    preloadListVirtualizer,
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
    test('the api acts on the list as it is after a render, and is cleared on unmount', () => {
        const apiRef = React.createRef<ListApi>();
        const {rerender, unmount} = render(
            <List aria-label="Fruits" items={FRUITS} apiRef={apiRef} />,
        );
        rerender(<List aria-label="Fruits" items={['Kiwi', ...FRUITS]} apiRef={apiRef} />);

        act(() => apiRef.current?.focus());

        expect(screen.getByRole('option', {name: 'Kiwi'})).toHaveFocus();
        unmount();
        expect(apiRef.current).toBeNull();
    });
});

describe('List: apiRef.focus()', () => {
    test.each<[string, Partial<ListProps<string>>, string]>([
        [
            'the active row',
            {selectionMode: 'single', defaultSelectedIds: ['Cherry'], activeItemId: 'Banana'},
            'Banana',
        ],
        ['the first enabled row', {getItemDisabled: (item) => item === 'Apple'}, 'Banana'],
    ])('enters the list at its tab stop: %s, and makes it active', (_, listProps, id) => {
        const {api} = renderList(listProps);

        act(() => api().focus());

        const row = screen.getByRole('option', {name: id});
        expect(row).toHaveFocus();
        expect(row).toHaveAttribute('tabindex', '0');
        expect(row).toHaveAttribute('data-active');
    });

    test.each([
        ['shows the keyboard cursor by default', {}, true],
        ['`focusVisible: false` enters without it', {focusVisible: false}, false],
    ] as const)('%s', (_, options, cursorVisible) => {
        const {states, renderItem} = createTracker();
        const {api} = renderList({renderItem});

        act(() => api().focus(options));

        expect(screen.getByRole('option', {name: 'Apple'})).toHaveFocus();
        expect(states.get('Apple')?.cursorVisible).toBe(cursorVisible);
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

    test('a render that has not been committed does not move the row it enters at', () => {
        // A transition replaces the row but suspends: the old row stays on the screen
        const apiRef = React.createRef<ListApi>();
        const never = new Promise<never>(() => {});
        function Suspend({on}: {on: boolean}) {
            if (on) {
                throw never;
            }
            return null;
        }
        const getPage = (next: boolean) => (
            <React.Suspense fallback={null}>
                <List aria-label="Rows" items={[next ? 'New row' : 'Old row']} apiRef={apiRef} />
                <Suspend on={next} />
            </React.Suspense>
        );
        const {rerender} = render(getPage(false));
        act(() => React.startTransition(() => rerender(getPage(true))));
        expect(screen.getByRole('option', {name: 'Old row'})).toBeInTheDocument();

        act(() => apiRef.current?.focus());

        expect(screen.getByRole('option', {name: 'Old row'})).toHaveFocus();
    });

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
});

describe('List: apiRef.scrollToItem()', () => {
    test('an unknown id is ignored', () => {
        const {api, listbox} = renderVirtualized();

        expect(() => api().scrollToItem('Item 1000', {align: 'start'})).not.toThrow();
        expect(listbox.scrollTop).toBe(0);
    });

    test('a render that has not been committed does not move the row it scrolls to', () => {
        // A transition prepends a row but suspends: the rows on the screen keep their indexes
        const apiRef = React.createRef<ListApi>();
        const never = new Promise<never>(() => {});
        function Suspend({on}: {on: boolean}) {
            if (on) {
                throw never;
            }
            return null;
        }
        const getPage = (next: boolean) => (
            <React.Suspense fallback={null}>
                <VirtualizedList apiRef={apiRef} items={next ? ['Earlier', ...ITEMS] : ITEMS} />
                <Suspend on={next} />
            </React.Suspense>
        );
        const {rerender} = render(getPage(false));
        act(() => React.startTransition(() => rerender(getPage(true))));

        act(() => apiRef.current?.scrollToItem('Item 150', {align: 'start'}));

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
            const apiRef = React.createRef<ListApi>();
            function Popup({open}: {open: boolean}) {
                useLayoutEffect(() => {
                    if (open) {
                        apiRef.current?.scrollToItem('Item 150', {
                            align: 'center',
                            behavior: 'smooth',
                        });
                    }
                }, [open]);
                return open ? <VirtualizedList apiRef={apiRef} /> : null;
            }
            const getPopup = (open: boolean) => (
                <React.StrictMode>
                    <Popup open={open} />
                </React.StrictMode>
            );
            const {rerender} = render(getPopup(false));

            rerender(getPopup(true));
            act(() => {
                jest.advanceTimersByTime(2000);
            });

            expect(screen.getByRole('listbox').scrollTop).toBe(centerOf(150));
        } finally {
            jest.useRealTimers();
        }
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
