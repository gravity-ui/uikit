/**
 * The distance from the top of the scrollable content of the container to the top of the element,
 * summed along the `offsetParent` chain (the wrapper of a virtualized row is positioned). The chain
 * steps over a container that is not positioned: its own offset is taken off instead. Offsets
 * rather than rects: a popup that scales in while it opens would skew the latter
 */
export function getOffsetTopWithin(container: HTMLElement, element: HTMLElement): number {
    let top = 0;
    let current: HTMLElement | null = element;
    while (current && current !== container) {
        top += current.offsetTop;
        const offsetParent: Element | null = current.offsetParent;
        if (offsetParent === container) {
            break;
        }
        if (!(offsetParent instanceof HTMLElement)) {
            break;
        }
        if (offsetParent.contains(container)) {
            top -= container.offsetTop + container.clientTop;
            break;
        }
        top += offsetParent.clientTop;
        current = offsetParent;
    }
    return top;
}

/**
 * The scroll offset that brings a row into the viewport by the nearest edge, `undefined` when the
 * row is in view already. A row taller than the viewport shows its start when it comes from below
 * and its end when it comes from above, and is in view once it covers the viewport. A pixel of
 * slack: the scroll offset may be fractional, the offsets of the rows never are
 */
export function getNearestEdgeScrollOffset({
    start,
    end,
    scrollOffset,
    viewportSize,
}: {
    /** Where the row starts and ends in the scrollable content */
    start: number;
    end: number;
    scrollOffset: number;
    /** The scrollport (`clientHeight`): without the borders and the horizontal scrollbar */
    viewportSize: number;
}): number | undefined {
    const above = start < scrollOffset - 1;
    const below = end > scrollOffset + viewportSize + 1;
    if (above === below) {
        return undefined;
    }
    const fits = end - start <= viewportSize;
    const offset = above === fits ? start : end - viewportSize;
    return Math.abs(offset - scrollOffset) <= 1 ? undefined : offset;
}

/** Where a row is put in the scrollport: `nearest` moves it only when it is out of view */
export type ScrollIntoContainerAlign = 'nearest' | 'start' | 'center' | 'end';

/**
 * The scroll offset that puts a row where `align` says, `undefined` when it is there already.
 * `start`, `center` and `end` place the row whether it is in view or not; the offset is clamped to
 * the scroll range, so a row near an edge stops short of its place unless the content leaves room
 * for it (a padding of the container)
 */
export function getAlignedScrollOffset({
    start,
    end,
    scrollOffset,
    viewportSize,
    scrollSize,
    align,
}: {
    /** Where the row starts and ends in the scrollable content */
    start: number;
    end: number;
    scrollOffset: number;
    /** The scrollport (`clientHeight`): without the borders and the horizontal scrollbar */
    viewportSize: number;
    /** The height of the scrollable content (`scrollHeight`) */
    scrollSize: number;
    align: ScrollIntoContainerAlign;
}): number | undefined {
    let offset: number;
    switch (align) {
        case 'start':
            offset = start;
            break;
        case 'center':
            offset = Math.round(start + (end - start - viewportSize) / 2);
            break;
        case 'end':
            offset = end - viewportSize;
            break;
        default: {
            const nearest = getNearestEdgeScrollOffset({start, end, scrollOffset, viewportSize});
            if (nearest === undefined) {
                return undefined;
            }
            offset = nearest;
        }
    }
    const clamped = Math.min(Math.max(offset, 0), Math.max(scrollSize - viewportSize, 0));
    return Math.abs(clamped - scrollOffset) <= 1 ? undefined : clamped;
}
