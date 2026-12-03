import {getAlignedScrollOffset, getNearestEdgeScrollOffset} from '../scrollIntoContainer';
import type {ScrollIntoContainerAlign} from '../scrollIntoContainer';

const VIEWPORT = 100;

const getOffset = (start: number, end: number, scrollOffset: number) =>
    getNearestEdgeScrollOffset({start, end, scrollOffset, viewportSize: VIEWPORT});

describe('getNearestEdgeScrollOffset', () => {
    test('a row below the viewport is brought to its bottom edge', () => {
        expect(getOffset(180, 200, 0)).toBe(100);
    });

    test('a row above the viewport is brought to its top edge', () => {
        expect(getOffset(60, 80, 200)).toBe(60);
    });

    test('a row in view is left where it is', () => {
        expect(getOffset(120, 140, 100)).toBeUndefined();
        // Flush with either edge
        expect(getOffset(100, 120, 100)).toBeUndefined();
        expect(getOffset(180, 200, 100)).toBeUndefined();
    });

    test('a row cut by an edge is brought in by that edge', () => {
        expect(getOffset(80, 100, 90)).toBe(80);
        expect(getOffset(180, 200, 90)).toBe(100);
    });

    test('a fraction of a pixel does not count', () => {
        expect(getOffset(100, 120, 100.5)).toBeUndefined();
        expect(getOffset(180, 200, 99.5)).toBeUndefined();
    });

    test('a row taller than the viewport shows its start from below and its end from above', () => {
        expect(getOffset(150, 300, 0)).toBe(150);
        expect(getOffset(150, 300, 400)).toBe(200);
    });

    test('a row taller than the viewport that covers it is left where it is', () => {
        expect(getOffset(150, 300, 170)).toBeUndefined();
    });
});

describe('getAlignedScrollOffset', () => {
    // Rows of 20px in a content of 1000px: the scroll range is [0, 900]
    const getAligned = (
        align: ScrollIntoContainerAlign,
        start: number,
        scrollOffset = 0,
        {end = start + 20, scrollSize = 1000} = {},
    ) =>
        getAlignedScrollOffset({
            start,
            end,
            scrollOffset,
            viewportSize: VIEWPORT,
            scrollSize,
            align,
        });

    test('start, center and end put the row at that place of the scrollport', () => {
        expect(getAligned('start', 400)).toBe(400);
        expect(getAligned('center', 400)).toBe(360);
        expect(getAligned('end', 400)).toBe(320);
    });

    test('start, center and end place a row that is in view already', () => {
        expect(getAligned('start', 450, 400)).toBe(450);
        expect(getAligned('center', 450, 400)).toBe(410);
        expect(getAligned('end', 450, 400)).toBe(370);
    });

    test('nearest moves a row only when it is out of view', () => {
        expect(getAligned('nearest', 450, 400)).toBeUndefined();
        expect(getAligned('nearest', 600, 400)).toBe(520);
        expect(getAligned('nearest', 300, 400)).toBe(300);
    });

    test('a row already in its place is left there, with a pixel of slack', () => {
        expect(getAligned('start', 400, 400)).toBeUndefined();
        expect(getAligned('center', 400, 360.5)).toBeUndefined();
        expect(getAligned('end', 400, 321)).toBeUndefined();
    });

    test('the offset is clamped to the scroll range', () => {
        expect(getAligned('center', 0)).toBeUndefined();
        expect(getAligned('center', 10, 50)).toBe(0);
        expect(getAligned('start', 980)).toBe(900);
        expect(getAligned('center', 980)).toBe(900);
    });

    test('a content with room around its rows lets the first and the last rows be centered', () => {
        // 50px of padding above the first row and below the last one
        expect(getAligned('center', 50, 0, {scrollSize: 1080})).toBe(10);
        expect(getAligned('center', 1010, 0, {scrollSize: 1080})).toBe(970);
    });

    test('a content shorter than the scrollport does not scroll', () => {
        expect(getAligned('end', 60, 0, {scrollSize: 80})).toBeUndefined();
    });
});
