import {expect} from '@playwright/experimental-ct-react';
import type {Locator} from '@playwright/test';

import {test} from '~playwright/core';

import {LIST_ITEM_VIEW_MIN_HEIGHT} from '../../ListItemView/constants';

import {
    AlignmentMenu,
    FullMenu,
    HoverMenu,
    InlineMenu,
    LinksMenu,
    PopupMenu,
    SelectionMenu,
    ThemesMenu,
} from './helpersPlaywright';

const middle = (locator: Locator) =>
    locator.evaluate((element) => {
        const {top, height} = element.getBoundingClientRect();
        return top + height / 2;
    });

const paddings = (locator: Locator) =>
    locator.evaluate((element) => {
        const style = getComputedStyle(element);
        return {block: style.paddingTop, inline: style.paddingInlineStart};
    });

/** The paddings of an item per size: MenuItem.scss */
const ITEM_PADDINGS = {
    s: {block: '3px', inline: '8px'},
    m: {block: '5px', inline: '12px'},
    l: {block: '9px', inline: '12px'},
    xl: {block: '12px', inline: '16px'},
};

test.describe('Menu', {tag: '@Menu'}, () => {
    for (const size of ['s', 'm', 'l', 'xl'] as const) {
        test(`an item has the height of a row of size ${size}, the text in the middle`, async ({
            mount,
            page,
        }) => {
            await mount(<InlineMenu size={size} />);

            const item = page.getByTestId('item');

            expect((await item.boundingBox())?.height).toBe(LIST_ITEM_VIEW_MIN_HEIGHT[size]);
            expect(await middle(page.getByTestId('text'))).toBeCloseTo(await middle(item), 0);
        });

        test(`an item has the paddings of size ${size}`, async ({mount, page}) => {
            await mount(<InlineMenu size={size} />);

            expect(await paddings(page.getByTestId('item'))).toEqual(ITEM_PADDINGS[size]);
        });

        test(`render size ${size}`, async ({mount, expectScreenshot}) => {
            await mount(<FullMenu size={size} />);

            await expectScreenshot();
        });
    }

    test('render themes', async ({mount, expectScreenshot}) => {
        await mount(<ThemesMenu />);

        await expectScreenshot();
    });

    test('render disabled themes', async ({mount, expectScreenshot}) => {
        await mount(<ThemesMenu disabled />);

        await expectScreenshot();
    });

    test('render selection', async ({mount, expectScreenshot}) => {
        await mount(<SelectionMenu />);

        await expectScreenshot();
    });

    test('items without an icon or an arrow keep the alignment', async ({
        mount,
        expectScreenshot,
    }) => {
        await mount(<AlignmentMenu />);

        await expectScreenshot();
    });

    test('render links', async ({mount, page, expectScreenshot}) => {
        await mount(<LinksMenu />);

        await expect(page.getByTestId('link')).toHaveAttribute('href', '#first');
        await expectScreenshot();
    });

    test('a hovered item is highlighted', async ({mount, page, expectScreenshot}) => {
        await mount(<HoverMenu />);

        await page.getByTestId('second').hover();

        await expectScreenshot();
    });

    test('a hovered selected item is highlighted', async ({mount, page, expectScreenshot}) => {
        await mount(<HoverMenu />);

        await page.getByTestId('selected').hover();

        await expectScreenshot();
    });

    test('the arrow keys move the highlight', async ({mount, page, expectScreenshot}) => {
        await mount(<HoverMenu />);

        await page.getByTestId('first').focus();
        await page.keyboard.press('ArrowDown');

        await expect(page.getByTestId('second')).toBeFocused();
        await expectScreenshot();
    });

    test('render popup', async ({mount, page, expectScreenshot}) => {
        await mount(<PopupMenu />);

        await expect(page.getByRole('menu')).toBeVisible();
        await expectScreenshot();
    });

    test('a submenu opens on hover', async ({mount, page, expectScreenshot}) => {
        await mount(<PopupMenu withSubmenu />);

        await page.getByTestId('submenu').hover();

        await expect(page.getByRole('menu')).toHaveCount(2);
        await expect(page.getByRole('menuitem', {name: 'Text'})).toBeVisible();
        await expectScreenshot();
    });
});
