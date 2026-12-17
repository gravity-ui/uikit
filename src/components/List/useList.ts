import * as React from 'react';

import {useControlledState, useLayoutEffect, useUniqId} from '../../hooks';
import {useDirection} from '../theme';
import {eventBroker} from '../utils/event-broker';
import {getAlignedScrollOffset, getOffsetTopWithin} from '../utils/scrollIntoContainer';
import {warnOnce} from '../utils/warn';
import {setScrollTop, watchScroll} from '../utils/watchScroll';

import {ListDndContext} from './DndContext';
import {useListVirtualization} from './VirtualizationContext';
import type {ListScrollToIndex, ListVirtualizationContextValue} from './VirtualizationContext';
import {navigateCells} from './cellNavigation';
import {composeItemProps} from './composeItemProps';
import {
    sanitizeDndProps,
    useDndRefStabilityTracker,
    useGridTabStopDevCheck,
    warnOnOverridesCollision,
} from './contractChecks';
import {LIST_FOCUS_OWNER_CHANNEL} from './focusOwnerChannel';
import {disableTextSelection, restoreTextSelection} from './textSelection';
import type {
    ListCellDOMProps,
    ListDndAdapter,
    ListDndProps,
    ListFocusOptions,
    ListItemActionEvent,
    ListItemContext,
    ListItemDOMProps,
    ListProps,
    ListPropsOverrides,
    ListRole,
    ListScrollAlign,
    ListScrollOptions,
} from './types';
import {useItemElementRegistry} from './useItemElementRegistry';
import {useListSelection} from './useListSelection';
import {useListTypeahead} from './useListTypeahead';
import {
    flattenItems,
    getNextActiveId,
    isDragTarget,
    isNavigable,
    isRowInView,
    isScrollContainer,
    isTextInputTarget,
} from './utils';
import type {ListNavigationCommand, ListRow} from './utils';

export type ListContainerDOMProps = React.HTMLAttributes<HTMLElement> & {
    ref: React.Ref<HTMLDivElement>;
};

/** Not a prop: `activedescendant` is turned on by `focusOwner` */
type ListFocusStrategy = 'roving' | 'activedescendant';

/** What in the list asked for the activity; none means the initial or a controlled one */
type ListActivationOrigin = 'keyboard' | 'pointer' | 'focus';

/** The list core (internal) */
export interface ListInstance<T> {
    /** The dnd adapter in effect: the `dnd` prop or, without it, the one of ListDndContext */
    dnd: ListDndAdapter<T> | null;
    /** draggingId or dropTarget present */
    dragActive: boolean;
    getCellProps(overrides?: ListPropsOverrides): ListCellDOMProps;
    getContainerProps(overrides?: ListPropsOverrides): ListContainerDOMProps;
    getItemContext(id: string): ListItemContext<T>;
    /** Everything getItemProps depends on that is not in ctx */
    getItemMemoKey(id: string): string;
    getItemProps(id: string, overrides?: ListPropsOverrides): ListItemDOMProps;
    /**
     * Rows the virtualizer must keep mounted: the tab stop (focus/Tab order) and section
     * headers (aria-describedby targets)
     */
    persistedRowIndexes: readonly number[];
    role: ListRole;
    /** For the root of the virtualization layer to call, see ListVirtualizedRootProps */
    setScrollToIndex: (scrollToIndex: ListScrollToIndex | null) => void;
    /** The layer this list renders through, or null: see useListVirtualization */
    virtualization: ListVirtualizationContextValue | null;
    visibleIds: string[];
}

const NAVIGATION_COMMANDS: Record<string, ListNavigationCommand> = {
    ArrowDown: 'next',
    ArrowUp: 'prev',
    Home: 'first',
    End: 'last',
    PageDown: 'pageNext',
    PageUp: 'pagePrev',
};

const publishClick = eventBroker.withEventPublisher('List');

