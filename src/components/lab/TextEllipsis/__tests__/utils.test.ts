import type {TextEllipsisPosition} from '../types';
import {ELLIPSIS, computeTextEllipsis, getGraphemeBoundaries} from '../utils';

const POSITIONS: TextEllipsisPosition[] = ['start', 'center', 'end'];

// Man, ZWJ, woman, ZWJ, girl: one grapheme, eight code units.
const FAMILY = '\u{1F468}\u200D\u{1F469}\u200D\u{1F467}';
// "e" and a combining acute accent: one grapheme, two code units.
const E_ACUTE = 'e\u0301';
// A surrogate pair: one grapheme, two code units.
const GRIN = '\u{1F600}';

interface TruncateOptions {
    /** 1 by default. */
    ellipsisWidth?: number;
    keepEnd?: number;
    keepStart?: number;
    /** Width of one grapheme; 1 by default. */
    widthOf?: (grapheme: string) => number;
}

function truncate(
    text: string,
    available: number,
    position: TextEllipsisPosition,
    {ellipsisWidth = 1, keepEnd, keepStart, widthOf = () => 1}: TruncateOptions = {},
) {
    const boundaries = getGraphemeBoundaries(text);
    const calls: [number, number][] = [];
    const measure = (start: number, end: number) => {
        calls.push([start, end]);
        let width = 0;
        for (let i = 1; i < boundaries.length; i++) {
            if (boundaries[i - 1] >= start && boundaries[i] <= end) {
                width += widthOf(text.slice(boundaries[i - 1], boundaries[i]));
            }
        }
        return width;
    };
    const result = computeTextEllipsis({
        available,
        boundaries,
        ellipsisWidth,
        keepEnd,
        keepStart,
        measure,
        position,
        text,
    });
    return {boundaries, calls, result};
}

function visible(...args: Parameters<typeof truncate>) {
    return truncate(...args).result.text;
}

function countGraphemes(text: string) {
    return getGraphemeBoundaries(text).length - 1;
}

