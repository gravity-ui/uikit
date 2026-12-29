import {expect} from '@playwright/experimental-ct-react';

import {test} from '~playwright/core';

import {CONTROL_ERROR_ICON_QA} from '../../utils';

import {
    ErrorIconComparison,
    InsideErrorLayoutCases,
    ResizableInsideError,
} from './helpersPlaywright';
import {expectEndPaddingAndSeparation} from './utilsPlaywright';

test.use({
    launchOptions: {ignoreDefaultArgs: ['--hide-scrollbars']},
    // Fit the full matrix without screenshot-time viewport resizing, which hides classic scrollbars.
    viewport: {width: 1280, height: 2200},
});

test.describe('TextArea inside error layout', {tag: '@TextArea'}, () => {
    for (const scrollbar of ['hidden', 'classic'] as const) {
        for (const hasClear of [false, true]) {
            test(`reserves space with ${scrollbar} scrollbars and hasClear=${hasClear}`, async ({
                mount,
                expectScreenshot,
            }) => {
                const root = await mount(
                    <InsideErrorLayoutCases hasClear={hasClear} scrollbar={scrollbar} />,
                );

                for (const layout of await root.getByTestId('layout-case').all()) {
                    const fields = layout.locator('.g-text-area');
                    const overflowingControl = fields.nth(1).locator('textarea');
                    await expect(fields.nth(1)).toHaveClass(/g-text-area_has-scrollbar/);
                    await expect
                        .poll(() =>
                            overflowingControl.evaluate(
                                (element) =>
                                    (element as HTMLTextAreaElement).offsetWidth -
                                    element.clientWidth,
                            ),
                        )
                        .toBe(scrollbar === 'classic' ? 12 : 0);

                    const withoutScrollbar = await expectEndPaddingAndSeparation(fields.nth(0));
                    const withScrollbar = await expectEndPaddingAndSeparation(fields.nth(1));
                    expect(withScrollbar).toBeCloseTo(withoutScrollbar, 0);
                }

                if (!hasClear) {
                    await expectScreenshot({locator: root, themes: ['light']});
                }
            });
        }
    }

    for (const size of ['s', 'm', 'l', 'xl'] as const) {
        test(`matches TextInput error icon geometry for size ${size}`, async ({mount}) => {
            const root = await mount(<ErrorIconComparison size={size} hasClear />);
            const geometry = await root.evaluate((element, qa) => {
                return ['text-area', 'text-input'].map((name) => {
                    const field = element.querySelector(`.g-${name}`);
                    const svg = field?.querySelector(`[data-qa="${qa}"] svg`);
                    const clearButton = field?.querySelector('[aria-label="Clear"]');
                    if (!field || !svg || !clearButton) {
                        throw new Error('Both controls must render their error and clear icons');
                    }
                    const icon = svg.getBoundingClientRect();
                    const iconStyle = getComputedStyle(svg);
                    const paddingTop = parseFloat(iconStyle.paddingTop);
                    const paddingBottom = parseFloat(iconStyle.paddingBottom);
                    const clear = clearButton.getBoundingClientRect();
                    const bounds = field.getBoundingClientRect();
                    return {
                        center:
                            icon.y +
                            paddingTop +
                            (icon.height - paddingTop - paddingBottom) / 2 -
                            bounds.y,
                        end: bounds.right - icon.right + parseFloat(iconStyle.paddingRight),
                        clearEnd: bounds.right - clear.right,
                    };
                });
            }, CONTROL_ERROR_ICON_QA);

            expect(geometry[0].center).toBeCloseTo(geometry[1].center, 0);
            expect(geometry[0].end).toBeCloseTo(geometry[1].end, 0);
            expect(geometry[0].clearEnd).toBeCloseTo(geometry[1].clearEnd, 0);
        });
    }

    test('updates scrollbar compensation when its container resizes', async ({mount}) => {
        const root = await mount(<ResizableInsideError />);
        const field = root.locator('.g-text-area');
        const control = field.locator('textarea');
        const scrollbarWidth = () =>
            field.evaluate((element) =>
                getComputedStyle(element).getPropertyValue('--_--scrollbar-width'),
            );

        await expect(field).not.toHaveClass(/g-text-area_has-scrollbar/);
        await expect.poll(scrollbarWidth).toBe('0px');
        await root.getByRole('button', {name: 'Toggle width'}).click();
        await expect(field).toHaveClass(/g-text-area_has-scrollbar/);
        await expect.poll(scrollbarWidth).toBe('12px');
        await expectEndPaddingAndSeparation(field);

        await root.getByRole('button', {name: 'Toggle width'}).click();
        await expect(field).not.toHaveClass(/g-text-area_has-scrollbar/);
        await expect.poll(scrollbarWidth).toBe('0px');
        await expectEndPaddingAndSeparation(field);
        await expect(control).toHaveValue(
            'A long value that wraps when the container becomes narrower.',
        );
    });
});
