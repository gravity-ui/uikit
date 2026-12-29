// jsdom has no layout: these mocks give TextEllipsis a fixed-width font and a root of a set width.

import {ELLIPSIS} from '../utils';

export const layout = {
    /** Width of one character of the text. */
    charWidth: 10,
    /** Width of the ellipsis. */
    ellipsisWidth: 10,
    /** Extra width of the rendered visible string over its slices (kerning at the joins). */
    overshoot: (_visibleText: string) => 0,
    /** Whether the full text is laid out (false: as under display: none). */
    rendered: true,
    /** Width of the root's content box. */
    width: 100,
};

const DEFAULT_LAYOUT = {...layout};

export function widthOf(text: string) {
    let width = 0;
    for (const char of text) {
        width += char === ELLIPSIS ? layout.ellipsisWidth : layout.charWidth * char.length;
    }
    return width;
}

function rect(width: number) {
    return {
        bottom: 0,
        height: 0,
        left: 0,
        right: width,
        toJSON: () => ({}),
        top: 0,
        width,
        x: 0,
        y: 0,
    } as DOMRect;
}

function rects(list: DOMRect[]) {
    return list as unknown as DOMRectList;
}

/** A ResizeObserver whose callback the test calls. */
export class FakeResizeObserver implements ResizeObserver {
    static instances: FakeResizeObserver[] = [];

    callback: ResizeObserverCallback;
    observed = new Set<Element>();

    constructor(callback: ResizeObserverCallback) {
        this.callback = callback;
        FakeResizeObserver.instances.push(this);
    }

    disconnect() {
        this.observed.clear();
    }

    observe(target: Element) {
        this.observed.add(target);
    }

    unobserve(target: Element) {
        this.observed.delete(target);
    }

    /** Reports a resize of `targets`, every observed element by default. */
    trigger(targets: Element[] = Array.from(this.observed)) {
        const entries = targets.map((target) => ({target}) as ResizeObserverEntry);
        this.callback(entries, this);
    }
}

/** The one shared observer: TextEllipsis creates it on the first mount and keeps it. */
export function getResizeObserver() {
    expect(FakeResizeObserver.instances).toHaveLength(1);
    return FakeResizeObserver.instances[0];
}

type RangeWithRects = {getClientRects?: () => DOMRectList};
type DocumentWithFonts = {fonts?: unknown};

/**
 * Installs the mocks before the first mount (the observer is a module singleton) and resets the
 * layout before each test.
 */
export function mockMeasurements() {
    const originalResizeObserver = window.ResizeObserver;
    let elementRects: jest.SpyInstance;
    let boundingRect: jest.SpyInstance;

    beforeAll(() => {
        window.ResizeObserver = FakeResizeObserver;
        Object.defineProperty(document, 'fonts', {configurable: true, value: new EventTarget()});

        // jsdom always returns an empty list, which means "not rendered".
        elementRects = jest
            .spyOn(Element.prototype, 'getClientRects')
            .mockImplementation(() => rects(layout.rendered ? [rect(1)] : []));

        // jsdom has no Range#getClientRects at all, so it cannot be spied on.
        (Range.prototype as RangeWithRects).getClientRects = function (this: Range) {
            const text = this.startContainer.textContent ?? '';
            return rects([rect(widthOf(text.slice(this.startOffset, this.endOffset)))]);
        };

        boundingRect = jest
            .spyOn(Element.prototype, 'getBoundingClientRect')
            .mockImplementation(function (this: Element) {
                if (this.classList.contains('g-text-ellipsis__full')) {
                    return rect(layout.width);
                }
                if (this.classList.contains('g-text-ellipsis__probe')) {
                    return rect(layout.ellipsisWidth);
                }
                // The full text is an inline block as wide as the text.
                if (this.parentElement?.classList.contains('g-text-ellipsis__full')) {
                    return rect(widthOf(this.textContent ?? ''));
                }
                if (this.parentElement?.classList.contains('g-text-ellipsis__visible')) {
                    const text = this.textContent ?? '';
                    return rect(widthOf(text) + layout.overshoot(text));
                }
                return rect(0);
            });
    });

    beforeEach(() => {
        Object.assign(layout, DEFAULT_LAYOUT);
    });

    afterAll(() => {
        window.ResizeObserver = originalResizeObserver;
        delete (document as DocumentWithFonts).fonts;
        elementRects.mockRestore();
        delete (Range.prototype as RangeWithRects).getClientRects;
        boundingRect.mockRestore();
    });
}

export function fontsLoaded() {
    (document.fonts as unknown as EventTarget).dispatchEvent(new Event('loadingdone'));
}
