import userEvent from '@testing-library/user-event';

import {ColorPicker} from '../../..';
import {fireEvent, render, screen, waitFor} from '../../../../test-utils/utils';

Object.assign(jest.requireMock('@uiw/react-color'), jest.requireActual('@uiw/color-convert'));

async function selectFormat(user: ReturnType<typeof userEvent.setup>, format: 'RGB' | 'HSB') {
    await user.click(screen.getByRole('combobox'));
    await user.click(screen.getByRole('option', {name: format}));
}

describe('ColorPicker', () => {
    test('should call onOpenChange on closing with correct params', async () => {
        const onOpenChange = jest.fn();

        render(
            <div data-qa="outside">
                <ColorPicker compact defaultOpen onOpenChange={onOpenChange} />
            </div>,
        );

        const user = userEvent.setup();

        const out = screen.getByTestId('outside');
        await user.click(out);

        expect(onOpenChange).toHaveBeenCalledTimes(1);
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.any(Event), 'outside-press');
    });

    test.each([
        {withAlpha: false, initial: '#ff0000', expected: '#00ff00'},
        {withAlpha: true, initial: '#ff000080', expected: '#00ff0080'},
    ])(
        'HSB updates preserve the public HEX(A) contract: $expected',
        async ({withAlpha, initial, expected}) => {
            const onUpdate = jest.fn();
            const user = userEvent.setup();
            render(
                <ColorPicker
                    compact
                    defaultOpen
                    defaultValue={initial}
                    withAlpha={withAlpha}
                    onUpdate={onUpdate}
                />,
            );
            await selectFormat(user, 'HSB');

            fireEvent.change(screen.getByRole('spinbutton', {name: 'H'}), {
                target: {value: '120'},
            });
            await waitFor(() => expect(onUpdate).toHaveBeenLastCalledWith(expected));
        },
    );

    test('RGB keyboard updates preserve the alpha channel', async () => {
        const onUpdate = jest.fn();
        const user = userEvent.setup();
        render(
            <ColorPicker
                compact
                defaultOpen
                defaultValue="#00000080"
                withAlpha
                onUpdate={onUpdate}
            />,
        );
        await selectFormat(user, 'RGB');
        await user.click(screen.getByRole('spinbutton', {name: 'R'}));
        await user.keyboard('{ArrowUp}');
        await waitFor(() => expect(onUpdate).toHaveBeenLastCalledWith('#01000080'));
    });
});
