import {createSmokeScenarios} from '@gravity-ui/playwright-tools/component-tests';

import {expect, test} from '~playwright/core';

import type {SheetProps} from '../Sheet';
import {DEFAULT_SHEET_QA, PINNED_HEADER_SCROLLER_QA} from '../__stories__/constants';
import {SheetQa} from '../constants';

import {hideTopBarCases, titleCases} from './cases';
import {QASheet} from './constants';
import {TestSheet} from './helpers';
import {SheetPinnedHeaderStories, SheetStories} from './helpersPlaywright';

// iPhone-like safe-area insets: sides wider than the 10px fallback, bottom > 0
const NOTCH_DEVICE_SAFE_AREA_INSETS = {top: 50, left: 44, right: 44, bottom: 34};

test.describe('Sheet', {tag: '@Sheet'}, () => {
    test('render story: <Default>', async ({page, mount, expectScreenshot}) => {
        await mount(<SheetStories.Default />);

        await page.getByRole('button').click();

        const sheetLocator = page.locator(`[data-qa=${DEFAULT_SHEET_QA}]`);

        await expect(sheetLocator).toBeVisible();

        await expectScreenshot({
            locator: sheetLocator,
            options: {animations: 'disabled'},
        });
    });

    test('focuses the input on request and completes the opening slide', async ({page, mount}) => {
        await page.emulateMedia({reducedMotion: 'no-preference'});
        await mount(<SheetStories.Default />);
        await page.getByText('Focus input on open').click();

        await page.evaluate(() => {
            document.addEventListener('transitionend', (event) => {
                if (
                    event.propertyName === 'transform' &&
                    event.target instanceof HTMLElement &&
                    event.target.matches('[role="dialog"]')
                ) {
                    event.target.setAttribute('data-slide-complete', 'true');
                }
            });
        });

        await page.getByRole('button', {name: 'Show modal'}).click();

        const sheet = page.getByRole('dialog');
        await expect(sheet.getByRole('textbox')).toBeFocused();
        await expect(sheet).toHaveAttribute('data-slide-complete', 'true');
    });

    test('safe-area: content padding on a device with a notch', async ({
        page,
        mount,
        expectScreenshot,
    }) => {
        await page.setViewportSize({width: 390, height: 844});

        // Set real env(safe-area-inset-*) via experimental CDP method
        const cdpSession = await page.context().newCDPSession(page);
        await cdpSession.send('Emulation.setSafeAreaInsetsOverride', {
            insets: NOTCH_DEVICE_SAFE_AREA_INSETS,
        });

        try {
            const root = await mount(<TestSheet />, {
                rootStyle: {
                    padding: 0,
                    width: '100%',
                    minHeight: '844px',
                },
            });

            await root.locator('button').click();
            await expect(page.locator(`[data-qa='${QASheet.content}']`)).toBeVisible();

            await expectScreenshot({
                themes: ['light'],
            });
        } finally {
            // The override survives page teardown and can affect the next test in this worker.
            await cdpSession.send('Emulation.setSafeAreaInsetsOverride', {
                insets: {top: 0, left: 0, right: 0, bottom: 0},
            });
            await cdpSession.detach();
        }
    });

    [
        {coefficient: undefined, height: 464, before: {top: 84, bottom: 844}},
        {coefficient: 0.5, height: 300, before: {top: 422, bottom: 844}},
    ].forEach(({coefficient, height, before}) => {
        test(`viewport resize: keeps the top edge and follows the new bottom at once, coefficient ${coefficient ?? 'default'}`, async ({
            page,
            mount,
        }) => {
            await page.setViewportSize({width: 390, height: 844});

            const root = await mount(
                <TestSheet alwaysFullHeight maxContentHeightCoefficient={coefficient} />,
                {rootStyle: {padding: 0, width: '100%', minHeight: '844px'}},
            );

            // Wait for the fully open position before changing the viewport.
            await page.evaluate((veilQa) => {
                document.addEventListener('transitionend', (event) => {
                    if (
                        event.target instanceof Element &&
                        event.target.matches(`[data-qa="${veilQa}"]`)
                    ) {
                        document.body.dataset.sheetOpened = 'true';
                    }
                });
            }, SheetQa.VEIL);
            await root.locator('button').click();
            await expect(page.locator('body')).toHaveAttribute('data-sheet-opened', 'true');

            const sheetTop = page.getByTestId(SheetQa.TOP);
            const contentArea = page.getByTestId(SheetQa.CONTENT_AREA);
            const getEdges = async () => {
                const [top, content] = await Promise.all([
                    sheetTop.boundingBox(),
                    contentArea.boundingBox(),
                ]);

                return {
                    top: Math.round(top?.y ?? 0),
                    bottom: Math.round((content?.y ?? 0) + (content?.height ?? 0)),
                };
            };

            expect(await getEdges()).toEqual(before);

            await page.setViewportSize({width: 390, height});
            await page.evaluate(
                () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve))),
            );

            expect(await getEdges()).toEqual({top: 84, bottom: height});
        });
    });

    test.describe('a part of the content scrolls on its own', () => {
        const VIEWPORT = {width: 390, height: 600};
        // 0.9 of the viewport without the top bar
        const MAX_CONTENT_HEIGHT = 520;
        const ROOT_STYLE = {padding: 0, width: '100%', minHeight: `${VIEWPORT.height}px`};

        test('keeps the title and the search in place while the list scrolls', async ({
            mount,
            page,
        }) => {
            await page.setViewportSize(VIEWPORT);
            await mount(<SheetPinnedHeaderStories.PinnedHeader />, {rootStyle: ROOT_STYLE});
            await page.getByRole('button', {name: 'Show sheet'}).click();

            const contentArea = page.getByTestId(SheetQa.CONTENT_AREA);
            const title = page.getByTestId(SheetQa.TITLE);
            const search = page.getByRole('textbox', {name: 'Search projects'});
            const list = page.getByTestId(PINNED_HEADER_SCROLLER_QA);

            await expect
                .poll(async () => (await contentArea.boundingBox())?.height)
                .toBe(MAX_CONTENT_HEIGHT);
            // The sheet has nothing to scroll: the list does
            expect(await contentArea.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0);
            expect(await list.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);

            const titleBox = await title.boundingBox();
            const searchBox = await search.boundingBox();

            await list.hover();
            await page.mouse.wheel(0, 300);
            await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);

            expect(await contentArea.evaluate((el) => el.scrollTop)).toBe(0);
            expect(await title.boundingBox()).toEqual(titleBox);
            expect(await search.boundingBox()).toEqual(searchBox);
        });

        test('grows and shrinks the sheet with the content, the title keeps its height', async ({
            mount,
            page,
        }) => {
            await page.setViewportSize(VIEWPORT);
            await mount(<SheetPinnedHeaderStories.PinnedHeader />, {rootStyle: ROOT_STYLE});
            await page.getByRole('button', {name: 'Show sheet'}).click();

            const contentArea = page.getByTestId(SheetQa.CONTENT_AREA);
            const title = page.getByTestId(SheetQa.TITLE);
            const search = page.getByRole('textbox', {name: 'Search projects'});
            const list = page.getByTestId(PINNED_HEADER_SCROLLER_QA);
            const getContentAreaHeight = async () => (await contentArea.boundingBox())?.height;

            await expect.poll(getContentAreaHeight).toBe(MAX_CONTENT_HEIGHT);
            const fullListTitleHeight = (await title.boundingBox())?.height;

            // Two projects left: Project 5 and Project 50
            await search.fill('Project 5');
            await expect.poll(getContentAreaHeight).toBeLessThan(MAX_CONTENT_HEIGHT);
            expect(await list.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0);
            expect((await title.boundingBox())?.height).toBe(fullListTitleHeight);

            await search.fill('');
            await expect.poll(getContentAreaHeight).toBe(MAX_CONTENT_HEIGHT);
        });

        test('leaves a block content to the scroll of the sheet, the padding at its end', async ({
            mount,
            page,
        }) => {
            await page.setViewportSize(VIEWPORT);
            const root = await mount(
                <TestSheet>
                    <div style={{height: 2000}} />
                </TestSheet>,
                {rootStyle: ROOT_STYLE},
            );
            await page.evaluate(() =>
                document.body.style.setProperty('--g-sheet-content-padding', '0 10px 30px'),
            );
            await root.locator('button').click();

            const contentArea = page.getByTestId(SheetQa.CONTENT_AREA);

            await expect
                .poll(async () => (await contentArea.boundingBox())?.height)
                .toBe(MAX_CONTENT_HEIGHT);
            expect(await contentArea.evaluate((el) => el.scrollHeight)).toBe(2030);
        });
    });

    createSmokeScenarios<Partial<Omit<SheetProps, 'open' | 'defaultOpen' | 'onOpenChange'>>>(
        {},
        {
            hideTopBar: hideTopBarCases,
            title: titleCases,
        },
    ).forEach(([title, props]) => {
        test(`smoke ${title}`, {tag: ['@smoke']}, async ({mount, page, expectScreenshot}) => {
            await page.setViewportSize({width: 500, height: 500});

            const root = await mount(<TestSheet {...props} />, {
                rootStyle: {
                    padding: 0,
                    width: '100%',
                    minHeight: '500px',
                },
            });

            await root.locator('button').click();
            await expect(page.locator(`[data-qa='${QASheet.content}']`)).toBeVisible();

            await expectScreenshot({
                themes: ['light'],
            });
        });
    });
});
