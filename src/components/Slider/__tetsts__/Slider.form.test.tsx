import * as React from 'react';

import userEvent from '@testing-library/user-event';

import {fireEvent, render, screen} from '../../../../test-utils/utils';
import {Slider} from '../Slider';

describe('Slider form', () => {
    it('should submit empty option by default', async () => {
        let value;
        const onSubmit = jest.fn((e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            value = [...formData.entries()];
        });
        render(
            <form data-qa="form" onSubmit={onSubmit}>
                <Slider name="slider" />
                <button type="submit" data-qa="submit">
                    submit
                </button>
            </form>,
        );
        await userEvent.click(screen.getByTestId('submit'));
        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(value).toEqual([['slider', '0']]);
    });

    it('should submit default option', async () => {
        let value;
        const onSubmit = jest.fn((e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            value = [...formData.entries()];
        });
        render(
            <form data-qa="form" onSubmit={onSubmit}>
                <Slider name="slider" defaultValue={5} />
                <button type="submit" data-qa="submit">
                    submit
                </button>
            </form>,
        );
        await userEvent.click(screen.getByTestId('submit'));
        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(value).toEqual([['slider', '5']]);
    });

    it('should submit multiple option', async () => {
        let value;
        const onSubmit = jest.fn((e) => {
            e.preventDefault();
            const formData = new FormData(e.currentTarget);
            value = [...formData.entries()];
        });
        render(
            <form data-qa="form" onSubmit={onSubmit}>
                <Slider name="slider" defaultValue={[5, 10]} />
                <button type="submit" data-qa="submit">
                    submit
                </button>
            </form>,
        );
        await userEvent.click(screen.getByTestId('submit'));
        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(value).toEqual([
            ['slider', '5'],
            ['slider', '10'],
        ]);
    });

    it('steps down from a fractional maximum without changing the other range handle', () => {
        const mark = 7.5e-7;
        render(
            <form aria-label="Example form">
                <Slider
                    name="range"
                    max={0.0000025}
                    step={5e-7}
                    marks={[mark]}
                    defaultValue={[mark, 0.0000025]}
                />
            </form>,
        );
        const handle = screen.getAllByRole('slider')[1];
        fireEvent.keyDown(handle, {key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37});

        expect(handle).toHaveAttribute('aria-valuenow', '0.000002');
        const form = screen.getByRole<HTMLFormElement>('form', {name: 'Example form'});
        expect(new FormData(form).getAll('range')).toEqual([String(mark), '0.000002']);
    });

    it.each([undefined, ''])('ignores form reset when name is %p', (name) => {
        const onUpdate = jest.fn();
        const onUpdateComplete = jest.fn();
        render(
            <form aria-label="Settings">
                <Slider
                    name={name}
                    defaultValue={35}
                    step={5}
                    onUpdate={onUpdate}
                    onUpdateComplete={onUpdateComplete}
                />
            </form>,
        );
        const form = screen.getByRole<HTMLFormElement>('form');
        const handle = screen.getByRole('slider');
        fireEvent.keyDown(handle, {key: 'ArrowRight', code: 'ArrowRight', keyCode: 39});
        fireEvent.keyUp(handle, {key: 'ArrowRight', code: 'ArrowRight', keyCode: 39});
        expect(handle).toHaveAttribute('aria-valuenow', '40');
        onUpdate.mockClear();
        onUpdateComplete.mockClear();

        fireEvent.reset(form);

        expect(handle).toHaveAttribute('aria-valuenow', '40');
        expect(onUpdate).not.toHaveBeenCalled();
        expect(onUpdateComplete).not.toHaveBeenCalled();
        expect(Array.from(new FormData(form).entries())).toEqual([]);
    });

    it('keeps a read-only slider focusable and submits its value to an external form', async () => {
        const onUpdate = jest.fn();
        const onUpdateComplete = jest.fn();
        render(
            <React.Fragment>
                <form id="settings" aria-label="Settings" />
                <span id="amount-help">Current limit</span>
                <Slider
                    readOnly
                    form="settings"
                    name="amount"
                    aria-describedby="amount-help"
                    defaultValue={35}
                    onUpdate={onUpdate}
                    onUpdateComplete={onUpdateComplete}
                />
            </React.Fragment>,
        );
        const handle = screen.getByRole('slider');
        await userEvent.tab();
        expect(handle).toHaveFocus();
        fireEvent.keyDown(handle, {key: 'ArrowRight', code: 'ArrowRight', keyCode: 39});
        fireEvent.keyUp(handle, {key: 'ArrowRight', code: 'ArrowRight', keyCode: 39});

        expect(handle).toHaveAttribute('aria-valuenow', '35');
        expect(handle).toHaveAttribute('aria-readonly', 'true');
        expect(handle).toHaveAccessibleDescription('Current limit');
        expect(onUpdate).not.toHaveBeenCalled();
        expect(onUpdateComplete).not.toHaveBeenCalled();
        const form = screen.getByRole<HTMLFormElement>('form');
        expect(new FormData(form).getAll('amount')).toEqual(['35']);
    });

    it.each(['off', 'auto', 'on'] as const)(
        'describes both read-only range handles with tooltipDisplay=%s',
        (tooltipDisplay) => {
            const descriptions: [string, string] = ['lower', 'upper'];
            const {rerender} = render(
                <Slider
                    readOnly
                    value={[20, 40]}
                    tooltipDisplay={tooltipDisplay}
                    aria-describedby={descriptions}
                    validationState="invalid"
                />,
            );
            const [lower, upper] = screen.getAllByRole('slider');
            expect(lower).toHaveAttribute('aria-describedby', 'lower');
            expect(upper).toHaveAttribute('aria-describedby', 'upper');
            for (const handle of [lower, upper]) {
                expect(handle).toHaveAttribute('aria-readonly', 'true');
                expect(handle).toHaveAttribute('aria-invalid', 'true');
            }

            rerender(<Slider readOnly value={[30, 60]} tooltipDisplay={tooltipDisplay} />);
            expect(lower).toHaveAttribute('aria-valuenow', '30');
            expect(upper).toHaveAttribute('aria-valuenow', '60');
        },
    );

    it('gives disabled precedence over readOnly', async () => {
        render(
            <form aria-label="Settings">
                <Slider disabled readOnly name="amount" defaultValue={35} />
            </form>,
        );
        const handle = screen.getByRole('slider');
        await userEvent.tab();
        expect(handle).not.toHaveFocus();
        expect(handle).not.toHaveAttribute('aria-readonly');
        expect(handle).toHaveAttribute('aria-disabled', 'true');
        const form = screen.getByRole<HTMLFormElement>('form');
        expect(new FormData(form).has('amount')).toBe(false);
    });

    it('supports form reset', async () => {
        function Test() {
            const [value, setValue] = React.useState(5);
            return (
                <form data-qa="form">
                    <Slider name="slider" value={value} onUpdate={setValue} qa="slider" />
                    <input type="reset" data-qa="reset" />
                </form>
            );
        }

        render(<Test />);
        const form = screen.getByTestId('form');
        expect(form).toHaveFormValues({slider: '5'});

        const sliderHandle = screen.getAllByRole('slider')[0];
        fireEvent.keyDown(sliderHandle, {key: 'ArrowRight', keyCode: 39, code: 'ArrowRight'});
        fireEvent.keyDown(sliderHandle, {key: 'ArrowRight', keyCode: 39, code: 'ArrowRight'});

        expect(form).toHaveFormValues({slider: '7'});

        const button = screen.getByTestId('reset');
        await userEvent.click(button);
        expect(form).toHaveFormValues({slider: '5'});
    });

    it('supports form reset range value', async () => {
        function Test() {
            const [value, setValue] = React.useState<[number, number]>([5, 10]);
            return (
                <form data-qa="form">
                    <Slider name="slider" value={value} onUpdate={setValue} />
                    <input type="reset" data-qa="reset" />
                </form>
            );
        }

        render(<Test />);
        const form = screen.getByTestId('form');
        expect(form).toHaveFormValues({slider: ['5', '10']});

        const sliderHandle = screen.getAllByRole('slider')[1];
        fireEvent.keyDown(sliderHandle, {key: 'ArrowRight', keyCode: 39, code: 'ArrowRight'});
        fireEvent.keyDown(sliderHandle, {key: 'ArrowRight', keyCode: 39, code: 'ArrowRight'});

        expect(form).toHaveFormValues({slider: ['5', '12']});

        const button = screen.getByTestId('reset');
        await userEvent.click(button);
        expect(form).toHaveFormValues({slider: ['5', '10']});
    });
});
