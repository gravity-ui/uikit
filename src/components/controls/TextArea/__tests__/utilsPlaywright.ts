import {expect} from '@playwright/experimental-ct-react';
import type {Locator} from '@playwright/test';

export async function expectEndPaddingAndSeparation(textArea: Locator) {
    const control = textArea.locator('.g-text-area__control');
    const icon = textArea.locator('.g-text-area__error-icon-wrap');
    const clear = textArea.locator('.g-text-area__clear');
    const [controlRect, clearCount, iconCount, styles] = await Promise.all([
        control.boundingBox(),
        clear.count(),
        icon.count(),
        control.evaluate((element) => {
            const computed = getComputedStyle(element);
            return {
                direction: computed.direction,
                paddingInlineEnd: parseFloat(computed.paddingInlineEnd),
                scrollbarWidth: (element as HTMLTextAreaElement).offsetWidth - element.clientWidth,
            };
        }),
    ]);
    const clearRect = clearCount ? await clear.boundingBox() : null;
    const iconRect = iconCount ? await icon.boundingBox() : null;

    if (!controlRect || (clearCount && !clearRect) || (iconCount && !iconRect)) {
        throw new Error('TextArea control, clear button or error icon is not visible');
    }

    const rects = [clearRect, iconRect].filter((rect) => rect !== null);
    const occupiedEnd =
        styles.direction === 'rtl'
            ? Math.max(...rects.map((rect) => rect.x + rect.width)) - controlRect.x
            : controlRect.x + controlRect.width - Math.min(...rects.map((rect) => rect.x));

    expect(styles.paddingInlineEnd + styles.scrollbarWidth).toBeGreaterThanOrEqual(occupiedEnd);

    if (iconRect && clearRect) {
        if (styles.direction === 'rtl') {
            expect(iconRect.x + iconRect.width).toBeLessThanOrEqual(clearRect.x);
        } else {
            expect(clearRect.x + clearRect.width).toBeLessThanOrEqual(iconRect.x);
        }
    }

    return styles.paddingInlineEnd + styles.scrollbarWidth - occupiedEnd;
}
