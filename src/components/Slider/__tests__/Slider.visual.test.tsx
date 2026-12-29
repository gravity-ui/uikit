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
            ...defaultWrapStyle,
            '--g-slider-handle-size': '40px',
            '--g-slider-dot-size': '10px',
        } as React.CSSProperties;
        const slider = await mount(<Slider style={style} marks={[0, 50, 100]} defaultValue={25} />);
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

    test('uses the base handle colors unless a state overrides them', async ({mount}) => {
        const base = {
            '--g-slider-handle-background-color': 'red',
            '--g-slider-handle-border-color': 'blue',
        } as React.CSSProperties;
        const overrides = {
            '--g-slider-handle-background-color-disabled': 'gray',
            '--g-slider-handle-background-color-error': 'orange',
        } as React.CSSProperties;
        const component = await mount(
            <div style={base}>
                <Slider disabled />
                <Slider validationState="invalid" />
                <Slider disabled style={overrides} />
                <Slider validationState="invalid" style={overrides} />
            </div>,
        );
        const [disabled, invalid, customDisabled, customInvalid] = await component
            .getByRole('slider')
            .all();
        for (const handle of [disabled, invalid]) {
            await expect(handle).toHaveCSS('background-color', 'rgb(255, 0, 0)');
            await expect(handle).toHaveCSS('border-color', 'rgb(0, 0, 255)');
        }
        await expect(customDisabled).toHaveCSS('background-color', 'rgb(128, 128, 128)');
        await expect(customInvalid).toHaveCSS('background-color', 'rgb(255, 165, 0)');
    });

    test('ignores rail clicks, mark clicks and dragging in read-only mode', async ({
        mount,
        page,
    }) => {
        const updates: number[] = [];
        const component = await mount(
            <Slider<number>
                style={defaultWrapStyle}
                readOnly
                defaultValue={35}
                onUpdate={(value) => updates.push(value)}
                onUpdateComplete={(value) => updates.push(value)}
            />,
        );
        const handle = component.getByRole('slider');
        const position = await handle.boundingBox();
        await component.locator('.g-base-slider__rail').click();
        await component.getByText('100', {exact: true}).click();
        await handle.hover();
        await page.mouse.down();
        await component.getByText('0', {exact: true}).hover();
        expect(await handle.boundingBox()).toEqual(position);
        await page.mouse.up();
        expect(updates).toEqual([]);
    });

    test('allows mouse selection of a read-only slider error', async ({mount, page}) => {
        const component = await mount(
            <Slider readOnly validationState="invalid" errorMessage="Invalid" />,
        );
        await component.getByText('Invalid').dblclick();
        expect(await page.evaluate(() => window.getSelection()?.toString())).toBe('Invalid');
    });

    test('moves focus only when clicking a read-only range handle', async ({mount}) => {
        const component = await mount(
            <Slider style={defaultWrapStyle} readOnly defaultValue={[20, 40]} />,
        );
        const [lower, upper] = await component.getByRole('slider').all();
        await lower.click();
        await expect(lower).toBeFocused();
        await component.locator('.g-base-slider__rail').click({position: {x: 220, y: 2}});
        await expect(lower).toBeFocused();
        await upper.click();
        await expect(upper).toBeFocused();
    });

    test('allows touch scrolling over a read-only slider', async ({mount}) => {
        const component = await mount(<Slider style={defaultWrapStyle} readOnly />);
        await expect(component.locator('.g-base-slider')).toHaveCSS('touch-action', 'auto');
        await expect(component.getByRole('slider')).toHaveCSS('touch-action', 'auto');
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