describe('TextEllipsis utils', () => {
    describe('getGraphemeBoundaries', () => {
        test('returns a boundary after every character of plain text', () => {
            expect(getGraphemeBoundaries('abc')).toEqual([0, 1, 2, 3]);
        });

        test('returns only 0 for an empty string', () => {
            expect(getGraphemeBoundaries('')).toEqual([0]);
        });

        test('keeps an emoji ZWJ sequence, a combining mark and a surrogate pair whole', () => {
            expect(getGraphemeBoundaries(`a${FAMILY}b`)).toEqual([0, 1, 9, 10]);
            expect(getGraphemeBoundaries(`a${E_ACUTE}b`)).toEqual([0, 1, 3, 4]);
            expect(getGraphemeBoundaries(`a${GRIN}b`)).toEqual([0, 1, 3, 4]);
        });

        describe('without Intl.Segmenter', () => {
            // jest.replaceProperty refuses a function, and jest.spyOn cannot make it undefined.
            const descriptor = Object.getOwnPropertyDescriptor(Intl, 'Segmenter');

            beforeEach(() => {
                Object.defineProperty(Intl, 'Segmenter', {configurable: true, value: undefined});
            });

            afterEach(() => {
                Object.defineProperty(Intl, 'Segmenter', descriptor ?? {});
            });

            test('falls back to code points', () => {
                expect(getGraphemeBoundaries('abc')).toEqual([0, 1, 2, 3]);
                expect(getGraphemeBoundaries(`a${GRIN}b`)).toEqual([0, 1, 3, 4]);
                // The combining mark and the parts of the ZWJ sequence are code points of their own.
                expect(getGraphemeBoundaries(`a${E_ACUTE}b`)).toEqual([0, 1, 2, 3, 4]);
                expect(getGraphemeBoundaries(`a${FAMILY}b`)).toEqual([0, 1, 3, 4, 6, 7, 9, 10]);
            });

            test('never splits a surrogate pair', () => {
                const text = GRIN.repeat(4);
                expect(visible(text, 3, 'end')).toBe(`${GRIN}${GRIN}…`);
                expect(visible(text, 3, 'start')).toBe(`…${GRIN}${GRIN}`);
            });
        });
    });

    describe('computeTextEllipsis', () => {
        test('uses … as the ellipsis', () => {
            expect(ELLIPSIS).toBe('…');
        });

        test('returns text that fits as is', () => {
            expect(truncate('abcdefghij', 20, 'end').result).toEqual({
                removedEnd: 10,
                removedStart: 10,
                text: 'abcdefghij',
                truncated: false,
            });
        });

        test.each(POSITIONS)('returns text that fits exactly as is (%s)', (position) => {
            expect(truncate('abcdefghij', 10, position).result).toEqual({
                removedEnd: 10,
                removedStart: 10,
                text: 'abcdefghij',
                truncated: false,
            });
        });

        test.each(POSITIONS)('returns an empty text as is (%s)', (position) => {
            expect(truncate('', 0, position).result).toEqual({
                removedEnd: 0,
                removedStart: 0,
                text: '',
                truncated: false,
            });
        });

        test('cuts the end', () => {
            expect(truncate('abcdefghij', 6, 'end').result).toEqual({
                removedEnd: 10,
                removedStart: 5,
                text: 'abcde…',
                truncated: true,
            });
        });

        test('cuts the start', () => {
            expect(truncate('abcdefghij', 6, 'start').result).toEqual({
                removedEnd: 5,
                removedStart: 0,
                text: '…fghij',
                truncated: true,
            });
        });

        test('cuts the center, the odd grapheme going to the start', () => {
            expect(truncate('abcdefghij', 6, 'center').result).toEqual({
                removedEnd: 8,
                removedStart: 3,
                text: 'abc…ij',
                truncated: true,
            });
            expect(visible('abcdefghij', 7, 'center')).toBe('abc…hij');
        });

        test('fits by the measured widths, not by the number of graphemes', () => {
            // "m" is 2 wide, "i" is 1: the full text is 12 wide.
            const widthOf = (grapheme: string) => (grapheme === 'm' ? 2 : 1);
            expect(visible('mmmmiiii', 7, 'end', {widthOf})).toBe('mmm…');
            expect(visible('mmmmiiii', 7, 'start', {widthOf})).toBe('…miiii');
            expect(visible('mmmmiiii', 7, 'center', {widthOf})).toBe('mm…ii');
            expect(visible('mmmmiiii', 7, 'end', {ellipsisWidth: 2, widthOf})).toBe('mm…');
        });

        test('keeps the end (a file extension) and cuts before it', () => {
            expect(visible('archive.tar.gz', 10, 'end', {keepEnd: 7})).toBe('ar….tar.gz');
            expect(visible('archive.tar.gz', 10, 'center', {keepEnd: 7})).toBe('a…e.tar.gz');
            expect(visible('archive.tar.gz', 10, 'start', {keepEnd: 7})).toBe('…ve.tar.gz');
        });

        test('keeps the start and cuts after it', () => {
            expect(visible('archive.tar.gz', 10, 'start', {keepStart: 7})).toBe('archive…gz');
            expect(visible('archive.tar.gz', 10, 'end', {keepStart: 7})).toBe('archive.t…');
        });

        test('keeps the start and the end and cuts between them', () => {
            const keep = {keepEnd: 9, keepStart: 4};
            expect(visible('src/a/b/c/file.tsx', 16, 'center', keep)).toBe('src/a…c/file.tsx');
            expect(visible('src/a/b/c/file.tsx', 16, 'start', keep)).toBe('src/…/c/file.tsx');
            expect(visible('src/a/b/c/file.tsx', 16, 'end', keep)).toBe('src/a/…/file.tsx');
        });

        test('removes the whole middle when only the kept parts and the ellipsis fit', () => {
            const keep = {keepEnd: 9, keepStart: 4};
            expect(truncate('src/a/b/c/file.tsx', 14, 'center', keep).result).toEqual({
                removedEnd: 9,
                removedStart: 4,
                text: 'src/…/file.tsx',
                truncated: true,
            });
        });

        test('cuts into a kept part from the ellipsis side when it does not fit', () => {
            expect(visible('archive.tar.gz', 6, 'end', {keepEnd: 7})).toBe('…ar.gz');
            expect(visible('archive.tar.gz', 6, 'start', {keepStart: 7})).toBe('archi…');
        });

        test.each(POSITIONS)(
            'cuts into both kept parts from the ellipsis outwards, balanced (%s)',
            (position) => {
                const keep = {keepEnd: 9, keepStart: 4};
                // 13 kept graphemes, 9 fit next to the ellipsis: 2 go from each side.
                expect(truncate('src/a/b/c/file.tsx', 10, position, keep).result).toEqual({
                    removedEnd: 11,
                    removedStart: 2,
                    text: 'sr…ile.tsx',
                    truncated: true,
                });
                // 3 go: the extra one from the start side.
                expect(visible('src/a/b/c/file.tsx', 11, position, keep)).toBe('sr…file.tsx');
            },
        );

        test('cuts further into the other kept part when one side runs out', () => {
            // 2 + 9 kept graphemes, 5 fit next to the ellipsis: the 2 at the start go, and 4 at the end.
            const keep = {keepEnd: 9, keepStart: 2};
            expect(visible('src/a/b/c/file.tsx', 6, 'center', keep)).toBe('…e.tsx');
        });

        test('cuts overlapping or too long kept parts from the point where they meet', () => {
            expect(visible('abcdefghij', 6, 'center', {keepEnd: 8, keepStart: 8})).toBe('abcde…');
            expect(visible('abcdefghij', 6, 'start', {keepEnd: 20, keepStart: 20})).toBe('abcde…');
            expect(visible('abcdefghij', 6, 'start', {keepEnd: 20})).toBe('…fghij');
        });

        test.each(POSITIONS)(
            'returns only the ellipsis when it is all that fits (%s)',
            (position) => {
                expect(truncate('abc', 1, position).result).toEqual({
                    removedEnd: 3,
                    removedStart: 0,
                    text: '…',
                    truncated: true,
                });
                expect(truncate('abc', 1, position, {keepEnd: 1, keepStart: 1}).result).toEqual({
                    removedEnd: 3,
                    removedStart: 0,
                    text: '…',
                    truncated: true,
                });
            },
        );

        test.each(POSITIONS)('returns only the ellipsis when nothing fits (%s)', (position) => {
            expect(truncate('abc', 0.5, position).result).toEqual({
                removedEnd: 3,
                removedStart: 0,
                text: '…',
                truncated: true,
            });
            expect(visible('abc', 0.5, position, {keepEnd: 1, keepStart: 1})).toBe('…');
            expect(visible('abc', 0, position)).toBe('…');
        });

        test('never splits an emoji ZWJ sequence', () => {
            const text = `ab${FAMILY}cd`;
            expect(visible(text, 4, 'end')).toBe(`ab${FAMILY}…`);
            expect(visible(text, 3, 'end')).toBe('ab…');
            expect(visible(text, 4, 'start')).toBe(`…${FAMILY}cd`);
            expect(visible(text, 3, 'start')).toBe('…cd');
        });

        test('never splits a combining mark from its base', () => {
            const text = E_ACUTE.repeat(5);
            expect(visible(text, 3, 'end')).toBe(`${E_ACUTE}${E_ACUTE}…`);
            expect(visible(text, 3, 'start')).toBe(`…${E_ACUTE}${E_ACUTE}`);
            expect(visible(text, 4, 'center')).toBe(`${E_ACUTE}${E_ACUTE}…${E_ACUTE}`);
        });

        test('never splits a surrogate pair', () => {
            const text = GRIN.repeat(4);
            expect(visible(text, 3, 'end')).toBe(`${GRIN}${GRIN}…`);
            expect(visible(text, 3, 'start')).toBe(`…${GRIN}${GRIN}`);
        });

        test('keeps the whole cluster when a keep offset falls inside it', () => {
            // The family takes code units 2..10: keepStart 3 keeps all of it.
            expect(visible(`ab${FAMILY}cdefgh`, 6, 'start', {keepStart: 3})).toBe(`ab${FAMILY}…gh`);
            // The family takes code units 6..14 of 16: keepEnd 4 keeps all of it.
            expect(visible(`abcdef${FAMILY}gh`, 5, 'end', {keepEnd: 4})).toBe(`a…${FAMILY}gh`);
        });

        describe.each(POSITIONS)('at every width (%s)', (position) => {
            const texts = [
                'abcdefghij',
                `ab${FAMILY}cd${E_ACUTE}ef${GRIN}gh`,
                `${FAMILY}${FAMILY}${E_ACUTE}${GRIN}`,
            ];
            const keeps: TruncateOptions[] = [
                {},
                {keepEnd: 3},
                {keepStart: 3},
                {keepEnd: 5, keepStart: 2},
            ];

            test.each(texts)('measures and cuts only at grapheme boundaries: %s', (text) => {
                for (const keep of keeps) {
                    for (let available = 0; available <= 12; available++) {
                        const {boundaries, calls, result} = truncate(
                            text,
                            available,
                            position,
                            keep,
                        );
                        for (const [start, end] of calls) {
                            expect(boundaries).toContain(start);
                            expect(boundaries).toContain(end);
                        }
                        expect(boundaries).toContain(result.removedStart);
                        expect(boundaries).toContain(result.removedEnd);
                        expect(result.text).toBe(
                            result.truncated
                                ? `${text.slice(0, result.removedStart)}…${text.slice(result.removedEnd)}`
                                : text,
                        );
                    }
                }
            });

            test.each(texts)('never returns a string wider than the width: %s', (text) => {
                for (const keep of keeps) {
                    for (let available = 1; available <= 12; available++) {
                        const {result} = truncate(text, available, position, keep);
                        expect(countGraphemes(result.text)).toBeLessThanOrEqual(available);
                        expect(result.truncated).toBe(countGraphemes(text) > available);
                    }
                }
            });

            test('keeps as much of the text as fits', () => {
                const text = 'abcdefghij';
                for (let available = 1; available < text.length; available++) {
                    expect(countGraphemes(visible(text, available, position))).toBe(available);
                }
            });
        });
    });
});
