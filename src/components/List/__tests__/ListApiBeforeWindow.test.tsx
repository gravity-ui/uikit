import * as React from 'react';

import userEvent from '@testing-library/user-event';
import type * as ReactDOMServer from 'react-dom/server';

import {act, fireEvent, render, screen, waitFor} from '../../../../test-utils/utils';
import {useLayoutEffect} from '../../../hooks';
import {ListVirtualizer} from '../../Virtualizer/ListVirtualizer';
import {VirtualizedListRoot} from '../../Virtualizer/VirtualizedListRoot';
import * as loader from '../../Virtualizer/loadVirtualizedListRoot';
import {Provider} from '../../theme/Provider';
import {List} from '../List';
import {ListVirtualizationContext} from '../VirtualizationContext';
import type {ListVirtualizedRootProps} from '../VirtualizationContext';
import type {ListApi, ListProps} from '../types';

import {createTracker, mockLayout} from './helpers';

// The Node entrypoint for the server render in the jsdom environment: the browser one of React 18
// needs a TextEncoder jsdom does not have
const {renderToString} = require('react-dom/server.node') as typeof ReactDOMServer;

// Until its window mounts, a virtualized list shows its first rows in a root of its own — while the
// chunk of the window loads and while a server-rendered page hydrates. A scrollToItem or a focus()
// asked for meanwhile is kept and carried out in the window; the focus of a first row moves into it

const VIEWPORT_HEIGHT = 400;
const ROW_HEIGHT = 36;

mockLayout({viewport: VIEWPORT_HEIGHT, row: ROW_HEIGHT});

const ITEMS = Array.from({length: 200}, (_, index) => `Item ${index + 1}`);

const startOf = (n: number) => (n - 1) * ROW_HEIGHT;
const centerOf = (n: number) => startOf(n) + (ROW_HEIGHT - VIEWPORT_HEIGHT) / 2;
const endOf = (n: number) => n * ROW_HEIGHT - VIEWPORT_HEIGHT;

type ColumnProps = Partial<ListProps<string>> & {
    /** Called from a layout effect on mount, the way a consumer showing its value would */
    onMount?: (api: ListApi) => void;
    Wrapper?: React.ComponentType<{children: React.ReactNode}>;
};

function VirtualizerWrapper({children}: {children: React.ReactNode}) {
    return <ListVirtualizer estimateItemSize={ROW_HEIGHT}>{children}</ListVirtualizer>;
}

