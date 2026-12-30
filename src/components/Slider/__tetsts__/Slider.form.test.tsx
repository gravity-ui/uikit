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

    it.each([undefined, ''])('resets without submitting a value when name is %p', (name) => {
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

        expect(handle).toHaveAttribute('aria-valuenow', '35');
        expect(onUpdate.mock.calls).toEqual([[35]]);
        expect(onUpdateComplete.mock.calls).toEqual([[35]]);
        expect(Array.from(new FormData(form).entries())).toEqual([]);

        fireEvent.reset(form);
        expect(onUpdate).toHaveBeenCalledTimes(1);
        expect(onUpdateComplete.mock.calls).toEqual([[35], [35]]);
    });

    it('opts out of submission and reset without disabling the slider', () => {
        const onUpdate = jest.fn();
        const onUpdateComplete = jest.fn();
        const renderSlider = (disableForm: boolean) => (
            <React.Fragment>
                <form id="settings" aria-label="Settings" />
                <Slider
                    disableForm={disableForm}
                    form="settings"
                    name="amount"
                    defaultValue={35}
                    onUpdate={onUpdate}
                    onUpdateComplete={onUpdateComplete}
                />
            </React.Fragment>
        );
        const {rerender} = render(renderSlider(false));
        const form = screen.getByRole<HTMLFormElement>('form');
        expect(new FormData(form).get('amount')).toBe('35');

        rerender(renderSlider(true));
        const handle = screen.getByRole('slider');
        fireEvent.keyDown(handle, {key: 'ArrowRight', keyCode: 39});
        fireEvent.keyUp(handle, {key: 'ArrowRight', keyCode: 39});
        expect(new FormData(form).has('amount')).toBe(false);

        fireEvent.reset(form);

        expect(handle).toHaveAttribute('aria-valuenow', '36');
        expect(onUpdate.mock.calls).toEqual([[36]]);
        expect(onUpdateComplete.mock.calls).toEqual([[36]]);

        rerender(renderSlider(false));
        fireEvent.reset(form);
        expect(handle).toHaveAttribute('aria-valuenow', '35');
        expect(onUpdateComplete.mock.calls).toEqual([[36], [35]]);
    });

    it('listens only to the current form after the form prop changes', () => {
        const renderSlider = (form: string) => (
            <React.Fragment>
                <form id="first" aria-label="First" />
                <form id="second" aria-label="Second" />
                <Slider form={form} defaultValue={35} />
            </React.Fragment>
        );
        const {rerender} = render(renderSlider('first'));
        const handle = screen.getByRole('slider');
        fireEvent.keyDown(handle, {key: 'ArrowRight', keyCode: 39});
        rerender(renderSlider('second'));

        fireEvent.reset(screen.getByRole('form', {name: 'First'}));
        expect(handle).toHaveAttribute('aria-valuenow', '36');
        fireEvent.reset(screen.getByRole('form', {name: 'Second'}));
        expect(handle).toHaveAttribute('aria-valuenow', '35');
    });

    it('submits a read-only value to an external form', () => {
        render(
            <React.Fragment>
                <form id="settings" aria-label="Settings" />
                <Slider readOnly form="settings" name="amount" defaultValue={35} />
            </React.Fragment>,
        );
        const form = screen.getByRole<HTMLFormElement>('form');
        expect(new FormData(form).getAll('amount')).toEqual(['35']);
    });

    it('ignores keyboard changes on a focused read-only handle', async () => {
        const onUpdate = jest.fn();
        const onUpdateComplete = jest.fn();
        render(
            <Slider
                readOnly
                defaultValue={35}
                onUpdate={onUpdate}
                onUpdateComplete={onUpdateComplete}
            />,
        );
        const handle = screen.getByRole('slider');
        await userEvent.tab();
        expect(handle).toHaveFocus();
        fireEvent.keyDown(handle, {key: 'ArrowRight', keyCode: 39});
        fireEvent.keyUp(handle, {key: 'ArrowRight', keyCode: 39});
        expect(handle).toHaveAttribute('aria-valuenow', '35');
        expect(onUpdate).not.toHaveBeenCalled();
        expect(onUpdateComplete).not.toHaveBeenCalled();
    });

    it('lets mouse presses on a read-only handle reach the parent', () => {
        const onMouseDown = jest.fn();
        render(
            <div role="presentation" onMouseDown={onMouseDown}>
                <Slider readOnly />
            </div>,
        );
        fireEvent.mouseDown(screen.getByRole('slider'));
        expect(onMouseDown).toHaveBeenCalledTimes(1);
    });

    it('preserves the tab order of a read-only range', async () => {
        render(<Slider readOnly defaultValue={[20, 40]} tabIndex={[-1, 0]} />);
        const [, upper] = screen.getAllByRole('slider');
        await userEvent.tab();
        expect(upper).toHaveFocus();
    });

    it.each(['off', 'auto', 'on'] as const)(
        'describes read-only handles and their shared error with tooltipDisplay=%s',
        (tooltipDisplay) => {
            const descriptions: [string, string] = ['lower', 'upper'];
            render(
                <React.Fragment>
                    <span id="lower">Minimum</span>
                    <span id="upper">Maximum</span>
                    <Slider
                        readOnly
                        value={[20, 40]}
                        tooltipDisplay={tooltipDisplay}
                        aria-describedby={descriptions}
                        validationState="invalid"
                        errorMessage="Out of range"
                    />
                </React.Fragment>,
            );
            const [lower, upper] = screen.getAllByRole('slider');
            expect(lower).toHaveAccessibleDescription('Minimum Out of range');
            expect(upper).toHaveAccessibleDescription('Maximum Out of range');
            for (const handle of [lower, upper]) {
                expect(handle).toHaveAttribute('aria-readonly', 'true');
                expect(handle).not.toHaveAttribute('aria-disabled', 'true');
                expect(handle).toHaveAttribute('aria-invalid', 'true');
            }
        },
    );

    it('reflects controlled value changes in a read-only range', () => {
        const {rerender} = render(<Slider readOnly value={[20, 40]} />);
        rerender(<Slider readOnly value={[30, 60]} />);
        const [lower, upper] = screen.getAllByRole('slider');
        expect(lower).toHaveAttribute('aria-valuenow', '30');
        expect(upper).toHaveAttribute('aria-valuenow', '60');
    });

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
