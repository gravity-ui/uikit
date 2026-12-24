import type * as React from 'react';

import {createSmokeScenarios} from '@gravity-ui/playwright-tools/component-tests';
import {expect} from '@playwright/experimental-ct-react';

import {test} from '~playwright/core';

import {Slider} from '../Slider';
import type {SliderProps} from '../types';

import {
    availableValuesCases,
    disabledCases,
    hasTooltipCases,
    invertedCases,
    marksCases,
    sizeCases,
    startPointCases,
    stepCases,
    validationStateCases,
} from './cases';

test.describe('Slider', {tag: '@Slider'}, () => {
    const defaultWrapStyle: React.CSSProperties = {
        width: 300,
        height: 50,
        paddingBottom: 20,
    };

    const defaultProps: SliderProps = {
        value: 40,
        min: 0,
        max: 100,
        onUpdate: () => {},
    };

    test('centers custom dots and extends the rail to the edges of a custom handle', async ({
        mount,
    }) => {
        const style = {
            width: 300,
            '--g-slider-handle-size': '40px',
            '--g-slider-dot-size': '10px',
        } as React.CSSProperties;
        const slider = await mount(<Slider style={style} marks={[0, 50, 100]} defaultValue={25} />);
        await expect(slider.getByRole('slider')).toHaveCSS('width', '40px');
        await expect(slider.locator('.rc-slider-dot').nth(1)).toHaveCSS('width', '10px');
        const [root, rail, dot] = await Promise.all([
            slider.locator('.g-slider').boundingBox(),
            slider.locator('.g-base-slider__rail').boundingBox(),
            slider.locator('.rc-slider-dot').nth(1).boundingBox(),
        ]);
        if (!root || !rail || !dot) {
            throw new Error('Failed to measure slider geometry');
        }
        expect(rail.x).toBe(root.x);
        expect(rail.width).toBe(root.width);
        expect(dot.y + dot.height / 2).toBe(rail.y + rail.height / 2);
    });

    test('applies the handle border color in disabled and invalid states', async ({mount}) => {
        const style = {'--g-slider-handle-border-color': 'rgb(10, 20, 30)'} as React.CSSProperties;
        const component = await mount(
            <div style={style}>
                <Slider disabled />
                <Slider validationState="invalid" />
            </div>,
        );
        const handles = component.getByRole('slider');
        await expect(handles).toHaveCount(2);
        for (const handle of await handles.all()) {
            await expect(handle).toHaveCSS('border-color', 'rgb(10, 20, 30)');
        }
    });

    test('describes invalid range handles with their help text and the error', async ({mount}) => {
        const descriptions: [string, string] = ['lower-help', 'upper-help'];
        const component = await mount(
            <div>
                <span id="lower-help">Minimum value</span>
                <span id="upper-help">Maximum value</span>
                <Slider
                    defaultValue={[20, 40]}
                    aria-describedby={descriptions}
                    validationState="invalid"
                    errorMessage="Value out of range"
                />
            </div>,
        );
        const [lower, upper] = await component.getByRole('slider').all();
        await expect(lower).toHaveAccessibleDescription('Minimum value Value out of range');
        await expect(upper).toHaveAccessibleDescription('Maximum value Value out of range');
    });

    test('keeps a read-only handle in place on keyboard, rail, mark and drag input', async ({
        mount,
        page,
    }) => {
        const updates: number[] = [];
        const completions: number[] = [];
        const component = await mount(
            <Slider<number>
                style={defaultWrapStyle}
                readOnly
                defaultValue={35}
                marks={[0, 50, 100]}
                onUpdate={(value) => updates.push(value)}
                onUpdateComplete={(value) => completions.push(value)}
            />,
        );
        const handle = component.getByRole('slider');
        await page.keyboard.press('Tab');
        await expect(handle).toBeFocused();
        await expect(handle).not.toHaveCSS('box-shadow', 'none');
        await handle.press('ArrowRight');
        await component.locator('.g-base-slider').click();
        await component.getByText('100', {exact: true}).click();
        const position = await handle.boundingBox();
        await handle.hover();
        await page.mouse.down();
        await component.getByText('0', {exact: true}).hover();
        expect(await handle.boundingBox()).toEqual(position);
        await page.mouse.up();

        await expect(handle).toHaveAttribute('aria-valuenow', '35');
        await expect(handle).toHaveCSS('cursor', 'default');
        expect(updates).toEqual([]);
        expect(completions).toEqual([]);
    });

    test('keeps focus on the active read-only range handle', async ({mount, page}) => {
        const component = await mount(
            <Slider style={defaultWrapStyle} readOnly defaultValue={[20, 40]} step={20} />,
        );
        const [lower, upper] = await component.getByRole('slider').all();
        await expect(component.locator('.g-base-slider')).toHaveCSS('touch-action', 'auto');
        await expect(lower).toHaveCSS('touch-action', 'auto');
        await page.keyboard.press('Tab');
        await expect(lower).toBeFocused();
        await page.keyboard.press('ArrowRight');
        await expect(lower).toBeFocused();

        await component.locator('.g-base-slider__rail').hover({position: {x: 220, y: 2}});
        await page.mouse.down();
        await expect(lower).toBeFocused();
        await expect(component.locator('.rc-slider-handle-dragging')).toHaveCount(0);
        await page.mouse.up();

        await lower.dragTo(upper);
        await expect(lower).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(upper).toBeFocused();
        await lower.click();
        await expect(lower).toBeFocused();
    });

    test('customizes the fill and labels with the slider CSS API', async ({mount}) => {
        const style = {
            width: 300,
            '--g-slider-track-visibility': 'visible',
            '--g-slider-track-body-color': 'transparent',
            '--g-slider-track-paint-width': '42px',
            '--g-slider-part-pointer-events': 'none',
            '--g-slider-mark-offset': '6px',
            '--g-slider-mark-line-height': '19px',
        } as React.CSSProperties;
        const component = await mount(
            <Slider style={style} defaultValue={35} validationState="invalid" />,
        );
        const track = component.locator('.g-base-slider__track');
        await expect(track).toBeVisible();
        await expect(track).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        expect(await track.evaluate((el) => getComputedStyle(el, '::before').width)).toBe('42px');
        await expect(component.getByRole('slider')).toHaveCSS('pointer-events', 'none');
        await expect(component.locator('.rc-slider-mark')).toHaveCSS('bottom', '6px');
        await expect(component.getByText('0', {exact: true})).toHaveCSS('line-height', '19px');
    });

    test('aligns the handle and tooltip when min and max match', async ({mount}) => {
        const style = {width: 300, '--g-slider-handle-inset': '7px'} as React.CSSProperties;
        const component = await mount(
            <Slider style={style} min={42} max={42} disabled tooltipDisplay="on" />,
        );
        await expect(component.getByRole('slider')).toHaveCSS('inset-inline-start', '7px');
        await expect(component.locator('.g-slider-tooltip')).toHaveCSS('inset-inline-start', '7px');
    });

    test('smoke', {tag: ['@smoke']}, async ({mount, expectScreenshot}) => {
        const smokeScenarios = createSmokeScenarios(defaultProps, {
            size: sizeCases,
            disabled: disabledCases,
            validationState: validationStateCases,
            tooltipDisplay: hasTooltipCases,
            marks: marksCases,
            step: stepCases,
            startPoint: startPointCases,
            inverted: invertedCases,
        });

        const availableValuesScenarios = createSmokeScenarios(
            {
                ...defaultProps,
                step: null,
                min: (availableValuesCases?.at(0)?.at(1) as number[]).at(0),
                max: (availableValuesCases?.at(0)?.at(1) as number[]).at(-1),
            },
            {
                marks: availableValuesCases,
            },
        );

        smokeScenarios.push(availableValuesScenarios[1]);

        await mount(
            <div>
                {smokeScenarios.map(([title, props]) => (
                    <div key={title}>
                        <h4>{title}</h4>
                        <div style={defaultWrapStyle}>
                            <Slider {...props} />
                        </div>
                    </div>
                ))}
            </div>,
        );

        await expectScreenshot({
            themes: ['light'],
        });
    });

    test('smoke with error', {tag: ['@smoke']}, async ({mount, expectScreenshot}) => {
        const smokeScenarios = createSmokeScenarios<SliderProps>(
            {
                ...defaultProps,
                validationState: 'invalid',
                errorMessage: 'Error message',
            },
            {
                tooltipDisplay: hasTooltipCases,
                marks: marksCases,
                step: stepCases,
            },
        );

        await mount(
            <div>
                {smokeScenarios.map(([title, props]) => (
                    <div key={title}>
                        <h4>{title}</h4>
                        <div style={defaultWrapStyle}>
                            <Slider {...props} />
                        </div>
                    </div>
                ))}
            </div>,
        );

        await expectScreenshot({
            themes: ['light'],
        });
    });

    const defaultRangeProps: SliderProps = {
        value: [20, 40],
        min: 0,
        max: 100,
        onUpdate: () => {},
    };

    test('smoke range value', {tag: ['@smoke']}, async ({mount, expectScreenshot}) => {
        const smokeScenarios = createSmokeScenarios<SliderProps>(defaultRangeProps, {
            size: sizeCases,
            disabled: disabledCases,
            validationState: validationStateCases,
            tooltipDisplay: hasTooltipCases,
            marks: marksCases,
            step: stepCases,
        });

        const availableValuesScenario = createSmokeScenarios(
            {
                ...defaultRangeProps,
                step: null,
                min: (availableValuesCases?.at(0)?.at(1) as number[]).at(0),
                max: (availableValuesCases?.at(0)?.at(1) as number[]).at(-1),
            },
            {
                marks: availableValuesCases,
            },
        );

        smokeScenarios.push(availableValuesScenario[1]);

        await mount(
            <div>
                {smokeScenarios.map(([title, props]) => (
                    <div key={title}>
                        <h4>{title}</h4>
                        <div style={defaultWrapStyle}>
                            <Slider {...props} />
                        </div>
                    </div>
                ))}
            </div>,
        );

        await expectScreenshot({
            themes: ['light'],
        });
    });

    test('smoke range value with error', {tag: ['@smoke']}, async ({mount, expectScreenshot}) => {
        const smokeScenarios = createSmokeScenarios<SliderProps>(
            {
                ...defaultRangeProps,
                validationState: 'invalid',
                errorMessage: 'Error message',
            },
            {
                tooltipDisplay: hasTooltipCases,
                marks: marksCases,
                step: stepCases,
            },
        );

        await mount(
            <div>
                {smokeScenarios.map(([title, props]) => (
                    <div key={title}>
                        <h4>{title}</h4>
                        <div style={defaultWrapStyle}>
                            <Slider {...props} />
                        </div>
                    </div>
                ))}
            </div>,
        );

        await expectScreenshot({
            themes: ['light'],
        });
    });
});
