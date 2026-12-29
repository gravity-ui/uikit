// Pure part of TextEllipsis: given a way to measure slices of the full text, find the visible string.
// No DOM here, so it is tested with a fake `measure`.

import type {TextEllipsisPosition} from './types';

export const ELLIPSIS = '…';

let segmenter: Intl.Segmenter | undefined;

/** Code-unit offsets of grapheme boundaries, from 0 to text.length inclusive. */
export function getGraphemeBoundaries(text: string): number[] {
    const boundaries = [0];
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
        segmenter ??= new Intl.Segmenter(undefined, {granularity: 'grapheme'});
        for (const {index, segment} of segmenter.segment(text)) {
            boundaries.push(index + segment.length);
        }
    } else {
        // Without Intl.Segmenter, code points: surrogate pairs stay whole, clusters may not.
        let offset = 0;
        for (const char of text) {
            offset += char.length;
            boundaries.push(offset);
        }
    }
    return boundaries;
}

export interface ComputeTextEllipsisParams {
    /** Width available for the text. */
    available: number;
    /** getGraphemeBoundaries(text). */
    boundaries: number[];
    /** Width of the ellipsis. */
    ellipsisWidth: number;
    /** Code units at the end that are removed last (snapped outward to a grapheme boundary). */
    keepEnd?: number;
    /** Code units at the start that are removed last (snapped outward to a grapheme boundary). */
    keepStart?: number;
    /** Width of text.slice(start, end); offsets are grapheme boundaries. */
    measure: (start: number, end: number) => number;
    /** Where the ellipsis goes inside the part between the kept start and end. */
    position: TextEllipsisPosition;
    /** The full text. */
    text: string;
}

export interface ComputeTextEllipsisResult {
    /** End (exclusive) of the code-unit range replaced by the ellipsis. */
    removedEnd: number;
    /** Start of the code-unit range replaced by the ellipsis. */
    removedStart: number;
    /** The visible string. */
    text: string;
    /** Whether part of the text is replaced by the ellipsis. */
    truncated: boolean;
}

type Cut = [cutStart: number, cutEnd: number];

function clamp(value: number, min: number, max: number) {
    return Math.min(max, Math.max(min, value));
}

function firstBoundaryAtOrAfter(boundaries: number[], offset: number) {
    let i = 0;
    while (i < boundaries.length - 1 && boundaries[i] < offset) {
        i++;
    }
    return i;
}

function lastBoundaryAtOrBefore(boundaries: number[], offset: number) {
    let i = boundaries.length - 1;
    while (i > 0 && boundaries[i] > offset) {
        i--;
    }
    return i;
}

export function computeTextEllipsis(params: ComputeTextEllipsisParams): ComputeTextEllipsisResult {
    const {available, boundaries: b, ellipsisWidth, measure, position, text} = params;
    const length = text.length;
    const count = b.length - 1;

    if (count === 0 || measure(0, length) <= available) {
        return {removedEnd: length, removedStart: length, text, truncated: false};
    }

    // Graphemes [0, head) and [tail, count) are removed last.
    const head = firstBoundaryAtOrAfter(b, clamp(params.keepStart ?? 0, 0, length));
    const tail = Math.max(
        head,
        lastBoundaryAtOrBefore(b, length - clamp(params.keepEnd ?? 0, 0, length)),
    );

    // Graphemes [cutStart, cutEnd) are replaced by the ellipsis.
    const fits = ([cutStart, cutEnd]: Cut) =>
        measure(0, b[cutStart]) + ellipsisWidth + measure(b[cutEnd], length) <= available;
    const build = ([cutStart, cutEnd]: Cut): ComputeTextEllipsisResult => ({
        removedEnd: b[cutEnd],
        removedStart: b[cutStart],
        text: text.slice(0, b[cutStart]) + ELLIPSIS + text.slice(b[cutEnd]),
        truncated: true,
    });

    // k graphemes of the middle stay visible, split around the ellipsis by `position`.
    const middle = tail - head;
    const cutForMiddle = (k: number): Cut => {
        if (position === 'end') {
            return [head + k, tail];
        }
        if (position === 'start') {
            return [head, tail - k];
        }
        return [head + Math.ceil(k / 2), tail - Math.floor(k / 2)];
    };

    if (middle > 0 && fits(cutForMiddle(0))) {
        let low = 0;
        let high = middle - 1;
        let best = 0;
        while (low <= high) {
            const mid = Math.floor((low + high) / 2);
            if (fits(cutForMiddle(mid))) {
                best = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return build(cutForMiddle(best));
    }

    // The kept parts do not fit even with the whole middle gone: cut into them, from the ellipsis
    // outwards, balanced between the two sides.
    const kept = head + (count - tail);
    const cutForKept = (j: number): Cut => {
        let left = Math.min(head, Math.ceil(j / 2));
        const right = Math.min(count - tail, j - left);
        left = Math.min(head, j - right);
        return [head - left, tail + right];
    };
    let low = 1;
    let high = kept;
    let best = -1;
    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        if (fits(cutForKept(mid))) {
            best = mid;
            high = mid - 1;
        } else {
            low = mid + 1;
        }
    }
    if (best === -1) {
        return {removedEnd: length, removedStart: 0, text: ELLIPSIS, truncated: true};
    }
    return build(cutForKept(best));
}
