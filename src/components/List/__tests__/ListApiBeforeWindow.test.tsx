import * as React from 'react';

import userEvent from '@testing-library/user-event';
import type * as ReactDOMServer from 'react-dom/server';

import {act, render, screen} from '../../../../test-utils/utils';
import {useLayoutEffect} from '../../../hooks';
import {ListVirtualizer} from '../../Virtualizer/ListVirtualizer';
import {VirtualizedListRoot} from '../../Virtualizer/VirtualizedListRoot';
import * as loader from '../../Virtualizer/loadVirtualizedListRoot';
import {Provider} from '../../theme/Provider';
import {List} from '../List';
import {ListVirtualizationContext} from '../VirtualizationContext';
import type {ListVirtualizedRootProps} from '../VirtualizationContext';
import type {ListApi, ListProps} from '../types';

import {mockLayout} from './helpers';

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

/**
 * The chunk of the window is loaded once per test file: this test comes first and sees it before it
 * has loaded
 */
describe('List: apiRef while the chunk of the window loads', () => {
    test('a scroll asked for on mount lands in the window', async () => {
        render(<Column onMount={(api) => api.scrollToItem('Item 150', {align: 'center'})} />);
        expect(loader.getLoadedVirtualizedListRoot()).toBeUndefined();

        await act(async () => {
            await loader.loadVirtualizedListRoot();
        });

        expect(screen.getByRole('listbox').scrollTop).toBe(centerOf(150));
    });
});

