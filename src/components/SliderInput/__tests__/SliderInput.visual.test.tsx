import type * as React from 'react';

import {createSmokeScenarios} from '@gravity-ui/playwright-tools/component-tests';
import {test as componentTest, expect} from '@playwright/experimental-ct-react';

import {test} from '~playwright/core';

import {Slider} from '../../Slider';
import {CONTROL_ERROR_ICON_QA} from '../../controls/utils';
import {DefaultPropsProvider, ThemeProvider} from '../../theme';
import {SliderInput} from '../SliderInput';
import type {SliderInputProps, SliderInputSize} from '../SliderInput';

// CT imports browser fixtures separately from Node-side case data.
import * as cases from './cases';
import {
    ControlledSliderInput,
    ControlledSliderInputWithSynchronousBlur,
    SliderInputWithEmptyMarks,
} from './cases';

const geometryCases: Array<{
    size: SliderInputSize;
    rootHeight: number;
    inputHeight: number;
    railCenter: number;
    handleTop: number;
    handleSize: number;
    trackSize: number;
    markTop: number;
    markBottom: number;
    // Visible edge of Figma's round stroke, half a stroke before the path starts.
    trackStartInset: number;
}> = [
    {
        size: 's',
        rootHeight: 44,
        inputHeight: 24,
        railCenter: 23.5,
        handleTop: 19,
        handleSize: 9,
        trackSize: 2,
        markTop: 28,
        markBottom: 44,
        trackStartInset: 2.5,
    },
    {
        size: 'm',
        rootHeight: 48,
        inputHeight: 28,
        railCenter: 27,
        handleTop: 21.5,
        handleSize: 11,
        trackSize: 3,
        markTop: 32,
        markBottom: 48,
        trackStartInset: 2.5,
    },
    {
        size: 'l',
        rootHeight: 56,
        inputHeight: 36,
        railCenter: 35,
        handleTop: 29,
        handleSize: 12,
        trackSize: 4,
        markTop: 40,
        markBottom: 56,
        trackStartInset: 4,
    },
    {
        size: 'xl',
        rootHeight: 70,
        inputHeight: 44,
        railCenter: 43,
        handleTop: 37,
        handleSize: 12,
        trackSize: 4,
        markTop: 50,
        markBottom: 70,
        trackStartInset: 5,
    },
];

const focusCases: Array<{name: string; validationState?: 'invalid'}> = [
    {name: 'default'},
    {name: 'invalid', validationState: 'invalid'},
];

