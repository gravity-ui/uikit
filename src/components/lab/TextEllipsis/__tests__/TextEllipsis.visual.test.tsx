import type {Locator, Page} from '@playwright/test';

import {expect, test} from '~playwright/core';

import {TextEllipsis} from '../TextEllipsis';

import {TextEllipsisFlexRow, TextEllipsisGrid} from './helpersPlaywright';

const PATH = 'path/to/some/deeply/nested/folder/file-name.tsx';
const HEBREW = 'שלום עולם, זהו טקסט ארוך מאוד שצריך לקצר';
// Man, ZWJ, woman, ZWJ, girl: one grapheme.
const FAMILY = '\u{1F468}\u200D\u{1F469}\u200D\u{1F467}';
const EMOJI = `family-${FAMILY}-photo-album-2026-12-16.jpg`;

const POSITIONS = ['start', 'center', 'end'] as const;
const ALIGNMENTS = ['start', 'end'] as const;

/** Space between the text and the edge it is aligned to may only come from rounding. */
const EDGE_TOLERANCE = 0.5;
/** The visible string may be wider than its box only by the fit tolerance. */
const FIT_TOLERANCE = 0.05;

/** Waits until fonts are loaded and the strings of the last resize are painted. */
async function settle(page: Page) {
    await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(resolve));
        });
    });
}

async function setWidth(locator: Locator, width: number) {
    await locator.evaluate((element, value) => {
        (element as HTMLElement).style.setProperty('width', `${value}px`);
    }, width);
    await settle(locator.page());
}

/**
 * Geometry of the TextEllipsis inside `locator` (or of `locator` itself); the box of the string is
 * the content box of the root.
 */
function measure(locator: Locator) {
    return locator.evaluate((element) => {
        const root =
            element.closest('.g-text-ellipsis') ?? element.querySelector('.g-text-ellipsis');
        const box = root?.querySelector('.g-text-ellipsis__visible');
        const visible = box?.querySelector('bdi');
        if (!root || !box || !visible) {
            throw new Error('No TextEllipsis');
        }
        const style = getComputedStyle(box);
        const rootStyle = getComputedStyle(root);
        const rootRect = root.getBoundingClientRect();
        const left =
            rootRect.left +
            parseFloat(rootStyle.borderLeftWidth) +
            parseFloat(rootStyle.paddingLeft);
        const right =
            rootRect.right -
            parseFloat(rootStyle.borderRightWidth) -
            parseFloat(rootStyle.paddingRight);
        const textRect = visible.getBoundingClientRect();
        const alignedRight = (style.textAlign === 'end') !== (style.direction === 'rtl');
        return {
            gap: alignedRight ? right - textRect.right : textRect.left - left,
            measured: root.classList.contains('g-text-ellipsis_measured'),
            overflow: textRect.width - (right - left),
            rootWidth: root.getBoundingClientRect().width,
            text: visible.textContent ?? '',
            textWidth: textRect.width,
            truncated: root.classList.contains('g-text-ellipsis_truncated'),
        };
    });
}

/** The visible string keeps the logical start of the text, its logical end, or both. */
function expectLogicalSides(text: string, full: string, position: (typeof POSITIONS)[number]) {
    const [head, tail] = text.split('…');
    expect(text.split('…')).toHaveLength(2);
    expect(full.startsWith(head)).toBe(true);
    expect(full.endsWith(tail)).toBe(true);
    if (position === 'end') {
        expect(tail).toBe('');
        expect(head).not.toBe('');
    } else if (position === 'start') {
        expect(head).toBe('');
        expect(tail).not.toBe('');
    } else {
        expect(head).not.toBe('');
        expect(tail).not.toBe('');
    }
}