describe('List: apiRef before the window mounts', () => {
    // The window mounts when the test says so: a loading chunk would let it in at any await
    let windowMounted = false;
    const listeners = new Set<() => void>();
    const subscribe = (listener: () => void) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
    };

    function LateRoot(props: ListVirtualizedRootProps) {
        const mounted = React.useSyncExternalStore(subscribe, () => windowMounted);
        return mounted ? (
            <VirtualizedListRoot {...props} />
        ) : (
            <React.Fragment>{props.fallback}</React.Fragment>
        );
    }

    const context = {
        Root: LateRoot,
        estimateItemSize: ROW_HEIGHT,
        measure: true,
        minItemsCount: 0,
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

    /** Virtualizes a list of 100 rows and more, like `minItemsCount` of the wrapper */
    const thresholdContext = {...context, minItemsCount: 100};
    function LateWindowFrom100({children}: {children: React.ReactNode}) {
        return (
            <ListVirtualizationContext.Provider value={thresholdContext}>
                {children}
            </ListVirtualizationContext.Provider>
        );
    }

    const mountWindow = () =>
        act(() => {
            windowMounted = true;
            listeners.forEach((listener) => listener());
        });

    beforeEach(() => {
        windowMounted = false;
    });

    test('the latest scroll asked for lands in the window', () => {
        render(
            <Column
                Wrapper={LateWindow}
                onMount={(api) => {
                    api.scrollToItem('Item 150', {align: 'center'});
                    api.scrollToItem('Item 120', {align: 'start'});
                }}
            />,
        );

        mountWindow();

        expect(screen.getByRole('listbox').scrollTop).toBe(startOf(120));
    });

    test('a row gone by then is not scrolled to', () => {
        const onMount = (api: ListApi) => api.scrollToItem('Item 150', {align: 'center'});
        const {rerender} = render(<Column Wrapper={LateWindow} onMount={onMount} />);
        rerender(
            <Column
                Wrapper={LateWindow}
                onMount={onMount}
                items={ITEMS.filter((item) => item !== 'Item 150')}
            />,
        );

        mountWindow();

        expect(screen.getByRole('listbox').scrollTop).toBe(0);
    });

    test('new rows do not drop the scroll asked for the active row past the first rows', () => {
        // The list tries to bring its active row back when the rows change: it has nowhere to
        // scroll to yet, and the request must survive that
        const onMount = (api: ListApi) => api.scrollToItem('Item 150', {align: 'center'});
        const getColumn = () => (
            <Column
                Wrapper={LateWindow}
                onMount={onMount}
                items={[...ITEMS]}
                defaultActiveItemId="Item 150"
            />
        );
        const {rerender} = render(getColumn());
        rerender(getColumn());

        mountWindow();

        expect(screen.getByRole('listbox').scrollTop).toBe(centerOf(150));
    });

    test('a list that stops being virtualized meanwhile drops the requests', () => {
        const onMount = (api: ListApi) => {
            api.scrollToItem('Item 150', {align: 'center'});
            // The tab stop is past the first rows: the focus waits for the window too
            api.focus();
        };
        const getColumn = (items = ITEMS) => (
            <Column
                Wrapper={LateWindowFrom100}
                onMount={onMount}
                items={items}
                selectionMode="single"
                defaultSelectedIds={['Item 150']}
            />
        );
        const {rerender} = render(getColumn());
        expect(document.body).toHaveFocus();
        // Filtered down below the threshold, then back
        rerender(getColumn(ITEMS.slice(0, 50)));
        rerender(getColumn());

        mountWindow();

        expect(screen.getByRole('listbox').scrollTop).toBe(0);
        expect(document.body).toHaveFocus();
    });

    test('a key in the first rows wins over the scroll, and its focus moves into the window', async () => {
        const user = userEvent.setup();
        render(
            <Column
                Wrapper={LateWindow}
                onMount={(api) => api.scrollToItem('Item 150', {align: 'center'})}
            />,
        );
        await user.click(screen.getByRole('option', {name: 'Item 1'}));
        await user.keyboard('{ArrowDown}');

        mountWindow();

        expect(screen.getByRole('listbox').scrollTop).toBe(0);
        // The rows of the window are other elements than the first rows were
        expect(screen.getByRole('option', {name: 'Item 2'})).toHaveFocus();
    });

    test('a key to a row past the first rows wins over the scroll, and the window shows its row', async () => {
        const user = userEvent.setup();
        render(
            <Column
                Wrapper={LateWindow}
                onMount={(api) => api.scrollToItem('Item 150', {align: 'center'})}
            />,
        );
        await user.click(screen.getByRole('option', {name: 'Item 1'}));
        await user.keyboard('{End}');

        mountWindow();

        expect(screen.getByRole('listbox').scrollTop).toBe(endOf(200));
        expect(screen.getByRole('option', {name: 'Item 200'})).toHaveFocus();
    });

    test('a focus() of a row among the first rows supersedes a scroll asked for elsewhere', () => {
        render(
            <Column
                Wrapper={LateWindow}
                onMount={(api) => {
                    api.scrollToItem('Item 150', {align: 'center'});
                    api.focus();
                }}
            />,
        );
        expect(screen.getByRole('option', {name: 'Item 1'})).toHaveFocus();

        mountWindow();

        expect(screen.getByRole('listbox').scrollTop).toBe(0);
        expect(screen.getByRole('option', {name: 'Item 1'})).toHaveFocus();
    });

    test('a focus() asked for a row past the first rows lands in the window', () => {
        render(
            <Column
                Wrapper={LateWindow}
                selectionMode="single"
                defaultSelectedIds={['Item 150']}
                onMount={(api) => api.focus()}
            />,
        );
        expect(screen.queryByRole('option', {name: 'Item 150'})).not.toBeInTheDocument();

        mountWindow();

        expect(screen.getByRole('option', {name: 'Item 150'})).toHaveFocus();
        expect(screen.getByRole('listbox').scrollTop).toBe(endOf(150));
    });

    test('a focus() asked for meanwhile does not take the focus from where it has gone since', () => {
        render(
            <React.Fragment>
                <Column
                    Wrapper={LateWindow}
                    selectionMode="single"
                    defaultSelectedIds={['Item 150']}
                    onMount={(api) => api.focus()}
                />
                <input aria-label="Search" />
            </React.Fragment>,
        );
        const input = screen.getByRole('textbox');
        act(() => input.focus());

        mountWindow();

        expect(input).toHaveFocus();
    });
});

/** A page rendered on the server attaches the root of the list and mounts the window after it hydrates */
describe('List: apiRef while the page hydrates', () => {
    beforeAll(() => loader.loadVirtualizedListRoot());

    function hydrate(ui: React.ReactElement) {
        const container = document.createElement('div');
        container.innerHTML = renderToString(<Provider theme="light">{ui}</Provider>);
        document.body.appendChild(container);
        return render(ui, {container, hydrate: true});
    }

    test('a scroll asked for on mount lands in the window', () => {
        hydrate(<Column onMount={(api) => api.scrollToItem('Item 150', {align: 'center'})} />);

        expect(screen.getByRole('listbox').scrollTop).toBe(centerOf(150));
    });

    test('a focus() asked for on mount lands in the window', () => {
        hydrate(<Column onMount={(api) => api.focus()} />);

        expect(screen.getByRole('option', {name: 'Item 1'})).toHaveFocus();
    });
});