test.describe('SliderInput', {tag: '@SliderInput'}, () => {
    test('smoke', {tag: ['@smoke']}, async ({mount, expectScreenshot}) => {
        const {
            disabledCases,
            labelCases,
            marksCases,
            noteCases,
            sizeCases,
            stepCases,
            validationStateCases,
        } = cases;
        const defaultProps: SliderInputProps = {
            value: 40,
            min: 0,
            max: 100,
            onUpdate: () => {},
            'aria-label': 'Slider input',
        };

        const smokeScenarios = createSmokeScenarios(defaultProps, {
            size: sizeCases,
            disabled: disabledCases,
            validationState: validationStateCases,
            marks: marksCases,
            step: stepCases,
            label: labelCases,
            note: noteCases,
        });

        await mount(
            <div>
                {smokeScenarios.map(([title, props]) => (
                    <div key={title}>
                        <h4>{title}</h4>
                        <div style={{width: 300, paddingBottom: 20}}>
                            <SliderInput {...props} />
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
        const {marksCases, sizeCases} = cases;
        const smokeScenarios = createSmokeScenarios<SliderInputProps>(
            {
                value: 40,
                min: 0,
                max: 100,
                onUpdate: () => {},
                'aria-label': 'Slider input',
                validationState: 'invalid',
                errorMessage: 'Error message',
            },
            {
                size: sizeCases,
                marks: marksCases,
            },
        );

        await mount(
            <div>
                {smokeScenarios.map(([title, props]) => (
                    <div key={title}>
                        <h4>{title}</h4>
                        <div style={{width: 300, paddingBottom: 20}}>
                            <SliderInput {...props} />
                        </div>
                    </div>
                ))}
            </div>,
        );

        await expectScreenshot({
            themes: ['light'],
        });
    });

    test('fills from the minimum regardless of global Slider defaults', async ({mount}) => {
        const component = await mount(
            <div>
                <DefaultPropsProvider defaultProps={{Slider: {startPoint: 90}}}>
                    <SliderInput defaultValue={35} />
                </DefaultPropsProvider>
                <DefaultPropsProvider defaultProps={{Slider: {inverted: true}}}>
                    <SliderInput defaultValue={35} />
                </DefaultPropsProvider>
            </div>,
        );
        const tracks = component.locator('.g-base-slider__track');
        await expect(tracks).toHaveCount(2);
        for (const track of await tracks.all()) {
            const fill = await track.evaluate((element: HTMLElement) => ({
                start: element.style.left,
                width: element.style.width,
                display: getComputedStyle(element, '::before').display,
            }));
            expect(fill).toEqual({start: '0%', width: '35%', display: 'block'});
        }
    });

    test('shows only the filled track and an outlined handle when disabled', async ({
        mount,
        page,
    }) => {
        const component = await mount(
            <SliderInput disabled defaultValue={50} marks={[0, 50, 100]} aria-label="Amount" />,
        );
        const track = component.locator('.g-base-slider__track');
        const handle = component.getByRole('slider');

        await expect(component.locator('.g-base-slider__rail')).toHaveCSS(
            'background-color',
            'rgba(0, 0, 0, 0)',
        );
        await expect(track).toBeVisible();
        expect(
            await track.evaluate(
                (element) => getComputedStyle(element, '::before').backgroundColor,
            ),
        ).toBe('rgba(0, 0, 0, 0.15)');
        await expect(component.locator('.rc-slider-dot').nth(1)).toBeHidden();
        await expect(handle).toHaveCSS('background-color', 'rgb(255, 255, 255)');
        await expect(handle).toHaveCSS('border', '2px solid rgba(0, 0, 0, 0.15)');

        await handle.hover();
        await page.mouse.down();
        await expect(handle).toHaveCSS('box-shadow', 'none');
        await page.mouse.up();
    });

    test('ends the invalid fill at the handle and uses the same opaque color', async ({mount}) => {
        const component = await mount(
            <div style={{display: 'grid', gap: 32, width: 340}}>
                <div data-qa="slider-input">
                    <SliderInput
                        validationState="invalid"
                        defaultValue={50}
                        marks={[0, 50, 100]}
                        aria-label="SliderInput invalid"
                    />
                </div>
                <div data-qa="slider">
                    <Slider
                        validationState="invalid"
                        value={50}
                        marks={[0, 50, 100]}
                        aria-label="Slider invalid"
                    />
                </div>
            </div>,
        );

        const slider = component.getByTestId('slider');
        const errorColor = await slider
            .locator('.g-base-slider__rail')
            .evaluate((element) => getComputedStyle(element).backgroundColor);
        expect(errorColor).toMatch(/^rgb\(/);
        await expect(slider.locator('.g-base-slider__track')).toBeHidden();

        const input = component.getByTestId('slider-input');
        const handle = input.getByRole('slider');
        const track = input.locator('.g-base-slider__track');
        await expect(input.locator('.g-base-slider__rail')).toHaveCSS(
            'background-color',
            'rgba(0, 0, 0, 0)',
        );
        await expect(input.locator('.rc-slider-dot').nth(1)).toBeHidden();
        await expect(handle).toHaveCSS('background-color', errorColor);
        await expect(track).toBeVisible();
        const fill = await track.evaluate((element) => {
            const paint = getComputedStyle(element, '::before');
            return {
                color: paint.backgroundColor,
                end:
                    element.getBoundingClientRect().left +
                    Number.parseFloat(paint.left) +
                    Number.parseFloat(paint.width),
            };
        });
        const center = await handle.evaluate((element) => {
            const {left, width} = element.getBoundingClientRect();
            return left + width / 2;
        });
        expect(fill.color).toBe(errorColor);
        expect(fill.end).toBeCloseTo(center, 1);
    });

    test('matches the Figma geometry in every size', async ({mount}) => {
        const component = await mount(
            <div>
                {geometryCases.map(({size}) => (
                    <div key={size} style={{width: 340}}>
                        <SliderInput
                            qa={`slider-input-${size}`}
                            size={size}
                            value={50}
                            marks={[0, 25, 50, 75, 100]}
                            aria-label={`${size} slider input`}
                        />
                    </div>
                ))}
            </div>,
        );

        for (const expected of geometryCases) {
            const root = component.getByTestId(`slider-input-${expected.size}`);
            const input = root.locator('.g-text-input__content');
            const rail = root.locator('.g-base-slider__rail');
            const track = root.locator('.g-base-slider__track');
            const intermediateDot = root.locator('.rc-slider-dot').nth(1);
            const handle = root.locator('.g-base-slider__handle');
            const firstMark = root.locator('.rc-slider-mark-text').first();
            const lastMark = root.locator('.rc-slider-mark-text').last();

            const [
                rootBox,
                inputBox,
                railBox,
                trackBox,
                trackPaintSize,
                intermediateDotBox,
                handleBox,
                firstMarkBox,
                lastMarkBox,
            ] = await Promise.all([
                root.boundingBox(),
                input.boundingBox(),
                rail.boundingBox(),
                track.boundingBox(),
                track.evaluate((element) =>
                    Number.parseFloat(getComputedStyle(element, '::before').height),
                ),
                intermediateDot.boundingBox(),
                handle.boundingBox(),
                firstMark.boundingBox(),
                lastMark.boundingBox(),
            ]);

            if (
                !rootBox ||
                !inputBox ||
                !railBox ||
                !trackBox ||
                !intermediateDotBox ||
                !handleBox ||
                !firstMarkBox ||
                !lastMarkBox
            ) {
                throw new Error(`Failed to measure SliderInput size ${expected.size}`);
            }

            expect(rootBox.height).toBe(expected.rootHeight);
            expect(inputBox.height).toBe(expected.inputHeight);
            expect(railBox.y + railBox.height / 2 - rootBox.y).toBe(expected.railCenter);
            expect(railBox.height).toBe(expected.trackSize);
            expect(trackBox.height).toBe(expected.trackSize);
            expect(trackPaintSize).toBe(expected.trackSize);
            expect(intermediateDotBox.y + intermediateDotBox.height / 2 - rootBox.y).toBe(
                expected.railCenter,
            );
            expect(handleBox.y - rootBox.y).toBe(expected.handleTop);
            expect(handleBox.width).toBe(expected.handleSize);
            expect(handleBox.height).toBe(expected.handleSize);

            for (const markBox of [firstMarkBox, lastMarkBox]) {
                expect(markBox.y - rootBox.y).toBe(expected.markTop);
                expect(markBox.y + markBox.height - rootBox.y).toBe(expected.markBottom);
            }
        }
    });

    test('keeps the colored track inside the rounded input corners', async ({mount}) => {
        const directions = ['ltr', 'rtl'] as const;
        const component = await mount(
            <div>
                {directions.map((direction) => (
                    <ThemeProvider key={direction} direction={direction} scoped>
                        {geometryCases.map(({size}) => (
                            <div key={size} style={{width: 340}}>
                                <SliderInput
                                    qa={`slider-input-track-${direction}-${size}`}
                                    size={size}
                                    value={7}
                                    marks={[0, 100]}
                                    aria-label={`${direction} ${size} slider input`}
                                />
                            </div>
                        ))}
                    </ThemeProvider>
                ))}
            </div>,
        );

        await Promise.all(
            directions.flatMap((direction) =>
                geometryCases.map(async (expected) => {
                    const root = component.getByTestId(
                        `slider-input-track-${direction}-${expected.size}`,
                    );
                    const input = root.locator('.g-text-input__content');
                    const track = root.locator('.g-base-slider__track');
                    const [inputBox, trackPaint] = await Promise.all([
                        input.boundingBox(),
                        track.evaluate((element, currentDirection) => {
                            const trackBox = element.getBoundingClientRect();
                            const trackElementStyles = getComputedStyle(element);
                            const trackStyles = getComputedStyle(element, '::before');
                            const isTransparentBackground = (color: string) =>
                                color === 'transparent' || color === 'rgba(0, 0, 0, 0)';
                            const edgeOffset = Number.parseFloat(trackStyles.insetInlineStart);
                            const pseudoEdge =
                                currentDirection === 'ltr'
                                    ? trackBox.left + edgeOffset
                                    : trackBox.right - edgeOffset;
                            const hasVisibleTrackBackground = !isTransparentBackground(
                                trackElementStyles.backgroundColor,
                            );

                            let edge = pseudoEdge;
                            if (hasVisibleTrackBackground) {
                                edge =
                                    currentDirection === 'ltr'
                                        ? Math.min(trackBox.left, pseudoEdge)
                                        : Math.max(trackBox.right, pseudoEdge);
                            }
                            const hasVisiblePseudoBackground = !isTransparentBackground(
                                trackStyles.backgroundColor,
                            );

                            return {
                                edge,
                                isPainted:
                                    hasVisiblePseudoBackground &&
                                    trackStyles.content !== 'none' &&
                                    trackStyles.display !== 'none' &&
                                    trackStyles.visibility === 'visible' &&
                                    Number.parseFloat(trackStyles.opacity) > 0 &&
                                    Number.parseFloat(trackStyles.height) > 0,
                            };
                        }, direction),
                    ]);

                    if (!inputBox) {
                        throw new Error(
                            `Failed to measure ${direction} SliderInput size ${expected.size}`,
                        );
                    }
                    const trackInset =
                        direction === 'ltr'
                            ? trackPaint.edge - inputBox.x
                            : inputBox.x + inputBox.width - trackPaint.edge;

                    expect(trackPaint.isPainted).toBe(true);
                    expect(trackInset).toBe(expected.trackStartInset);
                }),
            ),
        );
    });

    test('keeps every rail state inside the input corners in LTR and RTL', async ({mount}) => {
        const directions = ['ltr', 'rtl'] as const;
        const states = ['normal', 'invalid', 'disabled'] as const;
        const component = await mount(
            <div>
                {states.map((state) => (
                    <div key={state}>
                        {directions.map((direction) => (
                            <ThemeProvider key={direction} direction={direction} scoped>
                                {geometryCases.map(({size}) => (
                                    <div key={size} style={{width: 340}}>
                                        <SliderInput
                                            qa={`rail-${state}-${direction}-${size}`}
                                            size={size}
                                            defaultValue={50}
                                            disabled={state === 'disabled'}
                                            validationState={
                                                state === 'invalid' ? 'invalid' : undefined
                                            }
                                            aria-label={`${state} ${direction} ${size}`}
                                        />
                                    </div>
                                ))}
                            </ThemeProvider>
                        ))}
                    </div>
                ))}
            </div>,
        );

        for (const state of states) {
            for (const direction of directions) {
                for (const expected of geometryCases) {
                    const root = component.getByTestId(
                        `rail-${state}-${direction}-${expected.size}`,
                    );
                    const [inputBox, railBox] = await Promise.all([
                        root.locator('.g-text-input__content').boundingBox(),
                        root.locator('.g-base-slider__rail').boundingBox(),
                    ]);
                    if (!inputBox || !railBox) {
                        throw new Error(`Failed to measure ${state} ${direction} ${expected.size}`);
                    }

                    expect(railBox.x - inputBox.x).toBe(expected.trackStartInset);
                    expect(inputBox.x + inputBox.width - railBox.x - railBox.width).toBe(
                        expected.trackStartInset,
                    );
                    expect(railBox.height).toBe(expected.trackSize);
                    expect(railBox.y + railBox.height / 2 - inputBox.y).toBe(expected.railCenter);
                }
            }
        }
    });

    test('keeps a fixed domain handle at the input edge in every size and direction', async ({
        mount,
    }) => {
        const directions = ['ltr', 'rtl'] as const;
        const component = await mount(
            <form>
                {directions.map((direction) => (
                    <ThemeProvider key={direction} direction={direction} scoped>
                        {geometryCases.map(({size}) => (
                            <div key={size} style={{width: 340}}>
                                <SliderInput
                                    qa={`fixed-${direction}-${size}`}
                                    name={`fixed-${direction}-${size}`}
                                    size={size}
                                    min={42}
                                    max={42}
                                    aria-label={`${direction} ${size} fixed value`}
                                />
                            </div>
                        ))}
                    </ThemeProvider>
                ))}
            </form>,
        );

        for (const direction of directions) {
            for (const expected of geometryCases) {
                const root = component.getByTestId(`fixed-${direction}-${expected.size}`);
                const handle = root.getByRole('slider');
                const [inputBox, handleBox] = await Promise.all([
                    root.locator('.g-text-input__content').boundingBox(),
                    handle.boundingBox(),
                ]);
                if (!inputBox || !handleBox) {
                    throw new Error(`Failed to measure fixed ${direction} ${expected.size}`);
                }

                const edgeOffset =
                    direction === 'ltr'
                        ? handleBox.x - inputBox.x
                        : inputBox.x + inputBox.width - handleBox.x - handleBox.width;
                expect(edgeOffset).toBe(0);
                expect(handleBox.y - inputBox.y).toBe(expected.handleTop);
                expect(handleBox.width).toBe(expected.handleSize);
                expect(handleBox.height).toBe(expected.handleSize);
                await expect(handle).toHaveAttribute('aria-disabled', 'true');
                await expect(handle).toHaveAttribute('aria-valuenow', '42');
                await expect(handle).toHaveCSS('border', '2px solid rgba(0, 0, 0, 0.15)');
                await expect(handle).toHaveCSS('background-color', 'rgb(255, 255, 255)');
                await expect(root.locator('.g-base-slider__rail')).toHaveCSS(
                    'background-color',
                    'rgba(0, 0, 0, 0)',
                );
                await expect(root.getByRole('spinbutton')).toBeEnabled();
            }
        }

        const formData = await component
            .locator('form')
            .evaluate((element) => Array.from(new FormData(element as HTMLFormElement).entries()));
        expect(formData).toEqual(
            directions.flatMap((direction) =>
                geometryCases.map(({size}) => [`fixed-${direction}-${size}`, '42']),
            ),
        );
    });

    test('submits one canonical value on Enter and restores it on native reset', async ({
        mount,
    }) => {
        const component = await mount(
            <form>
                <SliderInput name="amount" defaultValue={35} step={5} aria-label="Amount" />
                <button type="submit">Submit</button>
            </form>,
        );
        const form = component.locator('form');
        const input = component.getByRole('spinbutton');
        await form.evaluate((element) => {
            const nativeForm = element as HTMLFormElement;
            nativeForm.addEventListener('submit', (event) => {
                event.preventDefault();
                nativeForm.dataset.submitted = JSON.stringify(
                    Array.from(new FormData(nativeForm).entries()),
                );
            });
        });

        await input.fill('49');
        expect(
            await form.evaluate((element) =>
                Array.from(new FormData(element as HTMLFormElement).entries()),
            ),
        ).toEqual([['amount', '35']]);
        await input.press('Enter');
        await expect(input).toHaveValue('50');
        await expect(form).toHaveAttribute('data-submitted', JSON.stringify([['amount', '50']]));

        await input.fill('5.');
        expect(
            await input.evaluate((element: HTMLInputElement) => element.validity.patternMismatch),
        ).toBe(false);
        await input.press('Enter');
        await expect(form).toHaveAttribute('data-submitted', JSON.stringify([['amount', '5']]));

        await form.evaluate((element) => element.removeAttribute('data-submitted'));
        await input.fill('-');
        await input.press('Enter');
        await expect(input).toHaveValue('5');
        await expect(form).toHaveAttribute('data-submitted', JSON.stringify([['amount', '5']]));

        await input.fill('-');
        await form.evaluate((element) => (element as HTMLFormElement).reset());
        await expect(input).toHaveValue('35');
        await expect(component.getByRole('slider')).toHaveAttribute('aria-valuenow', '35');
        expect(
            await form.evaluate((element) =>
                Array.from(new FormData(element as HTMLFormElement).entries()),
            ),
        ).toEqual([['amount', '35']]);
    });

    test('shares one error description when the tooltip opens and closes', async ({
        mount,
        page,
    }) => {
        const component = await mount(
            <SliderInput
                validationState="invalid"
                errorMessage="Invalid amount"
                errorPlacement="inside"
            />,
        );
        const input = component.getByRole('spinbutton');
        const handle = component.getByRole('slider');
        const message = page.getByText('Invalid amount', {exact: true});
        await expect(message).toBeHidden();
        await expect(input).toHaveAccessibleDescription('Invalid amount');
        await expect(handle).toHaveAccessibleDescription('Invalid amount');

        await component.getByTestId(CONTROL_ERROR_ICON_QA).hover();
        await expect(message).toBeVisible();
        await expect(input).toHaveAccessibleDescription('Invalid amount');
        await expect(handle).toHaveAccessibleDescription('Invalid amount');

        await input.hover();
        await expect(message).toBeHidden();
        await expect(input).toHaveAccessibleDescription('Invalid amount');
        await expect(handle).toHaveAccessibleDescription('Invalid amount');
    });

    test('respects a custom pattern on the visible field', async ({mount}) => {
        const component = await mount(<SliderInput controlProps={{pattern: '[0-9]{2}'}} />);
        const input = component.getByRole('spinbutton');
        await input.fill('5');
        expect(
            await input.evaluate((element: HTMLInputElement) => element.validity.patternMismatch),
        ).toBe(true);
    });

    componentTest(
        'keeps both read-only controls focusable and resets the named value',
        async ({mount}) => {
            const renderField = (readOnly: boolean) => (
                <form>
                    <SliderInput name="amount" defaultValue={35} readOnly={readOnly} />
                </form>
            );
            const form = await mount(renderField(false));
            const input = form.getByRole('spinbutton');
            const handle = form.getByRole('slider');
            await input.fill('40');
            await input.blur();
            await form.update(renderField(true));

            await input.focus();
            await input.press('ArrowUp');
            await input.press('End');
            await expect(input).toHaveValue('40');
            await input.press('Tab');
            await expect(handle).toBeFocused();
            await handle.press('ArrowRight');
            await expect(handle).toHaveAttribute('aria-valuenow', '40');
            expect(
                await form.evaluate((element) =>
                    Array.from(new FormData(element as HTMLFormElement).entries()),
                ),
            ).toEqual([['amount', '40']]);

            await form.evaluate((element) => (element as HTMLFormElement).reset());
            await expect(input).toHaveValue('35');
            await expect(handle).toHaveAttribute('aria-valuenow', '35');
        },
    );

    // The base mount keeps the same component tree when updating the form prop.
    componentTest('rebinds native reset when the form owner changes', async ({mount}) => {
        const renderForms = (owner: string) => (
            <div>
                <form id="first-form" />
                <form id="second-form" />
                <SliderInput
                    name="amount"
                    form={owner}
                    defaultValue={35}
                    step={5}
                    aria-label="Amount"
                />
            </div>
        );
        const component = await mount(renderForms('first-form'));
        const input = component.getByRole('spinbutton');
        await input.fill('60');
        await component.update(renderForms('second-form'));
        await expect(input).toHaveValue('60');
        expect(
            await component
                .locator('#first-form')
                .evaluate((element) =>
                    Array.from(new FormData(element as HTMLFormElement).entries()),
                ),
        ).toEqual([]);
        const secondForm = component.locator('#second-form');
        await secondForm.evaluate((element) => {
            const nativeForm = element as HTMLFormElement;
            nativeForm.addEventListener('submit', (event) => {
                event.preventDefault();
                nativeForm.dataset.submitted = JSON.stringify(
                    Array.from(new FormData(nativeForm).entries()),
                );
            });
        });
        await input.fill('69');
        await input.press('Enter');
        await expect(secondForm).toHaveAttribute(
            'data-submitted',
            JSON.stringify([['amount', '70']]),
        );

        await component
            .locator('#first-form')
            .evaluate((element) => (element as HTMLFormElement).reset());
        await expect(input).toHaveValue('70');
        await component
            .locator('#second-form')
            .evaluate((element) => (element as HTMLFormElement).reset());
        await expect(input).toHaveValue('35');
        await expect(component.getByRole('slider')).toHaveAttribute('aria-valuenow', '35');
    });

    test('keeps marks selectable when their formatter returns an empty string', async ({mount}) => {
        const component = await mount(
            <SliderInputWithEmptyMarks
                min={0}
                max={100}
                marks={[20, 60]}
                step={null}
                defaultValue={20}
                aria-label="Amount"
            />,
        );
        const input = component.getByRole('spinbutton');
        const handle = component.getByRole('slider');
        await expect(input).toHaveValue('20');
        await expect(handle).toHaveAttribute('aria-valuenow', '20');
        await expect(component.locator('.rc-slider-mark-text')).toHaveCount(2);

        await handle.press('ArrowRight');
        await expect(input).toHaveValue('60');
        await expect(handle).toHaveAttribute('aria-valuenow', '60');
        await handle.press('ArrowLeft');
        await expect(input).toHaveValue('20');
        await input.fill('59');
        await input.press('Enter');
        await expect(input).toHaveValue('60');
        await expect(handle).toHaveAttribute('aria-valuenow', '60');
    });

    test('dragging the handle does not select visible or empty mark labels', async ({
        mount,
        page,
    }) => {
        const props = {defaultValue: 25, step: null, marks: [0, 25, 50, 75, 100]};
        const component = await mount(
            <div style={{width: 340}}>
                <SliderInput {...props} />
                <SliderInputWithEmptyMarks {...props} />
            </div>,
        );
        const sliders = component.locator('.g-slider-input');
        await expect(sliders).toHaveCount(2);
        for (const slider of await sliders.all()) {
            const handle = slider.getByRole('slider');
            await handle.dragTo(slider.locator('.rc-slider-mark-text').last());
            await expect(slider.getByRole('spinbutton')).toHaveValue('100');
            expect(await page.evaluate(() => window.getSelection()?.toString())).toBe('');
        }
    });

    test('keeps clicks above the track in the field and marks clickable', async ({mount, page}) => {
        const component = await mount(
            <div style={{width: 340}}>
                {geometryCases.map(({size}) => (
                    <SliderInput
                        key={size}
                        qa={size}
                        size={size}
                        defaultValue={35}
                        marks={[0, 50, 100]}
                    />
                ))}
            </div>,
        );

        for (const {size} of geometryCases) {
            const root = component.getByTestId(size);
            const field = root.getByRole('spinbutton');
            const box = await root.locator('.g-text-input__content').boundingBox();
            if (!box) {
                throw new Error(`Failed to measure the ${size} field`);
            }
            await page.mouse.click(box.x + box.width * 0.72, box.y + box.height - 4.5);
            await expect(field).toBeFocused();
            await expect(field).toHaveValue('35');

            await root.getByText('50', {exact: true}).click();
            await expect(field).toHaveValue('50');
        }
    });

    test('completes a rail drag once after starting with a focused handle', async ({
        mount,
        page,
    }) => {
        const updates: number[] = [];
        const completions: number[] = [];
        const component = await mount(
            <div style={{width: 340}}>
                <SliderInput
                    defaultValue={50}
                    onUpdate={(value) => updates.push(value)}
                    onUpdateComplete={(value) => completions.push(value)}
                    aria-label="Amount"
                />
            </div>,
        );
        await component.getByRole('slider').focus();
        const rail = await component.locator('.g-base-slider__rail').boundingBox();
        if (!rail) {
            throw new Error('Failed to measure the rail');
        }

        await page.mouse.move(rail.x + rail.width / 4, rail.y + rail.height / 2);
        await page.mouse.down();
        await expect.poll(() => updates.length).toBeGreaterThan(0);
        expect(completions).toEqual([]);
        await page.mouse.move(rail.x + rail.width * 0.8, rail.y + rail.height / 2);
        await page.mouse.up();

        await expect.poll(() => completions.length).toBe(1);
        await expect(component.getByRole('spinbutton')).toHaveValue(String(completions[0]));
        await expect(component.getByRole('slider')).toHaveAttribute(
            'aria-valuenow',
            String(completions[0]),
        );
        expect(completions[0]).toBe(updates.at(-1));
    });

    test('keeps the caret when editing the middle of a controlled value', async ({mount}) => {
        const component = await mount(
            <ControlledSliderInput defaultValue={1234} max={1_000_000} aria-label="Amount" />,
        );
        const input = component.getByRole('spinbutton');
        await input.focus();
        await input.evaluate((element: HTMLInputElement) => element.setSelectionRange(1, 1));

        await input.press('9');
        await expect(input).toHaveJSProperty('selectionStart', 2);
        await input.press('8');
        await expect(input).toHaveValue('198234');
        await expect(component.getByRole('slider')).toHaveAttribute('aria-valuenow', '198234');
    });

    test('completes the controlled value when onKeyDown synchronously blurs the input', async ({
        mount,
    }) => {
        const updates: number[] = [];
        const completions: number[] = [];
        const component = await mount(
            <ControlledSliderInputWithSynchronousBlur
                defaultValue={35}
                onUpdate={(value) => updates.push(value)}
                onUpdateComplete={(value) => completions.push(value)}
                aria-label="Amount"
            />,
        );
        const input = component.getByRole('spinbutton');
        await input.press('ArrowUp');
        await expect(input).not.toBeFocused();
        await expect(input).toHaveValue('36');
        await expect(component.getByRole('slider')).toHaveAttribute('aria-valuenow', '36');
        await expect.poll(() => updates).toEqual([36]);
        await expect.poll(() => completions).toEqual([36]);
    });

    test('distinguishes hover from focus on both controls', async ({mount}) => {
        const component = await mount(
            <div style={{width: 340}}>
                <SliderInput defaultValue={50} aria-label="Amount" />
            </div>,
        );
        const content = component.locator('.g-text-input__content');
        const input = component.getByRole('spinbutton');
        const handle = component.getByRole('slider');

        await input.hover();
        await expect(content).toHaveCSS('border-color', 'rgba(0, 0, 0, 0.15)');
        await handle.hover();
        await expect(content).toHaveCSS('border-color', 'rgba(0, 0, 0, 0.15)');
        await input.focus();
        await expect(content).toHaveCSS('border-color', 'rgba(0, 0, 0, 0.3)');
        await handle.focus();
        await expect(content).toHaveCSS('border-color', 'rgba(0, 0, 0, 0.3)');
    });

    test('uses the TextInput theme for hover and focus across both controls', async ({mount}) => {
        const component = await mount(
            <div
                style={
                    {
                        '--g-text-input-border-color-hover': 'rgb(10, 20, 30)',
                        '--g-text-input-border-color-active': 'rgb(40, 50, 60)',
                    } as React.CSSProperties
                }
            >
                <SliderInput defaultValue={50} />
            </div>,
        );
        const content = component.locator('.g-text-input__content');
        const handle = component.getByRole('slider');
        await handle.hover();
        await expect(content).toHaveCSS('border-color', 'rgb(10, 20, 30)');
        await handle.focus();
        await component.getByRole('spinbutton').hover();
        await expect(content).toHaveCSS('border-color', 'rgb(40, 50, 60)');
    });

    test('keeps the danger border and focus outline in the invalid state', async ({mount}) => {
        const component = await mount(
            <div style={{width: 340}}>
                <SliderInput
                    defaultValue={50}
                    validationState="invalid"
                    aria-label="Invalid slider input"
                />
            </div>,
        );
        const input = component.getByRole('spinbutton');
        const content = component.locator('.g-text-input__content');

        const readContentStyles = () =>
            content.evaluate((element) => {
                const styles = getComputedStyle(element);
                return {
                    borderColor: styles.borderColor,
                    outline: `${styles.outlineStyle} ${styles.outlineWidth}`,
                };
            });

        const resting = await readContentStyles();
        await content.hover();
        const hovered = await readContentStyles();
        await input.focus();
        const focused = await readContentStyles();

        expect(hovered.borderColor).toBe(resting.borderColor);
        expect(focused.borderColor).toBe(resting.borderColor);
        expect(focused.outline).toBe('solid 2px');
    });

    for (const {name, validationState} of focusCases) {
        test(`uses the Slider ${name} handle shadow on keyboard focus`, async ({mount, page}) => {
            const component = await mount(
                <div style={{display: 'grid', gap: 32, width: 340}}>
                    <SliderInput
                        defaultValue={50}
                        validationState={validationState}
                        aria-label={`SliderInput ${name}`}
                    />
                    <Slider
                        value={50}
                        validationState={validationState}
                        aria-label={`Slider ${name}`}
                    />
                </div>,
            );
            const input = component.getByRole('spinbutton', {name: `SliderInput ${name}`});
            const sliderInputHandle = component.getByRole('slider', {
                name: `SliderInput ${name}`,
            });
            const sliderHandle = component.getByRole('slider', {name: `Slider ${name}`});

            await input.focus();
            await page.keyboard.press('Tab');
            await expect(sliderInputHandle).toBeFocused();

            const sliderInputShadow = await sliderInputHandle.evaluate(
                (element) => getComputedStyle(element).boxShadow,
            );
            await sliderHandle.focus();
            const sliderShadow = await sliderHandle.evaluate(
                (element) => getComputedStyle(element).boxShadow,
            );

            expect(sliderInputShadow).toBe(sliderShadow);
            expect(sliderInputShadow).toMatch(/0px 0px 0px 3px$/);
            expect(sliderInputShadow).not.toContain('rgba(0, 0, 0, 0)');

            await sliderInputHandle.hover();
            await page.mouse.down();
            const sliderInputActiveShadow = await sliderInputHandle.evaluate(
                (element) => getComputedStyle(element).boxShadow,
            );
            await page.mouse.up();
            await sliderHandle.hover();
            await page.mouse.down();
            const sliderActiveShadow = await sliderHandle.evaluate(
                (element) => getComputedStyle(element).boxShadow,
            );
            await page.mouse.up();

            expect(sliderInputActiveShadow).toBe(sliderActiveShadow);
            expect(sliderInputActiveShadow).toMatch(/0px 0px 0px 4px$/);
            expect(sliderInputActiveShadow).not.toContain('rgba(0, 0, 0, 0)');
        });
    }
});
