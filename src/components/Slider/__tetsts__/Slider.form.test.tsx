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
