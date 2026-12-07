import * as React from 'react';

import userEvent from '@testing-library/user-event';

import {render, screen, waitFor} from '../../../../test-utils/utils';
import {MobileProvider} from '../../mobile';
import {Select} from '../Select';
import {SelectQa} from '../constants';
import type {SelectProps} from '../types';

import {DEFAULT_OPTIONS, SELECT_CONTROL_BUTTON_OPEN_CLASS, TEST_QA} from './utils';

function renderSelect(props: Partial<SelectProps> = {}, mobile = false) {
    return render(
        <MobileProvider mobile={mobile}>
            <Select options={DEFAULT_OPTIONS} qa={TEST_QA} {...props} />
            <button type="button">Next</button>
        </MobileProvider>,
    );
}

describe('Select onOpenChange', () => {
    test.each(['ArrowDown', 'ArrowUp'])(
        'reports %s on the closed control as list navigation',
        async (key) => {
            const onOpenChange = jest.fn();
            renderSelect({onOpenChange});
            const user = userEvent.setup();

            await user.keyboard('[Tab]');
            await user.keyboard(`[${key}]`);

            expect(onOpenChange).toHaveBeenCalledTimes(1);
            expect(onOpenChange).toHaveBeenCalledWith(
                true,
                expect.any(KeyboardEvent),
                'list-navigation',
            );
        },
    );

    test.each([
        ['an uncontrolled', {defaultOpen: true}],
        ['a controlled', {open: true}],
    ])('reports Escape on the control of %s Select once', async (_name, openProps) => {
        const onOpenChange = jest.fn();
        const onClose = jest.fn();
        renderSelect({...openProps, onOpenChange, onClose});
        const user = userEvent.setup();

        await user.keyboard('[Tab]');
        await user.keyboard('{Escape}');

        expect(onOpenChange).toHaveBeenCalledTimes(1);
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.any(KeyboardEvent), 'escape-key');
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    test('reports Escape in the filter', async () => {
        const onOpenChange = jest.fn();
        renderSelect({onOpenChange, filterable: true});
        const user = userEvent.setup();

        await user.click(screen.getByTestId(TEST_QA));
        await waitFor(() => expect(screen.getByRole('combobox', {name: 'Filter'})).toHaveFocus());
        await user.keyboard('{Escape}');

        expect(onOpenChange).toHaveBeenCalledTimes(2);
        expect(onOpenChange).toHaveBeenLastCalledWith(
            false,
            expect.any(KeyboardEvent),
            'escape-key',
        );
    });

    test('reports a press outside the popup', async () => {
        const onOpenChange = jest.fn();
        renderSelect({onOpenChange});
        const user = userEvent.setup();

        await user.click(screen.getByTestId(TEST_QA));
        await user.click(screen.getByRole('button', {name: 'Next'}));

        expect(onOpenChange).toHaveBeenCalledTimes(2);
        expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.any(Event), 'outside-press');
    });

    test('reports the focus leaving the Select', async () => {
        const onOpenChange = jest.fn();
        renderSelect({onOpenChange});
        const user = userEvent.setup();

        await user.click(screen.getByTestId(TEST_QA));
        await user.keyboard('[Tab]');

        expect(onOpenChange).toHaveBeenCalledTimes(2);
        expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.any(FocusEvent), 'focus-out');
    });

    test('passes the reason of the mobile sheet', async () => {
        const onOpenChange = jest.fn();
        renderSelect({onOpenChange}, true);
        const user = userEvent.setup();

        await user.click(screen.getByTestId(TEST_QA));
        await waitFor(() => expect(screen.getByRole('option', {name: 'JavaScript'})).toHaveFocus());
        await user.keyboard('{Escape}');

        expect(onOpenChange).toHaveBeenCalledTimes(2);
        expect(onOpenChange).toHaveBeenLastCalledWith(
            false,
            expect.any(KeyboardEvent),
            'escape-key',
        );
    });

    describe('option action', () => {
        test('reports an option clicked in a single Select', async () => {
            const onOpenChange = jest.fn();
            renderSelect({onOpenChange});
            const user = userEvent.setup();

            await user.click(screen.getByTestId(TEST_QA));
            await user.click(screen.getByRole('option', {name: 'Python'}));

            expect(onOpenChange).toHaveBeenCalledTimes(2);
            expect(onOpenChange).toHaveBeenLastCalledWith(
                false,
                expect.any(MouseEvent),
                'option-action',
            );
        });

        test('reports an option applied with Enter in a single Select', async () => {
            const onOpenChange = jest.fn();
            renderSelect({onOpenChange});
            const user = userEvent.setup();

            await user.keyboard('[Tab]');
            await user.keyboard('[ArrowDown]');
            await user.keyboard('[Enter]');

            expect(onOpenChange).toHaveBeenCalledTimes(2);
            expect(onOpenChange).toHaveBeenLastCalledWith(
                false,
                expect.any(KeyboardEvent),
                'option-action',
            );
        });

        test('reports the selected option clicked again', async () => {
            const onOpenChange = jest.fn();
            const onUpdate = jest.fn();
            renderSelect({onOpenChange, onUpdate, defaultValue: ['python']});
            const user = userEvent.setup();

            await user.click(screen.getByTestId(TEST_QA));
            await user.click(screen.getByRole('option', {name: 'Python'}));

            expect(onUpdate).not.toHaveBeenCalled();
            expect(onOpenChange).toHaveBeenLastCalledWith(
                false,
                expect.any(MouseEvent),
                'option-action',
            );
        });

        test('does not request closing in a multiple Select', async () => {
            const onOpenChange = jest.fn();
            renderSelect({onOpenChange, multiple: true});
            const user = userEvent.setup();

            await user.click(screen.getByTestId(TEST_QA));
            await user.click(screen.getByRole('option', {name: 'Python'}));

            expect(onOpenChange).toHaveBeenCalledTimes(1);
            expect(onOpenChange).toHaveBeenCalledWith(true, expect.any(MouseEvent), 'click');
        });

        test('keeps a controlled Select open when the parent ignores the request', async () => {
            const onUpdate = jest.fn();
            function KeepOpenSelect() {
                const [open, setOpen] = React.useState(false);

                return (
                    <Select
                        options={DEFAULT_OPTIONS}
                        qa={TEST_QA}
                        open={open}
                        onUpdate={onUpdate}
                        onOpenChange={(nextOpen, _event, reason) => {
                            if (reason !== 'option-action') {
                                setOpen(nextOpen);
                            }
                        }}
                    />
                );
            }
            render(<KeepOpenSelect />);
            const user = userEvent.setup();
            const control = screen.getByTestId(TEST_QA);

            await user.click(control);
            await user.click(screen.getByRole('option', {name: 'Python'}));

            expect(onUpdate).toHaveBeenCalledWith(['python']);
            expect(control).toHaveClass(SELECT_CONTROL_BUTTON_OPEN_CLASS);
            expect(screen.getByTestId(SelectQa.POPUP)).toBeInTheDocument();

            await user.keyboard('{Escape}');

            expect(control).not.toHaveClass(SELECT_CONTROL_BUTTON_OPEN_CLASS);
        });
    });
});
