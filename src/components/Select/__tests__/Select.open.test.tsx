import userEvent from '@testing-library/user-event';

import {render, screen, waitFor} from '../../../../test-utils/utils';
import {MobileProvider} from '../../mobile';
import {Select} from '../Select';
import type {SelectProps} from '../types';

import {DEFAULT_OPTIONS, SELECT_CONTROL_BUTTON_OPEN_CLASS, TEST_QA} from './utils';

function renderSelect(props: Partial<SelectProps> = {}, mobile = false) {
    const onOpenChange = jest.fn();
    render(
        <MobileProvider mobile={mobile}>
            <Select options={DEFAULT_OPTIONS} qa={TEST_QA} onOpenChange={onOpenChange} {...props} />
            <button type="button">Next</button>
        </MobileProvider>,
    );

    return {onOpenChange, user: userEvent.setup(), control: screen.getByTestId(TEST_QA)};
}

describe('Select onOpenChange', () => {
    test.each(['ArrowDown', 'ArrowUp'])('reports %s on the closed control', async (key) => {
        const {onOpenChange, user} = renderSelect();

        await user.keyboard(`[Tab][${key}]`);

        expect(onOpenChange).toHaveBeenCalledWith(
            true,
            expect.any(KeyboardEvent),
            'list-navigation',
        );
    });

    test.each([
        ['an uncontrolled', {defaultOpen: true}],
        ['a controlled', {open: true}],
    ])('reports Escape on the control of %s Select once', async (_name, openProps) => {
        const onClose = jest.fn();
        const {onOpenChange, user} = renderSelect({...openProps, onClose});

        await user.keyboard('[Tab]{Escape}');

        expect(onOpenChange.mock.calls).toEqual([[false, expect.any(KeyboardEvent), 'escape-key']]);
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    test('reports a press outside the popup without the focus leaving it', async () => {
        const {onOpenChange, user, control} = renderSelect();

        await user.click(control);
        await user.click(screen.getByRole('button', {name: 'Next'}));

        expect(onOpenChange).toHaveBeenCalledTimes(2);
        expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.any(Event), 'outside-press');
    });

    test('reports the focus leaving the Select', async () => {
        const {onOpenChange, user, control} = renderSelect();

        await user.click(control);
        await user.tab();

        expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.any(FocusEvent), 'focus-out');
    });

    test('passes the reason of the mobile sheet', async () => {
        const {onOpenChange, user, control} = renderSelect({}, true);

        await user.click(control);
        await waitFor(() => expect(screen.getByRole('option', {name: 'JavaScript'})).toHaveFocus());
        await user.keyboard('{Escape}');

        expect(onOpenChange).toHaveBeenLastCalledWith(
            false,
            expect.any(KeyboardEvent),
            'escape-key',
        );
    });

    describe('option action', () => {
        test.each(['click', 'Enter'])(
            'lets the parent ignore the request to close: %s',
            async (gesture) => {
                const onUpdate = jest.fn();
                const {onOpenChange, user, control} = renderSelect({open: true, onUpdate});

                if (gesture === 'click') {
                    await user.click(screen.getByRole('option', {name: 'Python'}));
                } else {
                    await user.keyboard('[Tab][ArrowDown][Enter]');
                }

                expect(onUpdate).toHaveBeenCalledWith(['python']);
                expect(onOpenChange).toHaveBeenLastCalledWith(
                    false,
                    expect.any(gesture === 'click' ? MouseEvent : KeyboardEvent),
                    'option-action',
                );
                expect(control).toHaveClass(SELECT_CONTROL_BUTTON_OPEN_CLASS);
            },
        );

        test('reports the selected option clicked again', async () => {
            const onUpdate = jest.fn();
            const {onOpenChange, user, control} = renderSelect({
                defaultValue: ['python'],
                onUpdate,
            });

            await user.click(control);
            await user.click(screen.getByRole('option', {name: 'Python'}));

            expect(onUpdate).not.toHaveBeenCalled();
            expect(onOpenChange).toHaveBeenLastCalledWith(
                false,
                expect.any(MouseEvent),
                'option-action',
            );
        });

        test('does not request closing in a multiple Select', async () => {
            const {onOpenChange, user, control} = renderSelect({multiple: true});

            await user.click(control);
            await user.click(screen.getByRole('option', {name: 'Python'}));

            expect(onOpenChange).toHaveBeenCalledTimes(1);
        });
    });
});
