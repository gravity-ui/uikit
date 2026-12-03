import {expect} from '@playwright/experimental-ct-react';
import type {Page} from '@playwright/test';

import {test} from '~playwright/core';

import type {ListFocusOptions, ListScrollToItemOptions} from '../types';

import {ScrollTestList} from './scrollHelpersPlaywright';

// Where apiRef puts a row is a matter of layout, so it is tested in the browser: no screenshots,
// the tests read where the rows are. The root has borders, and every fourth row wraps.
// The config turns motion off for every test: the tests of a smooth scroll turn it back on

const OFF_THE_EDGE = 560;
/** Enough for the first and the last rows to reach the middle of the scrollport */
const ROOM = 140;

/** A row of the root by its id: an option, or a section header */
function readRow(page: Page, id: string) {
    return page.getByRole('listbox').evaluate((root, rowId) => {
        const top = root.getBoundingClientRect().top + root.clientTop;
        const bottom = top + root.clientHeight;
        const row = Array.from(
            root.querySelectorAll<HTMLElement>('[role="option"], [role="presentation"][id]'),
        ).find((element) => element.textContent?.split(' — ')[0] === rowId);
        const rect = row?.getBoundingClientRect();
        return {
            toTop: rect ? Math.round(rect.top - top) : null,
            toBottom: rect ? Math.round(bottom - rect.bottom) : null,
            toCenter: rect ? Math.round((rect.top + rect.bottom) / 2 - (top + bottom) / 2) : null,
            inViewport: Boolean(rect && rect.top >= -1 && rect.bottom <= window.innerHeight + 1),
            focused: Boolean(row && document.activeElement === row),
            scrollTop: Math.round(root.scrollTop),
            maxScrollTop: Math.round(root.scrollHeight - root.clientHeight),
            pageScroll: Math.round(window.scrollY),
        };
    }, id);
}

const scrollToItem = (page: Page, id: string, options?: ListScrollToItemOptions) =>
    page.evaluate(
        ([rowId, rowOptions]) => window.scrollTestControls.scrollToItem(rowId, rowOptions),
        [id, options] as const,
    );

const focusList = (page: Page, options?: ListFocusOptions) =>
    page.evaluate((focusOptions) => window.scrollTestControls.focus(focusOptions), options);

/** A pixel of slack: the offsets of the rows are rounded */
async function expectPlaced(
    page: Page,
    id: string,
    edge: 'toTop' | 'toCenter' | 'toBottom',
): Promise<void> {
    await expect
        .poll(async () => {
            const offset = (await readRow(page, id))[edge];
            return offset === null ? Infinity : Math.abs(offset);
        })
        .toBeLessThanOrEqual(1);
}

const allowMotion = (page: Page) => page.emulateMedia({reducedMotion: 'no-preference'});

/** The window of a virtualized list comes with a chunk of its own */
async function waitForRows(page: Page, virtualized: boolean) {
    if (virtualized) {
        await expect(page.getByRole('listbox').locator('[data-index]')).not.toHaveCount(0);
    }
}

/**
 * The scrollTop of the root before a smooth scrollToItem and on every frame for a while after it,
 * the first sample taken in the task of the call
 */
function sampleSmoothScroll(page: Page, id: string, align: ListScrollToItemOptions['align']) {
    return page.getByRole('listbox').evaluate(
        (root, [rowId, rowAlign]) =>
            new Promise<{before: number; samples: number[]}>((resolve) => {
                const before = root.scrollTop;
                const samples: number[] = [];
                window.scrollTestControls.scrollToItem(rowId, {
                    align: rowAlign as ListScrollToItemOptions['align'],
                    behavior: 'smooth',
                });
                const start = performance.now();
                const tick = () => {
                    samples.push(root.scrollTop);
                    if (performance.now() - start < 800) {
                        requestAnimationFrame(tick);
                    } else {
                        resolve({before, samples});
                    }
                };
                tick();
            }),
        [id, align] as const,
    );
}

/**
 * A glide rather than a jump: the call leaves the scroll where it was, the frames after it pass
 * through the way one after another, never stepping back. How many of them is up to the frame
 * rate, so only a few are asked for
 */