function Column({onMount, Wrapper = VirtualizerWrapper, ...listProps}: ColumnProps) {
    const apiRef = React.useRef<ListApi>(null);
    useLayoutEffect(() => {
        if (apiRef.current) {
            onMount?.(apiRef.current);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return (
        <Wrapper>
            <List
                aria-label="Hours"
                items={ITEMS}
                style={{maxHeight: VIEWPORT_HEIGHT}}
                apiRef={apiRef}
                {...listProps}
            />
        </Wrapper>
    );
}

const scrollTo150 = (api: ListApi) => api.scrollToItem('Item 150', {align: 'center'});

/**
 * The chunk of the window is loaded once per test file: this test comes first and sees it before it
 * has loaded
 */
describe('List: apiRef while the chunk of the window loads', () => {
    test('the latest scroll asked for on mount lands in the window', async () => {
        render(
            <Column
                onMount={(api) => {
                    scrollTo150(api);
                    api.scrollToItem('Item 120', {align: 'start'});
                }}
            />,
        );
        expect(loader.getLoadedVirtualizedListRoot()).toBeUndefined();

        await act(async () => {
            await loader.loadVirtualizedListRoot();
        });

        expect(screen.getByRole('listbox').scrollTop).toBe(startOf(120));
    });
});

describe('List: apiRef before the window mounts', () => {
    // The window mounts when the test says so: a loading chunk would let it in at any await
    // A pending focus() is carried out once the commit is over: the act is async for that
    let mountWindow = async () => {};
    function LateRoot(props: ListVirtualizedRootProps) {
        const [mounted, setMounted] = React.useState(false);
        React.useEffect(() => {
            mountWindow = () =>
                act(async () => {
                    setMounted(true);
                });
        });
        return mounted ? (
            <VirtualizedListRoot {...props} />
        ) : (
            <React.Fragment>{props.fallback}</React.Fragment>
        );
    }

    // Lists of 100 rows and more are virtualized
    const context = {
        Root: LateRoot,
        estimateItemSize: ROW_HEIGHT,
        measure: true,
        minItemsCount: 100,
        overscan: 5,
        preload: () => {},
    };
    function LateWindow({children}: {children: React.ReactNode}) {
        return (
            <ListVirtualizationContext.Provider value={context}>
                {children}
            </ListVirtualizationContext.Provider>
        );
    }

    const renderLate = (props: ColumnProps) => render(<Column Wrapper={LateWindow} {...props} />);

    test('new rows do not drop the scroll asked for the active row past the first rows', async () => {
        // The list tries to bring its active row back when the rows change: it has nowhere to
        // scroll to yet, and the request must survive that
        const props = {onMount: scrollTo150, defaultActiveItemId: 'Item 150'};
        const {rerender} = renderLate({...props, items: [...ITEMS]});
        rerender(<Column Wrapper={LateWindow} {...props} items={[...ITEMS]} />);

        await mountWindow();

        expect(screen.getByRole('listbox').scrollTop).toBe(centerOf(150));
    });

    test('a list that stops being virtualized meanwhile drops the requests', async () => {
        const props = {
            onMount: (api: ListApi) => {
                scrollTo150(api);
                // The tab stop is past the first rows: the focus waits for the window too
                api.focus();
            },
            selectionMode: 'single' as const,
            defaultSelectedIds: ['Item 150'],
        };
        const {rerender} = renderLate(props);
        expect(document.body).toHaveFocus();
        // Filtered down below the threshold, then back
        rerender(<Column Wrapper={LateWindow} {...props} items={ITEMS.slice(0, 50)} />);
        rerender(<Column Wrapper={LateWindow} {...props} />);

        await mountWindow();

        expect(screen.getByRole('listbox').scrollTop).toBe(0);
        expect(document.body).toHaveFocus();
    });

    test.each([
        ['in the first rows', '{ArrowDown}', 0, 'Item 2'],
        ['past the first rows', '{End}', endOf(200), 'Item 200'],
    ])(
        'a key to a row %s wins over the scroll, and its focus moves into the window',
        async (_, key, scrollTop, id) => {
            const user = userEvent.setup();
            renderLate({onMount: scrollTo150});
            await user.click(screen.getByRole('option', {name: 'Item 1'}));
            await user.keyboard(key);

            await mountWindow();

            expect(screen.getByRole('listbox').scrollTop).toBe(scrollTop);
            // The rows of the window are other elements than the first rows were
            expect(screen.getByRole('option', {name: id})).toHaveFocus();
        },
    );

    test('the reader scrolling the first rows drops the scroll asked for', async () => {
        renderLate({onMount: scrollTo150});

        fireEvent.wheel(screen.getByRole('listbox'));
        await mountWindow();

        expect(screen.getByRole('listbox').scrollTop).toBe(0);
    });

    test('the focus of a first row moves into the window without a cursor it did not show', async () => {
        const {states, renderItem} = createTracker();
        renderLate({onMount: (api) => api.focus({focusVisible: false}), renderItem});
        expect(states.get('Item 1')?.cursorVisible).toBe(false);

        await mountWindow();

        expect(screen.getByRole('option', {name: 'Item 1'})).toHaveFocus();
        expect(states.get('Item 1')?.cursorVisible).toBe(false);
    });

    test('a focus() that waited for the window comes once the refs of the row are set', async () => {
        const refs = new Map<string, HTMLElement | null>();
        const seen: Array<HTMLElement | null | undefined> = [];
        renderLate({
            selectionMode: 'single',
            defaultSelectedIds: ['Item 150'],
            onMount: (api) => api.focus(),
            renderItem: (ctx, helpers) => (
                <List.ItemView
                    {...helpers.getItemProps({
                        ref: (node: HTMLElement | null) => {
                            refs.set(ctx.id, node);
                        },
                        onFocus: () => {
                            seen.push(refs.get(ctx.id));
                        },
                    })}
                    {...helpers.getItemViewProps()}
                >
                    {ctx.content}
                </List.ItemView>
            ),
        });

        await mountWindow();

        const row = screen.getByRole('option', {name: 'Item 150'});
        expect(row).toHaveFocus();
        expect(seen).toEqual([row]);
    });

    test('a focus() of a row among the first rows supersedes a scroll asked for elsewhere', async () => {
        renderLate({
            onMount: (api) => {
                scrollTo150(api);
                api.focus();
            },
        });
        expect(screen.getByRole('option', {name: 'Item 1'})).toHaveFocus();

        await mountWindow();

        expect(screen.getByRole('listbox').scrollTop).toBe(0);
        expect(screen.getByRole('option', {name: 'Item 1'})).toHaveFocus();
    });

    test.each([
        ['lands in the window', false],
        ['does not take the focus from where it has gone since', true],
    ])('a focus() asked for a row past the first rows %s', async (_, moved) => {
        render(
            <React.Fragment>
                <Column
                    Wrapper={LateWindow}
                    selectionMode="single"
                    defaultSelectedIds={['Item 150']}
                    onMount={(api) => api.focus({scroll: 'center'})}
                />
                <input aria-label="Search" />
            </React.Fragment>,
        );
        expect(screen.queryByRole('option', {name: 'Item 150'})).not.toBeInTheDocument();
        if (moved) {
            act(() => screen.getByRole('textbox').focus());
        }

        await mountWindow();

        expect(
            moved ? screen.getByRole('textbox') : screen.getByRole('option', {name: 'Item 150'}),
        ).toHaveFocus();
        expect(screen.getByRole('listbox').scrollTop).toBe(moved ? 0 : centerOf(150));
    });
});

/** A page rendered on the server attaches the root of the list and mounts the window after it hydrates */
describe('List: apiRef while the page hydrates', () => {
    beforeAll(() => loader.loadVirtualizedListRoot());

    test('a scroll and a focus() asked for on mount land in the window', async () => {
        const ui = (
            <Column
                onMount={(api) => {
                    scrollTo150(api);
                    // Right after a scroll of your own: `none` lets it go on
                    api.focus({scroll: 'none'});
                }}
            />
        );
        const container = document.createElement('div');
        container.innerHTML = renderToString(<Provider theme="light">{ui}</Provider>);
        document.body.appendChild(container);

        render(ui, {container, hydrate: true});

        expect(screen.getByRole('listbox').scrollTop).toBe(centerOf(150));
        // The focus comes once the commit that brings the rows is over
        await waitFor(() => expect(screen.getByRole('option', {name: 'Item 1'})).toHaveFocus());
    });
});
