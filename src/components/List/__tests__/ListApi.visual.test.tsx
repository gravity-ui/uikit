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

/** The scrollTop of the root on every frame for a while, starting right after `action` */
function sampleScroll(page: Page, action: string) {
    return page.getByRole('listbox').evaluate(
        (root, [id, align]) =>
            new Promise<number[]>((resolve) => {
                const samples: number[] = [];
                window.scrollTestControls.scrollToItem(id, {
                    align: align as ListScrollToItemOptions['align'],
                    behavior: 'smooth',
                });
                const start = performance.now();
                const tick = () => {
                    samples.push(root.scrollTop);
                    if (performance.now() - start < 600) {
                        requestAnimationFrame(tick);
                    } else {
                        resolve(samples);
                    }
                };
                tick();
            }),
        action.split(':'),
    );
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

                const samples = await sampleScroll(page, 'Item 150:center');

                const last = samples[samples.length - 1];
                expect(samples[1]).toBeLessThan(last / 2);
                // No step back on the way
                samples.slice(1).forEach((value, index) => {
                    expect(value).toBeGreaterThanOrEqual(samples[index] - 1);
                });
                await expectPlaced(page, 'Item 150', 'toCenter');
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

                const samples = await sampleScroll(page, 'Item 150:center');

                // Already there in the frame of the call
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

            test('`scroll: none` leaves the scroll as it is', async ({mount, page}) => {
                await mount(<ScrollTestList virtualized={virtualized} selectedId="Item 100" />);
                await waitForRows(page, virtualized);

                await focusList(page, {scroll: 'none'});

                await expect.poll(async () => (await readRow(page, 'Item 100')).focused).toBe(true);
                await page.waitForTimeout(250);
                expect((await readRow(page, 'Item 100')).scrollTop).toBe(0);
                expect((await readRow(page, 'Item 100')).pageScroll).toBe(0);
            });

            test('a centered selection is not moved by a smooth scroll of a list with nothing active', async ({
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

                const samples = await sampleScroll(page, 'Item 150:center');

                // Starts where the list was, with no jump to an edge first
                expect(Math.abs(samples[1] - samples[0])).toBeLessThan(
                    (samples[samples.length - 1] - samples[0]) / 2,
                );
                await expectPlaced(page, 'Item 150', 'toCenter');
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