export function useList<T>(props: ListProps<T>): ListInstance<T> {
    const {
        items,
        getItemId,
        getItemDisabled,
        getItemChildren,
        getItemContent,
        getItemTextValue,
        onItemAction,
        activateOnHover = true,
        selectionMode,
        role = 'listbox',
    } = props;

    const fallbackId = useUniqId();
    const listId = props.id ?? fallbackId;

    const focusOwner = props.focusOwner ?? null;
    const focusOwnerChannel = focusOwner ? focusOwner[LIST_FOCUS_OWNER_CHANNEL] : null;
    const focusStrategy: ListFocusStrategy = focusOwner ? 'activedescendant' : 'roving';
    // Cell navigation is roving-only: in activedescendant the arrows belong to the input
    const cellNavigation = role === 'grid' && focusStrategy === 'roving';
    const direction = useDirection();

    const dndFromContext = React.useContext(ListDndContext);
    if (props.dnd && dndFromContext && props.dnd !== dndFromContext) {
        warnOnce(
            '[List] Both the `dnd` prop and a ListDndContext above are present: the prop wins, the adapter of the context is ignored.',
        );
    }
    const dnd: ListDndAdapter<T> | null = props.dnd ?? dndFromContext ?? null;
    const draggingId = dnd ? (dnd.draggingId ?? null) : null;
    const dropTarget = dnd ? (dnd.dropTarget ?? null) : null;

    const [activeItemId, setActiveItemId] = useControlledState<string | null>(
        props.activeItemId,
        props.defaultActiveItemId ?? null,
        props.onActiveItemUpdate,
    );

    // Starts visible: a programmatic activation is drawn as the keyboard cursor
    const [cursorVisible, setCursorVisible] = React.useState(true);

    const containerRef = React.useRef<HTMLDivElement>(null);

    // Set between pointerdown/pointerup on a row: focus arriving then came from the mouse
    const pointerPressedRef = React.useRef(false);

    const pointerInsideRef = React.useRef(false);

    // The row a pointer move asked for since the activity last changed
    const hoverRequestedIdRef = React.useRef<string | null>(null);

    // A row holds focus; outlives the unmount of the row, which sends no blur
    const rowFocusedRef = React.useRef(false);

    // The last input was Tab: focus that arrives now entered by it (a tap focuses after pointerup)
    const tabPressedRef = React.useRef(false);

    // A press elsewhere ends the focus of a row that is gone
    React.useEffect(() => {
        const handleDocumentPointerDown = (event: PointerEvent) => {
            tabPressedRef.current = false;
            if (!(event.target instanceof Node) || !containerRef.current?.contains(event.target)) {
                rowFocusedRef.current = false;
            }
        };
        document.addEventListener('pointerdown', handleDocumentPointerDown, true);
        return () => document.removeEventListener('pointerdown', handleDocumentPointerDown, true);
    }, []);

    // Any key pressed while the list holds DOM focus brings the cursor back (capture: nested
    // widgets may stop propagation); bare modifiers do not count. Tab is noted for the entry
    React.useEffect(() => {
        const handleDocumentKeyDown = (event: KeyboardEvent) => {
            tabPressedRef.current = event.key === 'Tab';
            if (event.metaKey || event.ctrlKey || event.altKey) {
                return;
            }
            if (
                event.key === 'Shift' ||
                event.key === 'Control' ||
                event.key === 'Alt' ||
                event.key === 'Meta'
            ) {
                return;
            }
            if (
                containerRef.current !== null &&
                containerRef.current.contains(document.activeElement)
            ) {
                setCursorVisible(true);
            }
        };
        document.addEventListener('keydown', handleDocumentKeyDown, true);
        return () => document.removeEventListener('keydown', handleDocumentKeyDown, true);
    }, []);

    if (!props['aria-label'] && !props['aria-labelledby']) {
        warnOnce('[List] The list has no accessible name. Pass `aria-label` or `aria-labelledby`.');
    }

    const {rows, rowById, domIdToId, optionsCount} = React.useMemo(
        () =>
            flattenItems(listId, items, {
                getItemId,
                getItemDisabled,
                getItemChildren,
                getItemContent,
                getItemTextValue,
            }),
        [
            listId,
            items,
            getItemId,
            getItemDisabled,
            getItemChildren,
            getItemContent,
            getItemTextValue,
        ],
    );

    // By the rows, section headers included
    const virtualization = useListVirtualization(rows.length);
    const virtualized = virtualization !== null;

    const {selectedSet, toggleSelection, extendSelection, selectAllOptions} = useListSelection<T>(
        props,
        {rows, rowById},
    );

    // Selection first, onItemAction after — Shift gestures apply the row too
    const applyRow = (row: ListRow<T>, event: ListItemActionEvent, options?: {range?: boolean}) => {
        if (options?.range) {
            extendSelection(row);
        } else {
            toggleSelection(row);
        }
        onItemAction?.(row.id, row.item, event);
    };

    const dragActive = draggingId !== null || dropTarget !== null;

    const activeRow = activeItemId === null ? undefined : rowById.get(activeItemId);
    const activeOption = activeRow?.kind === 'item' ? activeRow : undefined;
    const effectiveActiveId = activeOption?.id;

    // The last requested id; not reset per commit: a controlled parent may echo asynchronously
    const requestedActiveIdRef = React.useRef<string | null>(null);
    // The same request with its origin, for one commit: a later echo counts as external
    const activationRequestRef = React.useRef<{id: string; origin: ListActivationOrigin} | null>(
        null,
    );
    const requestActive = (id: string, origin: ListActivationOrigin) => {
        requestedActiveIdRef.current = id;
        activationRequestRef.current = {id, origin};
        setActiveItemId(id);
    };

    // Without an active row the list is entered at the selection (react-aria)
    // Roving only: a focus owner (Select) picks its active row itself
    const entryIds = React.useMemo(() => {
        const navigable = rows.filter(isNavigable);
        const selected =
            focusStrategy === 'roving' ? navigable.filter((row) => selectedSet.has(row.id)) : [];
        return {
            first: (selected[0] ?? navigable[0])?.id,
            last: (selected[selected.length - 1] ?? navigable[navigable.length - 1])?.id,
        };
    }, [rows, selectedSet, focusStrategy]);

    // Read at event time by row handlers: memoized rows keep stale closures
    const latestRef = React.useRef({
        rowById,
        applyRow,
        requestActive,
        activateOnHover,
        dragActive,
        effectiveActiveId,
        cursorVisible,
        entryIds,
        virtualized,
    });
    latestRef.current = {
        rowById,
        applyRow,
        requestActive,
        activateOnHover,
        dragActive,
        effectiveActiveId,
        cursorVisible,
        entryIds,
        virtualized,
    };

    // The tab stop: the row Tab enters the list at
    const pinnedRowId = effectiveActiveId ?? entryIds.first;
    const pinnedRowIndex = pinnedRowId === undefined ? -1 : (rowById.get(pinnedRowId)?.index ?? -1);

    const persistedRowIndexes = React.useMemo(() => {
        const indexes = rows.filter((row) => row.kind === 'section').map((row) => row.index);
        if (pinnedRowIndex >= 0) {
            indexes.push(pinnedRowIndex);
        }
        return indexes;
    }, [rows, pinnedRowIndex]);

    // The functions of the latest render, for the stable callbacks and the api
    const implRef = React.useRef<{
        flushPendingFocus: () => void;
        focus: (options?: ListFocusOptions) => void;
        scrollToItem: (id: string, options?: ListScrollOptions) => void;
    } | null>(null);

    // A focus() asked for — or the focus a first row held — before the rows of the window are there:
    // the window mounts after the first rows, and its rows come a commit after it. It is carried out
    // once the tab stop is rendered, unless the focus has moved from where it was
    const pendingFocusRef = React.useRef<{options: ListFocusOptions; from: Element | null} | null>(
        null,
    );

    // A row element of the window has mounted: the tab stop a pending focus() waits for may be it.
    // The element is recorded while the other refs of the row are yet to be assigned — the focus
    // handlers of the row would see them empty — so the focus waits for the end of the commit
    const flushScheduledRef = React.useRef(false);
    const handleRowAttach = React.useCallback(() => {
        if (!pendingFocusRef.current || flushScheduledRef.current) {
            return;
        }
        flushScheduledRef.current = true;
        queueMicrotask(() => {
            flushScheduledRef.current = false;
            implRef.current?.flushPendingFocus();
        });
    }, []);
    const registry = useItemElementRegistry({rowById, onAttach: handleRowAttach});

    const scrollToIndexRef = React.useRef<ListScrollToIndex | null>(null);

    const dndRefTracker = useDndRefStabilityTracker({rowById});

    // Whether the active row was in view before the rows changed: kept up on every sync and scroll
    const activeInViewRef = React.useRef(false);

    // A scrollToItem asked for before the window of the virtualization layer has mounted: the
    // window starts at the top, so the request is repeated once it is there
    const pendingScrollRef = React.useRef<{id: string; align: ListScrollAlign} | null>(null);

    // The animation of a smooth scrollToItem in a plain root (the virtualization layer has its own).
    // Not stopped on unmount: the watch ends itself once the root is detached, while the effects
    // StrictMode runs twice would end the scroll a mount has asked for
    const stopScrollWatchRef = React.useRef<(() => void) | null>(null);

    // A list that is no longer virtualized has no window to carry the requests out in: a window
    // mounted later must not act on them
    useLayoutEffect(() => {
        if (!virtualized) {
            pendingScrollRef.current = null;
            pendingFocusRef.current = null;
        }
    }, [virtualized]);

    const dropPendingScroll = () => {
        pendingScrollRef.current = null;
    };

    /** A new scroll of the list, its own or asked for: the earlier requests are superseded */
    const supersedeScroll = React.useCallback(() => {
        pendingScrollRef.current = null;
        stopScrollWatchRef.current?.();
    }, []);

    /** Scrolls a root to a row of it that is rendered */
    const scrollRootToRow = React.useCallback(
        (container: HTMLElement, id: string, {align, behavior}: Required<ListScrollOptions>) => {
            const getTarget = () => {
                const element = registry.getElement(id);
                if (!element) {
                    return null;
                }
                const start = getOffsetTopWithin(container, element);
                return getAlignedScrollOffset({
                    start,
                    end: start + element.offsetHeight,
                    scrollOffset: container.scrollTop,
                    viewportSize: container.clientHeight,
                    scrollSize: container.scrollHeight,
                    align,
                });
            };
            if (behavior === 'smooth') {
                stopScrollWatchRef.current = watchScroll(container, getTarget, {behavior});
            } else {
                setScrollTop(container, getTarget() ?? container.scrollTop);
            }
        },
        [registry],
    );

    /**
     * The one route of a scroll to a row, the list's own and asked for alike: through the window of
     * the virtualization layer, in a root whose row is rendered, or — while the window is yet to
     * mount — as a request the window carries out (`queue`; the first rows are scrolled meanwhile).
     * A scroll supersedes the earlier ones. Returns whether there was a scroll to make. The row and
     * the mode come from the caller: the api passes those of the committed render, the index of a
     * row in a render React may still drop would be another row's on the screen
     */
    const routeScroll = React.useCallback(
        (
            row: ListRow<T>,
            windowed: boolean,
            {align, behavior, queue}: Required<ListScrollOptions> & {queue: boolean},
        ): boolean => {
            const {id} = row;
            const container = containerRef.current;
            const element = registry.getElement(id);
            const scrollToIndex = scrollToIndexRef.current;
            const awaitingWindow = windowed && !scrollToIndex;
            if (!(scrollToIndex || (container && element) || (awaitingWindow && queue))) {
                return false;
            }
            supersedeScroll();
            if (scrollToIndex) {
                scrollToIndex(row.index, {align, behavior});
            } else if (container && element) {
                scrollRootToRow(container, id, {
                    align,
                    behavior: awaitingWindow ? 'instant' : behavior,
                });
            }
            if (awaitingWindow && queue) {
                pendingScrollRef.current = {id, align};
            }
            return true;
        },
        [registry, scrollRootToRow, supersedeScroll],
    );

    /**
     * The list keeps its active row in view. A new activation is queued for a window yet to mount,
     * bringing the active row back (`restore`) is not. A root that does not scroll has only the page
     * to show the row with, and only a key of the list itself is a reason to move the page
     */
    const scrollToRow = React.useCallback(
        (id: string, {gesture, restore = false}: {gesture: boolean; restore?: boolean}) => {
            const {rowById: latestRows, virtualized: windowed} = latestRef.current;
            const row = latestRows.get(id);
            if (row) {
                routeScroll(row, windowed, {
                    align: 'nearest',
                    behavior: 'instant',
                    queue: !restore,
                });
            }
            const container = containerRef.current;
            const element = registry.getElement(id);
            if (
                gesture &&
                !scrollToIndexRef.current &&
                container &&
                element &&
                !isScrollContainer(container)
            ) {
                element.scrollIntoView?.({block: 'nearest'});
            }
            activeInViewRef.current = true;
        },
        [registry, routeScroll],
    );

    const scrollToItem = (
        id: string,
        {align = 'nearest', behavior = 'instant'}: ListScrollOptions = {},
    ) => {
        // The closures of the committed render (see implRef): its rows are those on the screen
        const row = rowById.get(id);
        const awaitingWindow = virtualized && !scrollToIndexRef.current;
        if (!row || !routeScroll(row, virtualized, {align, behavior, queue: true})) {
            return;
        }
        // An instant scroll has landed by now (the first frame of a window's is synchronous): the
        // active row is where it is going to be. Otherwise the scroll events on the way tell, and
        // until they do a render must not take the list back to the active row
        const container = containerRef.current;
        const activeElement =
            effectiveActiveId === undefined ? undefined : registry.getElement(effectiveActiveId);
        activeInViewRef.current =
            behavior === 'instant' && !awaitingWindow && container && activeElement
                ? isRowInView(container, activeElement)
                : effectiveActiveId === id;
    };

    // A window mounted in place of rows on screen (the first rows, a hydrated page, a crossed
    // threshold) starts at the top: a scrollToItem asked for meanwhile is repeated, otherwise the
    // active row the list kept in view is brought back into it. The DOM focus a row of the first
    // rows held is gone with them: the tab stop takes it over, as it does a focus() asked for
    // meanwhile
    const setScrollToIndex = React.useCallback(
        (scrollToIndex: ListScrollToIndex | null) => {
            scrollToIndexRef.current = scrollToIndex;
            if (!scrollToIndex) {
                return;
            }
            const {effectiveActiveId: activeId} = latestRef.current;
            const pending = pendingScrollRef.current;
            pendingScrollRef.current = null;
            if (pending && latestRef.current.rowById.has(pending.id)) {
                implRef.current?.scrollToItem(pending.id, {align: pending.align});
            } else if (activeId !== undefined && activeInViewRef.current) {
                scrollToRow(activeId, {gesture: false});
            }
            const focused = document.activeElement;
            if (rowFocusedRef.current && (focused === null || focused === document.body)) {
                // The cursor stays as it was on the first row: shown, or out until a key
                pendingFocusRef.current = {
                    options: {scroll: 'none', focusVisible: latestRef.current.cursorVisible},
                    from: focused,
                };
            }
            implRef.current?.flushPendingFocus();
        },
        [scrollToRow],
    );

    const syncedActiveIdRef = React.useRef<string | undefined>(undefined);

    /**
     * Focus follows the active row only while a row of THIS list holds DOM focus (react-aria
     * useSelectableItem): hover/controlled changes never steal it, a key focuses unconditionally.
     *
     * The scroll follows a key and an activity from the outside. A row activated by the pointer or
     * by focus is where the user put it, and the list does not move under them — nor under a
     * pointer resting on it, unless nothing was active: then the row is shown as on mount
     */
    const syncToActive = React.useCallback(
        (id: string, origin?: ListActivationOrigin) => {
            const element = registry.getElement(id);
            const keyboard = origin === 'keyboard';
            if (element && focusStrategy === 'roving') {
                const focused = document.activeElement;
                // Focus that went on elsewhere is not taken back
                const rowFocused =
                    rowFocusedRef.current &&
                    (focused === document.body ||
                        (containerRef.current !== null && containerRef.current.contains(focused)));
                // preventScroll: focus() would center the row in Chromium
                if ((keyboard || rowFocused) && focused !== element) {
                    element.focus({preventScroll: true});
                }
            }
            const appeared = syncedActiveIdRef.current === undefined;
            syncedActiveIdRef.current = id;
            if (keyboard || (origin === undefined && (appeared || !pointerInsideRef.current))) {
                scrollToRow(id, {gesture: keyboard});
            } else {
                activeInViewRef.current =
                    element !== undefined &&
                    containerRef.current !== null &&
                    isRowInView(containerRef.current, element);
            }
        },
        [focusStrategy, registry, scrollToRow],
    );

    // Driven by the ACTUAL activity: a controlled parent may reject the request
    useLayoutEffect(() => {
        if (effectiveActiveId === undefined) {
            syncedActiveIdRef.current = undefined;
            activeInViewRef.current = false;
            return;
        }
        const request = activationRequestRef.current;
        syncToActive(
            effectiveActiveId,
            request?.id === effectiveActiveId ? request.origin : undefined,
        );
    }, [effectiveActiveId, syncToActive]);

    // Rows that change move the active row without changing its id: it is brought back, unless
    // the reader has scrolled away from it since
    const previousRowsRef = React.useRef({rows, activeId: effectiveActiveId});
    useLayoutEffect(() => {
        const previous = previousRowsRef.current;
        previousRowsRef.current = {rows, activeId: effectiveActiveId};
        if (
            effectiveActiveId === undefined ||
            previous.activeId !== effectiveActiveId ||
            previous.rows === rows ||
            !activeInViewRef.current
        ) {
            return;
        }
        const element = registry.getElement(effectiveActiveId);
        if (
            element &&
            containerRef.current !== null &&
            isRowInView(containerRef.current, element)
        ) {
            return;
        }
        scrollToRow(effectiveActiveId, {gesture: false, restore: true});
    }, [rows, effectiveActiveId, registry, scrollToRow]);

    useLayoutEffect(() => {
        activationRequestRef.current = null;
    });

    const previousActiveIdRef = React.useRef(effectiveActiveId);
    useLayoutEffect(() => {
        hoverRequestedIdRef.current = null;
        const previousActiveId = previousActiveIdRef.current;
        previousActiveIdRef.current = effectiveActiveId;
        if (
            effectiveActiveId === undefined ||
            effectiveActiveId === previousActiveId ||
            effectiveActiveId === requestedActiveIdRef.current
        ) {
            return;
        }
        setCursorVisible(true);
    }, [effectiveActiveId]);

    const commitActive = (id: string | undefined) => {
        if (id === undefined) {
            return;
        }
        setCursorVisible(true);
        if (id === effectiveActiveId) {
            // Already active: no commit follows, sync focus/scroll here
            requestedActiveIdRef.current = id;
            syncToActive(id, 'keyboard');
            return;
        }
        requestActive(id, 'keyboard');
    };

    const typeahead = useListTypeahead<T>({
        rows,
        activeId: effectiveActiveId,
        onMatch: commitActive,
    });

    const handleNavigationKeys = (event: React.KeyboardEvent<HTMLElement>) => {
        const command = NAVIGATION_COMMANDS[event.key];
        if (command) {
            event.preventDefault();
            // Shift+↑/↓ extends the range without wrapping; multiple only
            const extendRange =
                event.shiftKey &&
                selectionMode === 'multiple' &&
                (command === 'next' || command === 'prev');
            const nextId = getNextActiveId(command, rows, effectiveActiveId, {
                wrap: !extendRange,
            });
            commitActive(nextId);
            if (extendRange && nextId !== undefined) {
                const nextRow = rowById.get(nextId);
                if (nextRow) {
                    extendSelection(nextRow);
                }
            }
            return;
        }

        // Ctrl/Cmd+A by key or physical KeyA (non-Latin layouts); roving + multiple only
        if (
            selectionMode === 'multiple' &&
            focusStrategy === 'roving' &&
            (event.ctrlKey || event.metaKey) &&
            !event.altKey &&
            !event.shiftKey &&
            (event.key.toLowerCase() === 'a' ||
                (event.code === 'KeyA' && !/^[a-z]$/i.test(event.key)))
        ) {
            event.preventDefault();
            selectAllOptions();
            return;
        }

        if (event.key === 'Enter') {
            if (activeOption && !activeOption.disabled) {
                event.preventDefault();
                applyRow(activeOption, event);
            }
            return;
        }

        if (event.key === ' ') {
            if (event.ctrlKey || event.metaKey || event.altKey) {
                return;
            }
            // APG: a space is part of the typeahead query while the buffer is not empty — otherwise
            // the search would stop at the first space of a label. A text owner never gets here:
            // characters go into the text instead of the search, so its query is always empty
            if (typeahead.hasQuery()) {
                event.preventDefault();
                event.stopPropagation();
                typeahead.handleChar(' ');
                return;
            }
            // A space types into a caret; an owner without one (a select-only trigger) gives it to the list
            if (isTextInputTarget(event.target)) {
                return;
            }
            event.preventDefault();
            if (!selectionMode) {
                return;
            }
            if (activeOption && !activeOption.disabled) {
                applyRow(activeOption, event, {range: event.shiftKey});
            }
            return;
        }

        // Typeahead runs unless the characters belong to a caret: a text owner is a filtering
        // combobox, while a select-only trigger has nothing to type into and searches the list
        if (
            !isTextInputTarget(event.target) &&
            event.key.length === 1 &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey
        ) {
            event.preventDefault();
            // A character the list took for its search must not reach the hotkeys of the app
            // around it: while the list is open, typing belongs to the list
            event.stopPropagation();
            typeahead.handleChar(event.key);
        }
    };

    // Only rows are listened to; in grid a cell hands over ←/→ only
    const handleContainerKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
        if (!(event.target instanceof HTMLElement) || event.defaultPrevented) {
            return;
        }
        if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) {
            // One tab stop: focus it synchronously and let the browser continue from there
            // (react-aria useSelectableCollection)
            const tabStop =
                pinnedRowId === undefined ? undefined : registry.getElement(pinnedRowId);
            if (tabStop && tabStop !== event.target) {
                tabStop.focus({preventScroll: true});
            }
            return;
        }
        if (!domIdToId.has(event.target.id)) {
            if (cellNavigation) {
                const rowElement = event.target.closest<HTMLElement>('[role="row"]');
                if (rowElement && domIdToId.has(rowElement.id)) {
                    navigateCells(event, rowElement, true, direction);
                }
            }
            return;
        }
        if (cellNavigation && navigateCells(event, event.target, false, direction)) {
            return;
        }
        handleNavigationKeys(event);
    };

    const handleFocusOwnerKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
        if (event.defaultPrevented) {
            return;
        }
        // APG editable combobox: in a text field Home/End belong to the caret, not to the list
        if ((event.key === 'Home' || event.key === 'End') && isTextInputTarget(event.target)) {
            return;
        }
        setCursorVisible(true);
        handleNavigationKeys(event);
    };

    useGridTabStopDevCheck({enabled: cellNavigation, rows, getElements: registry.elements});

    // No deps: the handler is recreated every render, the owner dedupes by value
    useLayoutEffect(() => {
        focusOwnerChannel?.connect({
            listId,
            activeDomId: activeOption?.domId,
            onKeyDown: handleFocusOwnerKeyDown,
        });
    });
    useLayoutEffect(() => () => focusOwnerChannel?.disconnect(), [focusOwnerChannel]);

    const composeWithDnd = <
        P extends React.HTMLAttributes<HTMLElement> & {ref?: React.Ref<HTMLElement>},
    >(
        baseProps: P,
        dndProps: ListDndProps | undefined,
        track: (ref: unknown) => void,
        overrides: ListPropsOverrides | undefined,
    ): P => {
        let withDnd = baseProps;
        if (dndProps) {
            const sanitized = sanitizeDndProps(dndProps);
            track(sanitized.ref);
            withDnd = composeItemProps(baseProps, sanitized, {forkRef: registry.forkRefCached});
        }
        return composeItemProps(withDnd, overrides, {forkRef: registry.forkRefCached});
    };

    const getContainerProps = (overrides?: ListPropsOverrides): ListContainerDOMProps => {
        const baseProps = {
            role,
            id: listId,
            'aria-label': props['aria-label'],
            'aria-labelledby': props['aria-labelledby'],
            'aria-multiselectable': selectionMode === 'multiple' || undefined,
            'aria-rowcount': role === 'grid' && virtualized ? optionsCount : undefined,
            'data-drag-active': dragActive ? '' : undefined,
            // A press anywhere in the list — a section header, the padding of the root, the
            // wrapper of a virtualized row — keeps the focus with the owner, the same way a press
            // on a row does. Without it a click beside a row takes the keyboard away from the
            // input and the list stops answering the arrows
            ...(focusStrategy === 'activedescendant'
                ? {
                      onMouseDown: (event: React.MouseEvent<HTMLElement>) => {
                          if (!isDragTarget(event.target)) {
                              event.preventDefault();
                          }
                      },
                  }
                : undefined),
            onKeyDown: handleContainerKeyDown,
            // Cursor is owned by the list holding DOM focus; moves within the root are not a departure
            onFocus: (event: React.FocusEvent<HTMLElement>) => {
                if (event.currentTarget.contains(event.relatedTarget)) {
                    return;
                }
                if (!pointerPressedRef.current) {
                    setCursorVisible(true);
                }
            },
            onBlur: (event: React.FocusEvent<HTMLElement>) => {
                if (event.currentTarget.contains(event.relatedTarget)) {
                    return;
                }
                setCursorVisible(false);
            },
            // The reader takes the scroll over: a scrollToItem waiting for the window is dropped.
            // Gestures rather than scroll events, which the scroll of the list fires as well
            onWheel: dropPendingScroll,
            onTouchStart: dropPendingScroll,
            onTouchMove: dropPendingScroll,
            onPointerDown: dropPendingScroll,
            onPointerEnter: () => {
                pointerInsideRef.current = true;
            },
            onPointerLeave: () => {
                pointerInsideRef.current = false;
            },
            // Only a pointer that moves puts the cursor out (react-aria useFocusVisible)
            onPointerMove: () => {
                if (latestRef.current.cursorVisible) {
                    setCursorVisible(false);
                }
            },
            onScroll: (event: React.UIEvent<HTMLElement>) => {
                const activeId = latestRef.current.effectiveActiveId;
                const element = activeId === undefined ? undefined : registry.getElement(activeId);
                activeInViewRef.current =
                    element !== undefined && isRowInView(event.currentTarget, element);
            },
            ref: containerRef,
        };
        warnOnOverridesCollision(overrides, 'getContainerProps');
        return composeWithDnd(
            baseProps,
            dnd?.getContainerDndProps?.(),
            dndRefTracker.trackContainerRef,
            overrides,
        ) as ListContainerDOMProps;
    };

    const getDndState = (row: ListRow<T>) =>
        dnd && row.kind === 'item'
            ? {
                  dragging: row.id === draggingId,
                  dropTarget: dropTarget?.id === row.id ? dropTarget.position : null,
              }
            : undefined;

    const getItemProps = (id: string, overrides?: ListPropsOverrides): ListItemDOMProps => {
        warnOnOverridesCollision(overrides, 'getItemProps');
        const row = rowById.get(id);
        if (!row) {
            warnOnce(
                `[List] \`getItemProps\` was called with an unknown item id "${id}" — it is not in \`items\`, so only the passed overrides were returned.`,
            );
            return (overrides ?? {}) as ListItemDOMProps;
        }

        if (row.kind === 'section') {
            // presentation alone leaves the text in the tree
            const baseProps = {
                id: row.domId,
                role: 'presentation',
                'aria-hidden': true,
                // The spacing above a header is driven by data rather than
                // :first-child: under virtualization every header is the first
                // child of its own wrapper
                'data-first-row': row.index === 0 ? '' : undefined,
                ref: registry.getItemRefCallback(id),
            };
            return composeItemProps(baseProps, overrides, {
                forkRef: registry.forkRefCached,
            }) as ListItemDOMProps;
        }

        const active = row.id === effectiveActiveId;
        const selected = selectionMode ? selectedSet.has(row.id) : undefined;
        const dndState = getDndState(row);
        const isGrid = role === 'grid';
        // activedescendant: rows leave the Tab order
        let tabIndex: number | undefined;
        if (focusStrategy === 'roving') {
            tabIndex = row.id === pinnedRowId ? 0 : -1;
        }
        const baseProps = {
            id: row.domId,
            role: isGrid ? 'row' : 'option',
            tabIndex,
            'aria-disabled': row.disabled || undefined,
            'aria-selected': selected,
            'aria-describedby': row.sectionDomId,
            'aria-setsize': virtualized && !isGrid ? optionsCount : undefined,
            'aria-posinset': virtualized && !isGrid ? row.posInSet : undefined,
            'aria-rowindex': virtualized && isGrid ? row.posInSet : undefined,
            'data-active': active ? '' : undefined,
            'data-disabled': row.disabled ? '' : undefined,
            'data-selected': selected ? '' : undefined,
            'data-dragging': dndState?.dragging ? '' : undefined,
            'data-drop-target': dndState?.dropTarget ?? undefined,
            ref: registry.getItemRefCallback(id),
            // Rows are not focusable here: keep focus with the owner (react-aria
            // preventFocusOnPress); a native draggable row needs the mousedown default
            ...(focusStrategy === 'activedescendant'
                ? {
                      onMouseDown: (event: React.MouseEvent<HTMLElement>) => {
                          if (!isDragTarget(event.target)) {
                              event.preventDefault();
                          }
                      },
                  }
                : undefined),
            // Text selection is suppressed for the duration of a press (textSelection.ts);
            // restore listens on the document
            onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
                const element = event.currentTarget;
                disableTextSelection(element);
                pointerPressedRef.current = true;
                const restore = () => {
                    document.removeEventListener('pointerup', restore, true);
                    document.removeEventListener('pointercancel', restore, true);
                    pointerPressedRef.current = false;
                    restoreTextSelection(element);
                };
                document.addEventListener('pointerup', restore, true);
                document.addEventListener('pointercancel', restore, true);
            },
            // Capture, so that the event reaches the subscribers even if a handler of the row
            // content stops the propagation later; a click of a key is not published
            onClickCapture: (event: React.MouseEvent<HTMLElement>) => {
                const currentRow = latestRef.current.rowById.get(id);
                if (!currentRow || currentRow.disabled) {
                    return;
                }
                publishClick({domEvent: event, eventId: 'click'});
            },
            onClick: (event: React.MouseEvent<HTMLElement>) => {
                const latest = latestRef.current;
                const currentRow = latest.rowById.get(id);
                if (!currentRow || currentRow.disabled || event.defaultPrevented) {
                    return;
                }
                setCursorVisible(false);
                latest.requestActive(currentRow.id, 'pointer');
                latest.applyRow(currentRow, event, {range: event.shiftKey});
            },
            onFocus: (event: React.FocusEvent<HTMLElement>) => {
                if (event.target === event.currentTarget) {
                    rowFocusedRef.current = true;
                }
                // The focus is in the list already: a focus() waiting for the window is done
                pendingFocusRef.current = null;
                const latest = latestRef.current;
                const currentRow = latest.rowById.get(id);
                if (!currentRow || currentRow.disabled) {
                    return;
                }
                const container = containerRef.current;
                const from = event.relatedTarget;
                if (
                    event.target === event.currentTarget &&
                    latest.effectiveActiveId === undefined &&
                    tabPressedRef.current &&
                    container !== null &&
                    !container.contains(from)
                ) {
                    // Shift+Tab from below enters at the last entry (react-aria)
                    const fromBelow =
                        from !== null &&
                        container.compareDocumentPosition(from) ===
                            Node.DOCUMENT_POSITION_FOLLOWING;
                    const entryId = fromBelow ? (latest.entryIds.last ?? id) : id;
                    latest.requestActive(entryId, 'keyboard');
                    return;
                }
                latest.requestActive(id, 'focus');
            },
            onBlur: (event: React.FocusEvent<HTMLElement>) => {
                if (event.target === event.currentTarget) {
                    rowFocusedRef.current = false;
                }
            },
            onPointerEnter: (event: React.PointerEvent<HTMLElement>) => {
                // Hover moves the activity; suspended while dragging (synthetic-drag libraries
                // would drag the highlight along)
                const latest = latestRef.current;
                const currentRow = latest.rowById.get(id);
                if (latest.dragActive || !currentRow || currentRow.disabled) {
                    return;
                }
                // Under the keyboard cursor the row may have come under a pointer at rest (react-aria)
                if (latest.cursorVisible && event.pointerType !== 'touch') {
                    return;
                }
                // The mouse puts the cursor out regardless of activateOnHover; leaving does not
                // bring it back
                setCursorVisible(false);
                if (!latest.activateOnHover) {
                    return;
                }
                latest.requestActive(currentRow.id, 'pointer');
            },
            onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
                const latest = latestRef.current;
                if (latest.cursorVisible) {
                    setCursorVisible(false);
                }
                const currentRow = latest.rowById.get(id);
                // A finger moves to scroll; a request the parent rejected is not repeated
                if (
                    event.pointerType === 'touch' ||
                    !latest.activateOnHover ||
                    latest.dragActive ||
                    !currentRow ||
                    currentRow.disabled ||
                    currentRow.id === latest.effectiveActiveId ||
                    currentRow.id === hoverRequestedIdRef.current
                ) {
                    return;
                }
                hoverRequestedIdRef.current = currentRow.id;
                latest.requestActive(currentRow.id, 'pointer');
            },
        };
        return composeWithDnd(
            baseProps,
            dnd?.getItemDndProps?.(row.id),
            (ref) => dndRefTracker.trackItemRef(row.id, ref),
            overrides,
        ) as unknown as ListItemDOMProps;
    };

    const getCellProps = (overrides?: ListPropsOverrides): ListCellDOMProps => {
        const baseProps = role === 'grid' ? {role: 'gridcell'} : {};
        return composeItemProps(baseProps, overrides, {
            forkRef: registry.forkRefCached,
        }) as ListCellDOMProps;
    };

    const getRow = (id: string): ListRow<T> => {
        const row = rowById.get(id);
        if (!row) {
            throw new Error(`[List] Unknown item id "${id}"`);
        }
        return row;
    };

    const getItemContext = (id: string): ListItemContext<T> => {
        const row = getRow(id);
        return {
            id: row.id,
            item: row.item,
            index: row.index,
            kind: row.kind,
            content: row.content,
            state: {
                active: row.id === effectiveActiveId,
                ...(row.id === effectiveActiveId ? {cursorVisible} : undefined),
                disabled: row.disabled,
                ...(selectionMode && row.kind === 'item'
                    ? {selected: selectedSet.has(row.id)}
                    : undefined),
                ...getDndState(row),
            },
        };
    };

    const getItemMemoKey = (id: string): string => {
        const row = getRow(id);
        const tabStop = row.id === pinnedRowId;
        const numbering =
            virtualized && row.kind === 'item' ? `${row.posInSet}/${optionsCount}` : '';
        return `${row.domId}|${tabStop ? 1 : 0}|${numbering}|${role}|${focusStrategy}|${row.sectionDomId ?? ''}`;
    };

    const visibleIds = React.useMemo(() => rows.map((row) => row.id), [rows]);

    /**
     * Enters the list at its tab stop, like Tab does from above. The row's own focus handler makes
     * it active; the flag of a Tab must not send it down the branch of a Tab entry, which picks the
     * row by the direction and scrolls by a key
     */
    const focus = (options: ListFocusOptions = {}) => {
        const {focusVisible = true, scroll = 'nearest'} = options;
        const container = containerRef.current;
        if (
            focusStrategy !== 'roving' ||
            container?.contains(document.activeElement) ||
            pinnedRowId === undefined
        ) {
            return;
        }
        const element = registry.getElement(pinnedRowId);
        if (!container || !element) {
            // The tab stop is always in the window of a virtualized list: it may be missing only
            // until the window mounts, or the rows of a window come — a commit after it. A hidden
            // root gets no rows at all, and a list nobody sees is not focused later
            if (
                virtualized &&
                (!scrollToIndexRef.current || !container || container.clientHeight > 0)
            ) {
                pendingFocusRef.current = {options, from: document.activeElement};
            }
            return;
        }
        if (scroll !== 'none') {
            // The root of a virtualized list is the scroll container whatever its styles say
            if (virtualized || isScrollContainer(container)) {
                scrollToItem(pinnedRowId, {align: scroll});
            } else {
                // Like a key: a root at full height has only the page to show the row with
                element.scrollIntoView?.({block: scroll});
            }
        }
        tabPressedRef.current = false;
        element.focus({preventScroll: true});
        // After the focus handler of the root, which brings the cursor in
        if (!focusVisible) {
            setCursorVisible(false);
        }
    };

    /** focus() again, once the window has mounted: it waits on while the tab stop is missing */
    const flushPendingFocus = () => {
        const pending = pendingFocusRef.current;
        if (!pending || !scrollToIndexRef.current) {
            return;
        }
        pendingFocusRef.current = null;
        if (document.activeElement === pending.from) {
            focus(pending.options);
        }
    };

    // The closures of a committed render only: a render React drops (a suspended transition) has
    // rows that are not on the screen. Set before the layout phase of the commit, where the rows
    // and the window call into it
    React.useInsertionEffect(() => {
        implRef.current = {flushPendingFocus, focus, scrollToItem};
    });

    React.useImperativeHandle(
        props.apiRef,
        () => ({
            focus: (options) => implRef.current?.focus(options),
            scrollToItem: (id, options) => implRef.current?.scrollToItem(id, options),
        }),
        [],
    );

    return {
        dnd,
        dragActive,
        getCellProps,
        getContainerProps,
        getItemContext,
        getItemMemoKey,
        getItemProps,
        persistedRowIndexes,
        role,
        setScrollToIndex,
        virtualization,
        visibleIds,
    };
}
