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
