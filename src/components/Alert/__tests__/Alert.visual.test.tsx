import * as React from 'react';

import {createSmokeScenarios} from '@gravity-ui/playwright-tools/component-tests';

import {expect, test} from '~playwright/core';

import {block} from '../../utils/cn';
import {Alert} from '../Alert';
import type {AlertProps} from '../types';

export const DEFAULT_ICON_SIZE = 18;

export const bAlert = block('alert');

import {
    actionCases,
    alignCases,
    cornersCases,
    layoutCases,
    messageCases,
    themeCases,
    titleCases,
    viewCases,
} from './cases';
import {AlertStories} from './helpersPlaywright';

test.describe('Alert', {tag: '@Alert'}, () => {
    test('render story: <Default>', async ({mount, expectScreenshot}) => {
        await mount(<AlertStories.Default />);

        await expectScreenshot();
    });

    test('render story: <TitleOnly>', async ({mount, expectScreenshot}) => {
        await mount(<AlertStories.TitleOnly />);

        await expectScreenshot();
    });

    test('render story: <Theme>', async ({mount, expectScreenshot}) => {
        await mount(<AlertStories.Theme />);

        await expectScreenshot();
    });

    test('render story: <Size>', async ({mount, expectScreenshot}) => {
        await mount(<AlertStories.Size />);

        await expectScreenshot();
    });

    test('render story: <CustomIcon>', async ({mount, expectScreenshot}) => {
        await mount(<AlertStories.CustomIcon />);

        await expectScreenshot();
    });

    test('render story: <WithoutCloseBtn>', async ({mount, expectScreenshot}) => {
        await mount(<AlertStories.WithoutCloseBtn />);

        await expectScreenshot();
    });

    test('render story: <Corners>', async ({mount, expectScreenshot}) => {
        await mount(<AlertStories.Corners />);

        await expectScreenshot();
    });

    test('render story: <View>', async ({mount, expectScreenshot}) => {
        await mount(<AlertStories.View />);

        await expectScreenshot();
    });

    test('render story: <Layout>', async ({mount, expectScreenshot}) => {
        await mount(<AlertStories.Layout />);

        await expectScreenshot();
    });

    test('content takes available width', async ({mount, page}) => {
        await mount(<AlertStories.ContentWidth />);

        const textAreaBox = await page.locator('.g-text-area').boundingBox();

        expect(textAreaBox?.width).toBeGreaterThan(700);
    });

    test('built-in icon is centered on the first text line in every size', async ({
        mount,
        page,
    }) => {
        const sizes = ['s', 'm', 'l'] as const;

        await mount(
            <div>
                {sizes.map((size) => (
                    <div key={size} style={{width: 260}}>
                        <Alert
                            size={size}
                            theme="info"
                            title="Title"
                            message="Message"
                            actions={[{text: 'Action'}]}
                            onClose={() => undefined}
                        />
                        <Alert
                            size={size}
                            theme="info"
                            message="A longer message that wraps onto the next line"
                            actions={[{text: 'Action'}]}
                            onClose={() => undefined}
                        />
                        <Alert
                            size={size}
                            theme="info"
                            title="Title"
                            message="Message"
                            layout="horizontal"
                            actions={[{text: 'Action'}]}
                            onClose={() => undefined}
                        />
                        <Alert
                            size={size}
                            theme="info"
                            message="A longer message that wraps onto the next line"
                            layout="horizontal"
                            actions={[{text: 'Action'}]}
                            onClose={() => undefined}
                        />
                    </div>
                ))}
                <div style={{width: 260}}>
                    <Alert
                        size="s"
                        theme="info"
                        title="Title"
                        message="Message"
                        style={{'--g-alert-title-line-height': '24px'} as React.CSSProperties}
                    />
                    <Alert
                        size="l"
                        theme="info"
                        message="A longer message that wraps onto the next line"
                        style={{'--g-alert-message-line-height': '30px'} as React.CSSProperties}
                    />
                    <Alert
                        size="s"
                        theme="info"
                        title="Title"
                        message="Message"
                        style={{fontFamily: 'serif'}}
                    />
                    <Alert size="s" theme="info" title="" message="Message after empty title" />
                </div>
                <div dir="rtl" style={{width: 260}}>
                    <Alert
                        size="s"
                        theme="info"
                        title="Title"
                        message="Message"
                        layout="horizontal"
                        actions={[{text: 'Action'}]}
                        onClose={() => undefined}
                    />
                    <Alert
                        size="s"
                        theme="info"
                        message="A longer message that wraps onto the next line"
                        actions={[{text: 'Action'}]}
                    />
                </div>
            </div>,
        );

        const cases: {
            textSelector: string;
            wraps?: boolean;
            rtl?: boolean;
            actionsAligned?: boolean;
        }[] = [
            ...sizes.flatMap(() => [
                {textSelector: '.g-alert__title', actionsAligned: true},
                {textSelector: '.g-alert__message', wraps: true, actionsAligned: true},
                {textSelector: '.g-alert__title'},
                {textSelector: '.g-alert__message', wraps: true},
            ]),
            {textSelector: '.g-alert__title'},
            {textSelector: '.g-alert__message', wraps: true},
            {textSelector: '.g-alert__title'},
            {textSelector: '.g-alert__message'},
            {textSelector: '.g-alert__title', rtl: true},
            {textSelector: '.g-alert__message', wraps: true, rtl: true, actionsAligned: true},
        ];

        for (const [index, {textSelector, wraps, rtl, actionsAligned}] of cases.entries()) {
            const alert = page.locator('.g-alert').nth(index);
            await expect(alert.locator('.g-alert__text')).toHaveCount(1);
            const icon = await alert.locator('.g-alert__icon').boundingBox();
            const text = alert.locator(textSelector);
            const textBox = await text.boundingBox();
            const {lineHeight, capCenter} = await text.evaluate((element) => {
                const firstLineHeight = Number.parseFloat(getComputedStyle(element).lineHeight);
                const baselineProbe = document.createElement('span');
                baselineProbe.style.cssText =
                    'display: inline-block; block-size: 0; inline-size: 0; vertical-align: baseline';
                element.prepend(baselineProbe);
                const baseline = baselineProbe.getBoundingClientRect().bottom;

                const capProbe = document.createElement('span');
                capProbe.style.cssText = 'position: absolute; block-size: 1cap; inline-size: 0';
                element.append(capProbe);
                const capHeight = capProbe.getBoundingClientRect().height;

                baselineProbe.remove();
                capProbe.remove();

                return {lineHeight: firstLineHeight, capCenter: baseline - capHeight / 2};
            });

            expect(icon).not.toBeNull();
            expect(textBox).not.toBeNull();

            if (icon && textBox) {
                const iconCenter = icon.y + icon.height / 2;

                if (wraps) {
                    expect(textBox.height).toBeGreaterThan(lineHeight);
                }

                if (rtl) {
                    expect(icon.x).toBeGreaterThan(textBox.x);
                }

                if (actionsAligned) {
                    const actionsBox = await alert.locator('.g-alert__actions').boundingBox();
                    expect(actionsBox).not.toBeNull();
                    if (actionsBox) {
                        const textEdge = rtl ? textBox.x + textBox.width : textBox.x;
                        const actionsEdge = rtl ? actionsBox.x + actionsBox.width : actionsBox.x;
                        expect(Math.abs(textEdge - actionsEdge)).toBeLessThanOrEqual(1);
                    }
                }

                expect(
                    Math.abs(iconCenter - capCenter),
                    `alert ${index}: icon center ${iconCenter} and ${textSelector} cap center ${capCenter} should match`,
                ).toBeLessThanOrEqual(1);
            }
        }
    });

    test('render story: <ActionsLayout>', async ({mount, expectScreenshot}) => {
        await mount(<AlertStories.ActionsLayout />);

        await expectScreenshot();
    });

    test('render story: <Actions>', async ({mount, expectScreenshot}) => {
        await mount(<AlertStories.Actions />);

        await expectScreenshot();
    });

    test('render story: <Align>', async ({mount, expectScreenshot}) => {
        await mount(<AlertStories.Align />);

        await expectScreenshot();
    });

    test('render with custom css variables', async ({mount, expectScreenshot}) => {
        await mount(
            <AlertStories.Default
                style={
                    {
                        '--g-alert-padding': '4px',
                        '--g-alert-border-radius': '2px',
                        '--g-alert-icon-margin-inline-end': '8px',
                        '--g-alert-close-btn-margin': '10px',
                        '--g-alert-actions-margin': '10px',
                        '--g-alert-message-title-indent': '10px',
                        '--g-alert-actions-gap': '10px',
                        '--g-alert-title-text-color': '#ff0000',
                        '--g-alert-title-font-size': '14px',
                        '--g-alert-title-line-height': '16px',
                        '--g-alert-message-text-color': '#00ff00',
                        '--g-alert-message-font-size': '14px',
                        '--g-alert-message-font-weight': '700',
                        '--g-alert-message-line-height': '16px',
                    } as React.CSSProperties
                }
            />,
        );

        await expectScreenshot();
    });

    test('smoke smoke', {tag: ['@smoke']}, async ({mount, expectScreenshot}) => {
        const defaultProps: AlertProps = {
            title: 'Title',
            message: 'Message',
        };

        const smokeScenarios = createSmokeScenarios(defaultProps, {
            theme: themeCases,
            view: viewCases,
            layout: layoutCases,
            title: titleCases,
            message: messageCases,
            corners: cornersCases,
            align: alignCases,
            actions: actionCases,
        });

        await mount(
            <div style={{width: 400}}>
                {smokeScenarios.map(([title, props]) => (
                    <div key={title}>
                        <h4>{title}</h4>
                        <div>
                            <Alert {...props} />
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
