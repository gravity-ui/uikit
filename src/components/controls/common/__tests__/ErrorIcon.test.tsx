import userEvent from '@testing-library/user-event';

import {render, screen, waitFor} from '../../../../../test-utils/utils';
import {Select} from '../../../Select';
import {LangProvider} from '../../../theme/LangProvider';
import {TextArea} from '../../TextArea';
import {TextInput} from '../../TextInput';
import {ErrorIcon} from '../ErrorIcon/ErrorIcon';

const errorProps = {
    validationState: 'invalid',
    errorPlacement: 'inside',
    errorMessage: 'Test error message',
} as const;

describe('inside error icon', () => {
    test.each([
        ['TextArea', <TextArea key="textarea" {...errorProps} />],
        ['TextInput', <TextInput key="textinput" {...errorProps} />],
        ['Select', <Select key="select" {...errorProps} />],
    ])('%s exposes its error message to keyboard users', async (_name, control) => {
        const user = userEvent.setup();
        render(control);

        const trigger = screen.getByRole('button', {name: 'Show popup with error info'});
        expect(trigger).toHaveAttribute('type', 'button');
        await user.tab();
        await user.tab();
        expect(trigger).toHaveFocus();

        await user.keyboard('{Enter}');
        expect(await screen.findByText(errorProps.errorMessage)).toBeVisible();
        expect(trigger).toHaveAttribute('aria-expanded', 'true');

        await user.keyboard('{Escape}');
        await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
        expect(trigger).toHaveFocus();
    });

    test('uses the language of its provider for the accessible name', () => {
        render(
            <LangProvider lang="ru">
                <ErrorIcon size="m" message="Ошибка" />
            </LangProvider>,
        );

        expect(
            screen.getByRole('button', {name: 'Показать попап с информацией об ошибке'}),
        ).toBeInTheDocument();
    });
});