function expectGlide({before, samples}: {before: number; samples: number[]}) {
    const last = samples[samples.length - 1];
    const forward = Math.sign(last - before);
    expect(Math.abs(samples[0] - before)).toBeLessThanOrEqual(1);
    const between = samples.filter(
        (value) => (value - before) * forward > 2 && (last - value) * forward > 2,
    );
    expect(between.length).toBeGreaterThanOrEqual(2);
    samples.slice(1).forEach((value, index) => {
        expect((value - samples[index]) * forward).toBeGreaterThanOrEqual(-1);
    });
}

test.beforeEach(async ({page}) => {
    // Away from where the list is mounted
    await page.mouse.move(1200, 20);
});

for (const virtualized of [false, true]) {
    test.describe(
        `List: apiRef.scrollToItem (${virtualized ? 'virtualized' : 'plain'})`,
        {tag: '@List'},
        () => {
            test('start, center and end place the row in the scrollport', async ({mount, page}) => {
                await mount(<ScrollTestList virtualized={virtualized} wrap />);
                await waitForRows(page, virtualized);

                await scrollToItem(page, 'Item 101', {align: 'start'});
                await expectPlaced(page, 'Item 101', 'toTop');

                await scrollToItem(page, 'Item 101', {align: 'center'});
                await expectPlaced(page, 'Item 101', 'toCenter');

                await scrollToItem(page, 'Item 101', {align: 'end'});
                await expectPlaced(page, 'Item 101', 'toBottom');
            });

            test('nearest scrolls only a row out of view, to the edge it is beyond', async ({
                mount,
                page,
            }) => {
                await mount(<ScrollTestList virtualized={virtualized} wrap />);
                await waitForRows(page, virtualized);

                await scrollToItem(page, 'Item 100');
                await expectPlaced(page, 'Item 100', 'toBottom');
                const {scrollTop} = await readRow(page, 'Item 100');

                await scrollToItem(page, 'Item 99');
                await page.waitForTimeout(250);
                expect((await readRow(page, 'Item 99')).scrollTop).toBe(scrollTop);

                await scrollToItem(page, 'Item 50');
                await expectPlaced(page, 'Item 50', 'toTop');
            });

            test('the scroll is clamped at the edges', async ({mount, page}) => {
                await mount(<ScrollTestList virtualized={virtualized} wrap />);
                await waitForRows(page, virtualized);

                await scrollToItem(page, 'Item 200', {align: 'center'});
                await expect
                    .poll(async () => {
                        const view = await readRow(page, 'Item 200');
                        return view.scrollTop === view.maxScrollTop;
                    })
                    .toBe(true);

                await scrollToItem(page, 'Item 1', {align: 'center'});
                await expect.poll(async () => (await readRow(page, 'Item 1')).scrollTop).toBe(0);
            });

            test('with room around the rows, the first and the last rows are centered', async ({
                mount,
                page,
            }) => {
                await mount(<ScrollTestList virtualized={virtualized} wrap padding={ROOM} />);
                await waitForRows(page, virtualized);

                await scrollToItem(page, 'Item 200', {align: 'center'});
                await expectPlaced(page, 'Item 200', 'toCenter');

                await scrollToItem(page, 'Item 1', {align: 'center'});
                await expectPlaced(page, 'Item 1', 'toCenter');
            });

            test('a section header is a row to scroll to', async ({mount, page}) => {
                await mount(<ScrollTestList virtualized={virtualized} sections />);
                await waitForRows(page, virtualized);

                await scrollToItem(page, 'Section 10', {align: 'start'});

                await expectPlaced(page, 'Section 10', 'toTop');
            });

            test('the page does not move', async ({mount, page}) => {
                await mount(<ScrollTestList virtualized={virtualized} top={OFF_THE_EDGE} />);
                await waitForRows(page, virtualized);

                await scrollToItem(page, 'Item 150', {align: 'center'});

                await expectPlaced(page, 'Item 150', 'toCenter');
                expect((await readRow(page, 'Item 150')).pageScroll).toBe(0);
            });

            test('asked for on mount from a layout effect, it lands', async ({mount, page}) => {
                // A virtualized list shows its first rows until the chunk of its window arrives
                await mount(
                    <ScrollTestList
                        virtualized={virtualized}
                        wrap
                        scrollOnMount={{id: 'Item 150', align: 'center'}}
                    />,
                );
                await waitForRows(page, virtualized);

                await expectPlaced(page, 'Item 150', 'toCenter');
            });

            test('smooth glides to the row and lands on it', async ({mount, page}) => {
                await allowMotion(page);
                await mount(<ScrollTestList virtualized={virtualized} wrap />);
                await waitForRows(page, virtualized);

                expectGlide(await sampleSmoothScroll(page, 'Item 150', 'center'));
                await expectPlaced(page, 'Item 150', 'toCenter');
            });

            test('with nothing active, a smooth scroll starts where the list is', async ({
                mount,
                page,
            }) => {
                // The way a column of a time picker works: the list holds no focus, nothing is
                // active, and the value is shown by the scroll alone
                await allowMotion(page);
                await mount(<ScrollTestList virtualized={virtualized} wrap selectedId="Item 50" />);
                await waitForRows(page, virtualized);
                await scrollToItem(page, 'Item 50', {align: 'center'});
                await expectPlaced(page, 'Item 50', 'toCenter');

                expectGlide(await sampleSmoothScroll(page, 'Item 150', 'center'));
                await expectPlaced(page, 'Item 150', 'toCenter');
            });

            test('on a root that does not scroll, it leaves the page alone', async ({
                mount,
                page,
            }) => {
                test.skip(virtualized, 'The root of a virtualized list always scrolls');
                await mount(<ScrollTestList scrolling={false} />);

                await scrollToItem(page, 'Item 150', {align: 'center'});

                await page.waitForTimeout(250);
                expect((await readRow(page, 'Item 150')).pageScroll).toBe(0);
            });

            test('smooth lands upward through rows measured on the way', async ({mount, page}) => {
                await allowMotion(page);
                await mount(
                    <ScrollTestList
                        virtualized={virtualized}
                        wrap
                        scrollOnMount={{id: 'Item 190', align: 'start'}}
                    />,
                );
                await waitForRows(page, virtualized);
                await expectPlaced(page, 'Item 190', 'toTop');

                await scrollToItem(page, 'Item 10', {align: 'center', behavior: 'smooth'});

                await expectPlaced(page, 'Item 10', 'toCenter');
            });

            test('a key stops a smooth scroll', async ({mount, page}) => {
                await allowMotion(page);
                await mount(<ScrollTestList virtualized={virtualized} activateOnHover={false} />);
                await waitForRows(page, virtualized);
                await focusList(page);

                await scrollToItem(page, 'Item 150', {align: 'center', behavior: 'smooth'});
                await page.waitForTimeout(60);
                await page.keyboard.press('ArrowDown');
                await page.waitForTimeout(600);

                const view = await readRow(page, 'Item 2');
                expect(view.focused).toBe(true);
                expect(view.toTop).not.toBeNull();
                expect(view.toTop ?? -1).toBeGreaterThanOrEqual(0);
            });

            test('smooth is instant with prefers-reduced-motion', async ({mount, page}) => {
                // As the config has it, said here for the reader
                await page.emulateMedia({reducedMotion: 'reduce'});
                await mount(<ScrollTestList virtualized={virtualized} />);
                await waitForRows(page, virtualized);

                const {samples} = await sampleSmoothScroll(page, 'Item 150', 'center');

                // Already there in the task of the call
                expect(samples[0]).toBeGreaterThan(samples[samples.length - 1] - 40);
                await expectPlaced(page, 'Item 150', 'toCenter');
            });
        },
    );

    test.describe(
        `List: apiRef.focus (${virtualized ? 'virtualized' : 'plain'})`,
        {tag: '@List'},
        () => {
            test('enters at the selected row, where `scroll` says; the keyboard goes on from it', async ({
                mount,
                page,
            }) => {
                await mount(
                    <ScrollTestList virtualized={virtualized} wrap selectedId="Item 100" />,
                );
                await waitForRows(page, virtualized);

                await focusList(page, {scroll: 'center'});

                await expect.poll(async () => (await readRow(page, 'Item 100')).focused).toBe(true);
                await expectPlaced(page, 'Item 100', 'toCenter');
                await page.keyboard.press('ArrowDown');
                expect((await readRow(page, 'Item 101')).focused).toBe(true);
                await page.keyboard.press('Tab');
                expect((await readRow(page, 'Item 101')).focused).toBe(false);
                await page.keyboard.press('Shift+Tab');
                expect((await readRow(page, 'Item 101')).focused).toBe(true);
            });

            test('`scroll` puts the row at the start, at the end, by the nearest edge', async ({
                mount,
                page,
            }) => {
                await mount(
                    <ScrollTestList virtualized={virtualized} wrap selectedId="Item 100" />,
                );
                await waitForRows(page, virtualized);
                // The focus is taken out of the list between the calls: in it, focus() does nothing
                const leave = () =>
                    page.getByRole('listbox').evaluate((root) => {
                        (document.activeElement as HTMLElement | null)?.blur();
                        root.scrollTo({top: 0, behavior: 'instant'});
                    });

                await focusList(page, {scroll: 'start'});
                await expectPlaced(page, 'Item 100', 'toTop');

                await leave();
                await focusList(page, {scroll: 'end'});
                await expectPlaced(page, 'Item 100', 'toBottom');

                await leave();
                await focusList(page);
                await expectPlaced(page, 'Item 100', 'toBottom');
                expect((await readRow(page, 'Item 100')).focused).toBe(true);
            });

            test('a smooth scroll toward the row goes on after focus()', async ({mount, page}) => {
                await allowMotion(page);
                // Rows of one height: under virtualization a render after the scroll has settled
                // re-estimates the rows far above, which moves rows of variable height a little
                await mount(<ScrollTestList virtualized={virtualized} selectedId="Item 150" />);
                await waitForRows(page, virtualized);

                // `none` right after a scroll of your own...
                await page.evaluate(() => {
                    window.scrollTestControls.scrollToItem('Item 150', {
                        align: 'center',
                        behavior: 'smooth',
                    });
                    window.scrollTestControls.focus({scroll: 'none'});
                });
                await expectPlaced(page, 'Item 150', 'toCenter');
                expect((await readRow(page, 'Item 150')).focused).toBe(true);

                // ...and `nearest` while the row is in view on the way leave it to land
                await page.getByRole('listbox').evaluate((root) => {
                    (document.activeElement as HTMLElement | null)?.blur();
                    root.scrollTo({top: 0, behavior: 'instant'});
                });
                const atFocus = await page.getByRole('listbox').evaluate(
                    (root) =>
                        new Promise<number>((resolve) => {
                            window.scrollTestControls.scrollToItem('Item 150', {
                                align: 'center',
                                behavior: 'smooth',
                            });
                            const tick = () => {
                                const row =
                                    root.querySelector<HTMLElement>('[aria-selected="true"]');
                                const rect = row?.getBoundingClientRect();
                                const top = root.getBoundingClientRect().top + root.clientTop;
                                if (
                                    rect &&
                                    rect.top >= top &&
                                    rect.bottom <= top + root.clientHeight
                                ) {
                                    window.scrollTestControls.focus();
                                    resolve(root.scrollTop);
                                } else {
                                    requestAnimationFrame(tick);
                                }
                            };
                            tick();
                        }),
                );
                await expectPlaced(page, 'Item 150', 'toCenter');
                // focus() came while the scroll was still on its way
                expect((await readRow(page, 'Item 150')).scrollTop - atFocus).toBeGreaterThan(5);
            });

            test('`scroll: none` leaves the scroll as it is', async ({mount, page}) => {
                await mount(<ScrollTestList virtualized={virtualized} selectedId="Item 100" />);
                await waitForRows(page, virtualized);

                await focusList(page, {scroll: 'none'});

                await expect.poll(async () => (await readRow(page, 'Item 100')).focused).toBe(true);
                await page.waitForTimeout(250);
                expect((await readRow(page, 'Item 100')).scrollTop).toBe(0);
                expect((await readRow(page, 'Item 100')).pageScroll).toBe(0);
            });
        },
    );
}

test.describe('List: apiRef.focus on a root that does not scroll', {tag: '@List'}, () => {
    test('the page brings the row on screen, as it does for Tab', async ({mount, page}) => {
        await mount(<ScrollTestList scrolling={false} selectedId="Item 150" />);

        await focusList(page);

        await expect.poll(async () => (await readRow(page, 'Item 150')).focused).toBe(true);
        expect((await readRow(page, 'Item 150')).inViewport).toBe(true);
    });
});
