import {expect, test} from '~playwright/core';

import {SheetQa} from '../../Sheet/constants';
import {ListVirtualizer} from '../../Virtualizer/ListVirtualizer';
import {MobileProvider} from '../../mobile';
import {Select} from '../Select';

import {
    ClippingFilterSelect,
    FixedHeightListSelect,
    RoundedPopupSelect,
} from './sheetHelpersPlaywright';

const OPTIONS = [
    {value: 'bug', content: 'Bug'},
    {value: 'task', content: 'Task'},
];

const MANY_OPTIONS = Array.from({length: 200}, (_, index) => ({
    value: String(index + 1),
    content: `Option ${index + 1}`,
}));

test.describe('Select sheet', {tag: '@Select'}, () => {
    test('focuses the active option and selects another one with the keyboard', async ({
        mount,
        page,
    }) => {
        await mount(
            <MobileProvider mobile>
                <Select label="Type" options={OPTIONS} />
            </MobileProvider>,
        );
        const trigger = page.getByRole('combobox', {name: 'Type'});
        await trigger.click();
        const dialog = page.getByRole('dialog', {name: 'Type'});
        const list = dialog.getByRole('listbox', {name: 'Type'});

        await expect(list.getByRole('option', {name: 'Bug'})).toBeFocused();
        await page.keyboard.press('ArrowDown');
        await expect(list.getByRole('option', {name: 'Task'})).toBeFocused();
        await page.keyboard.press('Enter');

        await expect(dialog).toHaveCount(0);
        await expect(trigger).toHaveAccessibleName('Type');
        await expect(trigger).toContainText('Task');
        await expect(trigger).toBeFocused();
    });

    test('focuses the sheet itself and leaves the list to the filter', async ({mount, page}) => {
        await mount(
            <MobileProvider mobile>
                <Select label="Type" filterable options={OPTIONS} />
            </MobileProvider>,
        );
        await page.getByRole('combobox', {name: 'Type'}).click();
        const dialog = page.getByRole('dialog', {name: 'Type'});

        await expect(dialog).toBeFocused();
        await page.keyboard.press('Tab');
        const filter = dialog.getByRole('combobox');
        await expect(filter).toBeFocused();
        await page.keyboard.press('ArrowDown');

        const taskId = await dialog.getByRole('option', {name: 'Task'}).getAttribute('id');
        await expect(filter).toHaveAttribute('aria-activedescendant', taskId ?? '');
    });

    test('scrolls the list under the title and the filter', async ({mount, page}) => {
        await page.setViewportSize({width: 390, height: 600});
        await mount(
            <MobileProvider mobile>
                <Select label="Number" filterable options={MANY_OPTIONS} />
            </MobileProvider>,
        );
        await page.getByRole('combobox', {name: 'Number'}).click();

        const dialog = page.getByRole('dialog', {name: 'Number'});
        const title = page.getByTestId(SheetQa.TITLE);
        const filter = dialog.getByRole('combobox');
        const list = dialog.getByRole('listbox');
        const contentArea = page.getByTestId(SheetQa.CONTENT_AREA);

        await expect(list).toBeVisible();
        // The sheet has nothing to scroll: the list does
        await expect
            .poll(() => contentArea.evaluate((el) => el.scrollHeight - el.clientHeight))
            .toBe(0);
        expect(await list.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);

        const titleBox = await title.boundingBox();
        const filterBox = await filter.boundingBox();

        await list.hover();
        await page.mouse.wheel(0, 300);
        await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);

        expect(await contentArea.evaluate((el) => el.scrollTop)).toBe(0);
        expect(await title.boundingBox()).toEqual(titleBox);
        expect(await filter.boundingBox()).toEqual(filterBox);
    });

    test('renders only the rows in view of a virtualized list', async ({mount, page}) => {
        await page.setViewportSize({width: 390, height: 600});
        await mount(
            <MobileProvider mobile>
                <ListVirtualizer minItemsCount={0}>
                    <Select label="Number" options={MANY_OPTIONS} />
                </ListVirtualizer>
            </MobileProvider>,
        );
        await page.getByRole('combobox', {name: 'Number'}).click();

        const options = page.getByRole('dialog', {name: 'Number'}).getByRole('option');

        await expect(options.first()).toBeVisible();
        await expect.poll(() => options.count()).toBeLessThan(MANY_OPTIONS.length / 4);
    });

    test('keeps the height of a custom filter that clips its content', async ({mount, page}) => {
        await page.setViewportSize({width: 390, height: 600});
        await mount(<ClippingFilterSelect />);
        await page.getByRole('combobox', {name: 'Number'}).click();

        const list = page.getByRole('dialog', {name: 'Number'}).getByRole('listbox');
        const filter = page.getByTestId('clipping-filter');

        await expect(list).toBeVisible();
        // The list gives up the space and scrolls; the filter shows all of itself
        expect(await list.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
        expect(await filter.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0);
    });

    test('scrolls a custom popup with the sheet down to the last option', async ({mount, page}) => {
        await page.setViewportSize({width: 390, height: 600});
        await mount(<RoundedPopupSelect />);
        const trigger = page.getByRole('combobox', {name: 'Number'});
        await trigger.click();

        const dialog = page.getByRole('dialog', {name: 'Number'});
        const lastOption = dialog.getByRole('option', {name: 'Option 200', exact: true});

        await dialog.getByRole('listbox').hover();
        // The wrapper clips its content: the sheet has to scroll it as a whole
        await expect(async () => {
            await page.mouse.wheel(0, 2000);
            await expect(lastOption).toBeInViewport({timeout: 100});
        }).toPass({timeout: 5000});
        await lastOption.click();

        await expect(trigger).toContainText('Option 200');
    });

    test('scrolls the list in a wrapper of a fixed height', async ({mount, page}) => {
        await page.setViewportSize({width: 390, height: 600});
        await mount(<FixedHeightListSelect />);
        await page.getByRole('combobox', {name: 'Number'}).click();

        const list = page.getByRole('dialog', {name: 'Number'}).getByRole('listbox');

        await expect(list).toBeVisible();
        expect(await list.evaluate((el) => el.clientHeight)).toBeLessThanOrEqual(200);
        expect(await list.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    });
});
