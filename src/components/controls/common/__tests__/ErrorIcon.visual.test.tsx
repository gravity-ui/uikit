import {expect} from '@playwright/experimental-ct-react';

import {test} from '~playwright/core';

import {Select} from '../../../Select';
import {TextArea} from '../../TextArea';
import {TextInput} from '../../TextInput';
import {CONTROL_ERROR_ICON_QA} from '../../utils';

test.describe('inside error icon', () => {
    test('opens from the keyboard and preserves a visible focus indicator', async ({
        mount,
        page,
        expectScreenshot,
    }) => {
        const props = {
            validationState: 'invalid',
            errorPlacement: 'inside',
            errorMessage: 'Test error message',
        } as const;
        const root = await mount(
            <div style={{display: 'grid', gap: 'var(--g-spacing-4)', width: 260}}>
                <TextArea {...props} aria-label="TextArea" />
                <TextInput {...props} aria-label="TextInput" />
                <Select {...props} aria-label="Select" />
            </div>,
        );
        const triggers = root.getByTestId(CONTROL_ERROR_ICON_QA);
        await expect(triggers).toHaveCount(3);

        for (const trigger of await triggers.all()) {
            await trigger.focus();
            await expect(trigger).toHaveCSS('outline-width', '2px');
            await trigger.press('Space');
            await expect(page.getByRole('dialog')).toContainText(props.errorMessage);
            await expect(root.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
            await page.keyboard.press('Escape');
            await expect(page.getByRole('dialog')).toBeHidden();
            await expect(trigger).toBeFocused();
        }

        await triggers.first().focus();
        await expectScreenshot();
    });
});