test.describe('TextEllipsis', () => {
    const grids = [
        {name: 'an LTR path in an LTR box', dir: 'ltr', text: PATH},
        {name: 'an LTR path in an RTL box', dir: 'rtl', text: PATH},
        {name: 'Hebrew in an RTL box', dir: 'rtl', text: HEBREW},
    ] as const;

    for (const {name, dir, text} of grids) {
        test(`the string is flush with the aligned edge: ${name}`, async ({mount, page}) => {
            await mount(<TextEllipsisGrid dir={dir} text={text} width={160} />);
            await settle(page);

            for (const position of POSITIONS) {
                for (const alignment of ALIGNMENTS) {
                    const qa = `${position}-${alignment}`;
                    const result = await measure(page.getByTestId(qa));
                    expect(result.measured, qa).toBe(true);
                    expect(result.truncated, qa).toBe(true);
                    expectLogicalSides(result.text, text, position);
                    expect(Math.abs(result.gap), qa).toBeLessThanOrEqual(EDGE_TOLERANCE);
                    expect(result.overflow, qa).toBeLessThanOrEqual(FIT_TOLERANCE);
                }
            }
        });
    }

    test('a change of the font of an ancestor recomputes the string', async ({mount, page}) => {
        await mount(
            <div data-qa="ancestor">
                <TextEllipsisGrid dir="ltr" text={PATH} width={160} />
            </div>,
        );
        await settle(page);
        const ancestor = page.getByTestId('ancestor');
        const qas = POSITIONS.flatMap((position) =>
            ALIGNMENTS.map((alignment) => `${position}-${alignment}`),
        );
        const initial = new Map<string, Awaited<ReturnType<typeof measure>>>();
        for (const qa of qas) {
            initial.set(qa, await measure(page.getByTestId(qa)));
        }

        const fonts = [
            {fontWeight: 'bold'},
            {letterSpacing: '1px'},
            {fontWeight: 'bold', letterSpacing: '0.5px'},
        ];
        for (const font of fonts) {
            await ancestor.evaluate((element, value) => {
                Object.assign((element as HTMLElement).style, value);
            }, font);
            await settle(page);

            for (const qa of qas) {
                const label = `${qa} with ${JSON.stringify(font)}`;
                const before = initial.get(qa);
                const result = await measure(page.getByTestId(qa));
                expect(result.rootWidth, label).toBeCloseTo(before?.rootWidth ?? 0, 1);
                expect(result.truncated, label).toBe(true);
                expect(result.overflow, label).toBeLessThanOrEqual(FIT_TOLERANCE);
                expect(Math.abs(result.gap), label).toBeLessThanOrEqual(EDGE_TOLERANCE);
            }

            await ancestor.evaluate((element) => {
                (element as HTMLElement).removeAttribute('style');
            });
            await settle(page);
            for (const qa of qas) {
                const result = await measure(page.getByTestId(qa));
                expect(result.text, `${qa} back from ${JSON.stringify(font)}`).toBe(
                    initial.get(qa)?.text,
                );
            }
        }
    });

    test('padding of the root keeps the string in its content box', async ({mount, page}) => {
        await mount(
            <div style={{display: 'flex', flexDirection: 'column', gap: 8, padding: 8}}>
                {(['ltr', 'rtl'] as const).map((dir) =>
                    POSITIONS.map((position) =>
                        ALIGNMENTS.map((alignment) => (
                            <div
                                key={`${dir}-${position}-${alignment}`}
                                dir={dir}
                                style={{width: 160, textAlign: alignment}}
                            >
                                <TextEllipsis
                                    qa={`${dir}-${position}-${alignment}`}
                                    position={position}
                                    style={{paddingInline: 12}}
                                >
                                    {PATH}
                                </TextEllipsis>
                            </div>
                        )),
                    ),
                )}
            </div>,
        );
        await settle(page);

        for (const dir of ['ltr', 'rtl']) {
            for (const position of POSITIONS) {
                for (const alignment of ALIGNMENTS) {
                    const qa = `${dir}-${position}-${alignment}`;
                    const result = await measure(page.getByTestId(qa));
                    expect(result.truncated, qa).toBe(true);
                    expectLogicalSides(result.text, PATH, position);
                    expect(Math.abs(result.gap), qa).toBeLessThanOrEqual(EDGE_TOLERANCE);
                    expect(result.overflow, qa).toBeLessThanOrEqual(FIT_TOLERANCE);
                }
            }
        }
    });

    test('a text that fits is rendered as is, at its own width', async ({mount, page}) => {
        await mount(
            <div style={{width: 300}}>
                <TextEllipsis qa="text">file-name.tsx</TextEllipsis>
            </div>,
        );
        await settle(page);

        const result = await measure(page.getByTestId('text'));
        expect(result.measured).toBe(true);
        expect(result.truncated).toBe(false);
        expect(result.text).toBe('file-name.tsx');
        expect(result.rootWidth).toBeLessThan(300);
        expect(Math.abs(result.rootWidth - result.textWidth)).toBeLessThanOrEqual(EDGE_TOLERANCE);
    });

    test('a flex item takes the space left by its siblings', async ({mount, page}) => {
        await mount(<TextEllipsisFlexRow text={PATH} width={240} />);
        await settle(page);

        const result = await measure(page.getByTestId('text'));
        expect(result.truncated).toBe(true);
        expectLogicalSides(result.text, PATH, 'center');
        expect(result.overflow).toBeLessThanOrEqual(FIT_TOLERANCE);

        const row = await page.getByTestId('row').boundingBox();
        const text = await page.getByTestId('text').boundingBox();
        const badge = await page.getByTestId('badge').boundingBox();
        if (!row || !text || !badge) {
            throw new Error('Not rendered');
        }
        expect(text.x + text.width).toBeLessThanOrEqual(badge.x);
        expect(badge.x + badge.width).toBeLessThanOrEqual(row.x + row.width + EDGE_TOLERANCE);
    });

    test('an emoji ZWJ sequence is never split', async ({mount, page}) => {
        await mount(
            <div data-qa="box" style={{width: 400}}>
                {POSITIONS.map((position) => (
                    <div key={position}>
                        <TextEllipsis qa={position} position={position}>
                            {EMOJI}
                        </TextEllipsis>
                    </div>
                ))}
            </div>,
        );
        const box = page.getByTestId('box');

        let truncated = 0;
        for (let width = 20; width <= 300; width += 10) {
            await setWidth(box, width);
            for (const position of POSITIONS) {
                const result = await measure(page.getByTestId(position));
                const rest = result.text.replace(FAMILY, '');
                expect(rest, `${position} at ${width}px`).not.toMatch(
                    /[\u200D\u{1F466}-\u{1F469}]/u,
                );
                expect(result.overflow, `${position} at ${width}px`).toBeLessThanOrEqual(
                    FIT_TOLERANCE,
                );
                if (result.truncated) {
                    truncated += 1;
                }
            }
        }
        expect(truncated).toBeGreaterThan(0);
    });

    test('selecting the instance selects the full text', async ({mount, page}) => {
        await mount(
            <div style={{width: 160}}>
                <TextEllipsis qa="text" position="center">
                    {PATH}
                </TextEllipsis>
            </div>,
        );
        await settle(page);
        expect((await measure(page.getByTestId('text'))).truncated).toBe(true);

        const selected = await page.getByTestId('text').evaluate((root) => {
            const selection = window.getSelection();
            selection?.selectAllChildren(root);
            return selection?.toString();
        });
        expect(selected).toBe(PATH);
    });

    test('a resize recomputes the string, and growing back restores the full text', async ({
        mount,
        page,
    }) => {
        await mount(
            <div data-qa="box" style={{width: 600}}>
                <TextEllipsis qa="text" position="center">
                    {PATH}
                </TextEllipsis>
            </div>,
        );
        await settle(page);
        const box = page.getByTestId('box');
        const text = page.getByTestId('text');

        const wide = await measure(text);
        expect(wide.truncated).toBe(false);
        expect(wide.text).toBe(PATH);

        await setWidth(box, 160);
        const narrow = await measure(text);
        expect(narrow.truncated).toBe(true);
        expectLogicalSides(narrow.text, PATH, 'center');
        expect(narrow.overflow).toBeLessThanOrEqual(FIT_TOLERANCE);

        await setWidth(box, 100);
        const narrower = await measure(text);
        expect(narrower.text.length).toBeLessThan(narrow.text.length);
        expect(narrower.overflow).toBeLessThanOrEqual(FIT_TOLERANCE);

        await setWidth(box, 600);
        const restored = await measure(text);
        expect(restored.truncated).toBe(false);
        expect(restored.text).toBe(PATH);
        expect(restored.rootWidth).toBeCloseTo(wide.rootWidth, 1);
    });

    test('render: positions and alignment', async ({mount, page, expectScreenshot}) => {
        await mount(<TextEllipsisGrid dir="ltr" text={PATH} width={160} />);
        await settle(page);

        await expectScreenshot({themes: ['light']});
    });

    test('render: RTL', async ({mount, page, expectScreenshot}) => {
        await mount(
            <div style={{display: 'flex', gap: 16}}>
                <TextEllipsisGrid dir="rtl" text={PATH} width={160} />
                <TextEllipsisGrid dir="rtl" text={HEBREW} width={160} />
            </div>,
        );
        await settle(page);

        await expectScreenshot({themes: ['light']});
    });

    test('render: flex row', async ({mount, page, expectScreenshot}) => {
        await mount(<TextEllipsisFlexRow text={PATH} width={240} />);
        await settle(page);

        await expectScreenshot({themes: ['light']});
    });
});
