import * as React from 'react';

import tabbable from 'tabbable';

import {fireEvent, screen} from '../../../../test-utils/utils';
import {loadVirtualizedListRoot} from '../../Virtualizer/loadVirtualizedListRoot';
import {List} from '../List';
import type {ListItemContext, ListItemViewStateProps, ListProps} from '../types';
import {useListFocusOwner} from '../useListFocusOwner';

export const FRUITS = ['Apple', 'Banana', 'Cherry', 'Melon'];

export interface Project {
    id: string;
    name: string;
    disabled?: boolean;
}

export const PROJECTS: Project[] = [
    {id: 'p1', name: 'Alpha'},
    {id: 'p2', name: 'Beta', disabled: true},
    {id: 'p3', name: 'Gamma'},
];

export const GROUPS = [
    {id: 'recent', label: 'Recent', children: [{id: 'r1', label: 'First'}]},
    {
        id: 'all',
        label: 'All',
        children: [
            {id: 'a1', label: 'Second'},
            {id: 'a2', label: 'Third'},
        ],
    },
];

const realFocusable = tabbable.focusable;
const realTabbable = tabbable.tabbable;

/** jsdom has no layout: without this focusable()/tabbable() see every element as hidden */
export function mockTabbableDisplayCheck() {
    let focusableSpy: jest.SpyInstance;
    let tabbableSpy: jest.SpyInstance;

    beforeAll(() => {
        focusableSpy = jest
            .spyOn(tabbable, 'focusable')
            .mockImplementation((container, options) =>
                realFocusable(container, {...options, displayCheck: 'none'}),
            );
        tabbableSpy = jest
            .spyOn(tabbable, 'tabbable')
            .mockImplementation((container, options) =>
                realTabbable(container, {...options, displayCheck: 'none'}),
            );
    });

    afterAll(() => {
        focusableSpy.mockRestore();
        tabbableSpy.mockRestore();
    });
}

/**
 * The window of ListVirtualizer is a chunk of its own: loaded up front, the lists of the tests mount
 * it at once instead of their first rows
 */
export function preloadListVirtualizer() {
    beforeAll(() => loadVirtualizedListRoot());
}

/**
 * jsdom has no layout: the sizes tanstack reads through offsetHeight/offsetWidth (a row wrapper
 * answers for its row), the scrollport of the root the list reads through clientHeight, and where a
 * row of a window is — the top of its wrapper — for the list to tell whether it is in view
 */
export function mockLayout({
    viewport,
    row,
    section = row,
}: {
    viewport: number;
    row: number;
    section?: number;
}) {
    let offsetHeightSpy: jest.SpyInstance;
    let offsetTopSpy: jest.SpyInstance;
    let offsetWidthSpy: jest.SpyInstance;
    let clientHeightSpy: jest.SpyInstance;
    let scrollHeightSpy: jest.SpyInstance;

    beforeEach(() => {
        clientHeightSpy = jest
            .spyOn(Element.prototype, 'clientHeight', 'get')
            .mockImplementation(function (this: Element) {
                const role = this.getAttribute('role');
                return role === 'listbox' || role === 'grid' ? viewport : 0;
            });
        scrollHeightSpy = jest
            .spyOn(Element.prototype, 'scrollHeight', 'get')
            .mockImplementation(function (this: HTMLElement) {
                const sizer = this.firstElementChild as HTMLElement | null;
                return Math.max(this.clientHeight, parseFloat(sizer?.style.height || '0'));
            });
        offsetHeightSpy = jest
            .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
            .mockImplementation(function (this: HTMLElement) {
                const role = this.getAttribute('role');
                if (role === 'listbox' || role === 'grid') {
                    return viewport;
                }
                const inner = this.hasAttribute('data-index') ? this.firstElementChild : null;
                return inner?.getAttribute('role') === 'presentation' ? section : row;
            });
        offsetTopSpy = jest
            .spyOn(HTMLElement.prototype, 'offsetTop', 'get')
            .mockImplementation(function (this: HTMLElement) {
                const wrapper = this.parentElement;
                return wrapper?.hasAttribute('data-index') ? parseFloat(wrapper.style.top) : 0;
            });
        offsetWidthSpy = jest
            .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
            .mockReturnValue(300);
    });

    afterEach(() => {
        offsetHeightSpy.mockRestore();
        offsetTopSpy.mockRestore();
        offsetWidthSpy.mockRestore();
        clientHeightSpy.mockRestore();
        scrollHeightSpy.mockRestore();
    });
}

/**
 * The header row of a section: the label itself lives in an element of its own inside the row (the
 * one that clips a label too long for the popup), so the text node is not the row
 */
export function getSectionHeader(label: string): HTMLElement {
    const text = screen.getByText(label);
    const header = text.closest('[role="presentation"]');

    if (!(header instanceof HTMLElement)) {
        throw new Error(`No section header around the text "${label}"`);
    }

    return header;
}

/** `prefers-reduced-motion: reduce` matches; the other media queries do not */
export function spyOnReducedMotion() {
    return jest.spyOn(window, 'matchMedia').mockImplementation((media) => ({
        matches: media === '(prefers-reduced-motion: reduce)',
        media,
        onchange: null,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent: () => true,
    }));
}

/** jsdom does not scroll: scrollTop is set directly and the event is fired by hand */
export function scrollTo(element: HTMLElement, top: number) {
    Object.defineProperty(element, 'scrollTop', {configurable: true, writable: true, value: top});
    fireEvent.scroll(element);
}

/** Captures ctx.state and getItemViewProps() of every rendered row */
export function createTracker() {
    const states = new Map<string, ListItemContext<string>['state']>();
    const view = new Map<string, ListItemViewStateProps>();
    const renderItem: ListProps<string>['renderItem'] = (ctx, helpers) => {
        states.set(ctx.id, ctx.state);
        view.set(ctx.id, helpers.getItemViewProps());
        return (
            <List.ItemView {...helpers.getItemProps()} {...helpers.getItemViewProps()}>
                {ctx.content}
            </List.ItemView>
        );
    };
    return {states, view, renderItem};
}

/** An external focus owner: an input outside the list root (a mini combobox) */
export function ComboboxHarness({
    open = true,
    owner = 'input',
    ...listProps
}: {open?: boolean; owner?: 'input' | 'button'; items: readonly string[]} & Partial<
    ListProps<string>
>) {
    const focusOwner = useListFocusOwner();
    return (
        <React.Fragment>
            {owner === 'input' ? (
                <input {...focusOwner.getInputProps({'aria-label': 'Filter'})} />
            ) : (
                <button {...focusOwner.getInputProps({'aria-label': 'Trigger'})} />
            )}
            {open ? <List aria-label="Options" {...listProps} focusOwner={focusOwner} /> : null}
        </React.Fragment>
    );
}
