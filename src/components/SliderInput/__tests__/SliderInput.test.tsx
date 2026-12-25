import * as React from 'react';

import userEvent from '@testing-library/user-event';

import {fireEvent, render, screen} from '../../../../test-utils/utils';
import {TextInput} from '../../controls/TextInput';
import {DefaultPropsProvider} from '../../theme';
import {SliderInput} from '../SliderInput';

describe('SliderInput', () => {
    const getInput = () => screen.getByRole('spinbutton');
    const getSlider = () => screen.getByRole('slider');

    const pressArrowRight = () => {
        const slider = getSlider();
        fireEvent.keyDown(slider, {key: 'ArrowRight', code: 'ArrowRight', keyCode: 39});
        fireEvent.keyUp(slider, {key: 'ArrowRight', code: 'ArrowRight', keyCode: 39});
    };

    it('normalizes the default value and shows it in both controls', () => {
        render(<SliderInput min={10} max={20} defaultValue={-5} />);

        expect(getInput()).toHaveValue('10');
        expect(getSlider()).toHaveAttribute('aria-valuemin', '10');
        expect(getSlider()).toHaveAttribute('aria-valuemax', '20');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '10');
    });

    it('uses SliderInput defaults for both controls and preserves defaults in user content', () => {
        render(
            <DefaultPropsProvider
                defaultProps={{
                    SliderInput: {defaultValue: 35},
                    Slider: {validationState: 'invalid', errorMessage: 'Slider error'},
                    NumberInput: {name: 'other', readOnly: true, min: 60},
                    TextInput: {readOnly: true, validationState: 'invalid'},
                }}
            >
                <SliderInput startContent={<TextInput controlProps={{'aria-label': 'Nested'}} />} />
            </DefaultPropsProvider>,
        );

        expect(getInput()).toHaveValue('35');
        expect(getInput()).not.toHaveAttribute('readonly');
        expect(getInput()).not.toHaveAttribute('name');
        expect(getInput()).toHaveAttribute('aria-valuemin', '0');
        expect(getInput()).not.toHaveAttribute('aria-invalid');
        expect(getSlider()).not.toHaveAttribute('aria-invalid');
        expect(screen.queryByText('Slider error')).not.toBeInTheDocument();
        expect(screen.getByRole('textbox', {name: 'Nested'})).toHaveAttribute('readonly');
    });

    it('does not change a controlled value until the value prop changes', () => {
        const handleUpdate = jest.fn();
        const {rerender} = render(<SliderInput value={20} onUpdate={handleUpdate} />);

        fireEvent.change(getInput(), {target: {value: '35'}});

        expect(handleUpdate).toHaveBeenCalledWith(35);
        fireEvent.keyDown(getInput(), {key: 'Enter'});
        expect(getInput()).toHaveValue('20');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '20');

        rerender(<SliderInput value={35} onUpdate={handleUpdate} />);

        expect(getInput()).toHaveValue('35');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '35');
    });

    it('keeps the draft on rerender but gives priority to a late parent update', async () => {
        const user = userEvent.setup();
        const onUpdate = jest.fn();
        const onUpdateComplete = jest.fn();
        const props = {onUpdate, onUpdateComplete, max: 999};
        const {rerender} = render(<SliderInput {...props} value={0} />);
        const input = getInput();

        await user.clear(input);
        await user.keyboard('12');
        expect(input).toHaveValue('12');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '0');

        rerender(<SliderInput {...props} value={0} />);
        expect(input).toHaveValue('12');
        rerender(<SliderInput {...props} value={1} />);
        expect(input).toHaveValue('1');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '1');
        await user.tab();
        expect(onUpdate.mock.calls).toEqual([[1], [12]]);
        expect(onUpdateComplete).not.toHaveBeenCalled();
    });

    it('restores a rejected draft on blur and accepts a late value without completion', async () => {
        const user = userEvent.setup();
        const onUpdateComplete = jest.fn();
        const {rerender} = render(<SliderInput value={0} onUpdateComplete={onUpdateComplete} />);

        await user.clear(getInput());
        await user.keyboard('12');
        expect(getInput()).toHaveValue('12');
        await user.tab();
        expect(getInput()).toHaveValue('0');
        rerender(<SliderInput value={12} onUpdateComplete={onUpdateComplete} />);
        expect(getInput()).toHaveValue('12');
        expect(onUpdateComplete).not.toHaveBeenCalled();
    });

    it('discards the draft when the controlled value changes externally', async () => {
        const user = userEvent.setup();
        const onUpdateComplete = jest.fn();
        const form = (value: number) => (
            <form aria-label="Amount">
                <SliderInput name="amount" value={value} onUpdateComplete={onUpdateComplete} />
            </form>
        );
        const {rerender} = render(form(0));
        await user.clear(getInput());
        await user.keyboard('12');
        expect(new FormData(screen.getByRole<HTMLFormElement>('form')).get('amount')).toBe('0');

        rerender(form(75));
        expect(getInput()).toHaveValue('75');
        await user.tab();
        expect(onUpdateComplete).not.toHaveBeenCalled();
    });

    it('publishes a return to the controlled value during editing', async () => {
        const user = userEvent.setup();
        const onUpdate = jest.fn();
        render(<SliderInput value={10} onUpdate={onUpdate} />);

        await user.clear(getInput());
        await user.keyboard('10');

        expect(onUpdate.mock.calls).toEqual([[1], [10]]);
    });

    it('keeps the slider synchronized with uncontrolled input changes', () => {
        const handleUpdate = jest.fn();
        const handleUpdateComplete = jest.fn((value) => {
            expect(getInput()).toHaveValue(String(value));
            expect(getSlider()).toHaveAttribute('aria-valuenow', String(value));
        });
        render(
            <SliderInput
                defaultValue={20}
                onUpdate={handleUpdate}
                onUpdateComplete={handleUpdateComplete}
            />,
        );

        fireEvent.change(getInput(), {target: {value: '35'}});

        expect(handleUpdate).toHaveBeenLastCalledWith(35);
        expect(getInput()).toHaveValue('35');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '35');
        expect(handleUpdateComplete).not.toHaveBeenCalled();

        fireEvent.keyDown(getInput(), {key: 'Enter'});
        fireEvent.blur(getInput());

        expect(handleUpdate.mock.calls).toEqual([[35]]);
        expect(handleUpdateComplete.mock.calls).toEqual([[35]]);
    });

    it('keeps intermediate digits local until a mark is reached', async () => {
        const user = userEvent.setup();
        const onUpdate = jest.fn();
        render(
            <form aria-label="Amount">
                <SliderInput name="amount" step={null} marks={[0, 50, 100]} onUpdate={onUpdate} />
            </form>,
        );
        const form = screen.getByRole<HTMLFormElement>('form');
        await user.clear(getInput());
        await user.keyboard('5');
        expect(getInput()).toHaveValue('5');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '0');
        expect(new FormData(form).get('amount')).toBe('0');
        expect(onUpdate).not.toHaveBeenCalled();

        await user.keyboard('0');
        expect(getInput()).toHaveValue('50');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '50');
        expect(new FormData(form).getAll('amount')).toEqual(['50']);
        expect(onUpdate.mock.calls).toEqual([[50]]);
    });

    it.each(['12kg', '1e2'])('uses NumberInput filtering when pasting %s', async (text) => {
        const user = userEvent.setup();
        const onChange = jest.fn();
        const onUpdate = jest.fn();
        render(<SliderInput onChange={onChange} onUpdate={onUpdate} />);
        await user.clear(getInput());
        onChange.mockClear();
        await user.paste(text);
        expect(getInput()).toHaveValue('12');
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onUpdate.mock.calls).toEqual([[12]]);
    });

    it('keeps typed decimals in the draft and commits them', async () => {
        const user = userEvent.setup();
        const handleUpdate = jest.fn();
        render(
            <SliderInput min={0} max={1} step={0.01} defaultValue={0} onUpdate={handleUpdate} />,
        );

        const input = getInput();
        await user.clear(input);
        await user.type(input, '0.05');

        expect(input).toHaveValue('0.05');
        expect(handleUpdate).toHaveBeenLastCalledWith(0.05);
        expect(getSlider()).toHaveAttribute('aria-valuenow', '0.05');

        fireEvent.blur(input);

        expect(input).toHaveValue('0.05');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '0.05');
    });

    it('keeps a draft with trailing decimal zeros in the controlled mode', async () => {
        const user = userEvent.setup();
        render(<SliderInput min={0} max={1} step={0.01} value={0} />);

        const input = getInput();
        await user.clear(input);
        await user.type(input, '0.0');

        expect(input).toHaveValue('0.0');
    });

    it('shows the same value in the input, the slider and the form data with marks={1}', () => {
        render(
            <form aria-label="Example form">
                <SliderInput
                    name="amount"
                    min={-0.13}
                    max={66.12}
                    step={null}
                    marks={1}
                    defaultValue={18.46}
                />
            </form>,
        );

        const formValue = new FormData(
            screen.getByRole<HTMLFormElement>('form', {name: 'Example form'}),
        ).get('amount');

        expect(formValue).not.toBeNull();
        expect(getInput()).toHaveValue(String(formValue));
        expect(getSlider()).toHaveAttribute('aria-valuenow', String(formValue));
    });

    it('does not call onUpdateComplete when the value has not changed', async () => {
        const user = userEvent.setup();
        const handleUpdateComplete = jest.fn();
        render(
            <React.Fragment>
                <SliderInput defaultValue={100} onUpdateComplete={handleUpdateComplete} />
                <button type="button">Outside</button>
            </React.Fragment>,
        );

        await user.click(getInput());
        fireEvent.keyDown(getInput(), {key: 'ArrowUp'});
        fireEvent.keyDown(getInput(), {key: 'End'});
        fireEvent.keyDown(getInput(), {key: 'Enter'});
        await user.click(screen.getByRole('button', {name: 'Outside'}));

        expect(handleUpdateComplete).not.toHaveBeenCalled();
    });

    it('steps from the typed draft with the arrow keys', () => {
        const handleUpdate = jest.fn();
        const handleUpdateComplete = jest.fn();
        render(
            <SliderInput
                min={0}
                max={100}
                step={10}
                defaultValue={0}
                onUpdate={handleUpdate}
                onUpdateComplete={handleUpdateComplete}
            />,
        );

        fireEvent.change(getInput(), {target: {value: '49'}});
        expect(handleUpdate).not.toHaveBeenCalled();
        fireEvent.keyDown(getInput(), {key: 'ArrowUp'});

        expect(handleUpdate).toHaveBeenLastCalledWith(50);
        expect(handleUpdateComplete).not.toHaveBeenCalled();
        expect(getInput()).toHaveValue('50');
        fireEvent.keyUp(getInput(), {key: 'ArrowUp'});
        expect(handleUpdateComplete.mock.calls).toEqual([[50]]);

        fireEvent.change(getInput(), {target: {value: '49'}});
        fireEvent.keyDown(getInput(), {key: 'ArrowDown'});

        expect(handleUpdate).toHaveBeenLastCalledWith(40);
        expect(getInput()).toHaveValue('40');
        expect(handleUpdateComplete.mock.calls).toEqual([[50]]);
        fireEvent.keyUp(getInput(), {key: 'ArrowDown'});
        expect(handleUpdateComplete.mock.calls).toEqual([[50], [40]]);
    });

    it('normalizes the draft without onUpdateComplete when a step lands on the committed value', () => {
        const handleUpdateComplete = jest.fn();
        render(
            <SliderInput
                min={0}
                max={100}
                step={10}
                defaultValue={50}
                onUpdateComplete={handleUpdateComplete}
            />,
        );

        fireEvent.change(getInput(), {target: {value: '49'}});
        fireEvent.keyDown(getInput(), {key: 'ArrowUp'});
        fireEvent.keyUp(getInput(), {key: 'ArrowUp'});

        expect(getInput()).toHaveValue('50');
        expect(handleUpdateComplete).not.toHaveBeenCalled();
    });

    it('exposes the draft on the field and the accepted value on the handle', () => {
        render(<SliderInput min={0} max={100} step={10} defaultValue={0} />);

        expect(getInput()).not.toHaveAttribute('aria-valuetext');

        fireEvent.change(getInput(), {target: {value: '49'}});

        expect(getInput()).not.toHaveAttribute('aria-valuetext');
        expect(getInput()).toHaveAttribute('aria-valuenow', '49');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '0');

        fireEvent.keyDown(getInput(), {key: 'ArrowUp'});

        expect(getInput()).not.toHaveAttribute('aria-valuetext');
        expect(getInput()).toHaveAttribute('aria-valuenow', '50');
    });

    it.each(['inside', 'outside'] as const)(
        'shares the note and %s error between both controls',
        (errorPlacement) => {
            render(
                <SliderInput
                    aria-describedby="external-description"
                    note="Note text"
                    validationState="invalid"
                    errorPlacement={errorPlacement}
                    errorMessage="Error text"
                    defaultValue={50}
                />,
            );

            expect(screen.getByRole('group')).not.toHaveAttribute('aria-describedby');

            const ids = getInput().getAttribute('aria-describedby')?.split(' ') ?? [];
            expect(ids).toEqual(
                expect.arrayContaining([
                    'external-description',
                    screen.getByText('Note text').getAttribute('id'),
                    screen.getByText('Error text').getAttribute('id'),
                ]),
            );
            expect(getSlider()).toHaveAttribute('aria-describedby', ids.join(' '));
            expect(getInput()).toHaveAttribute('aria-invalid', 'true');
            expect(getSlider()).toHaveAttribute('aria-invalid', 'true');
        },
    );

    it('does not publish a value that is only approximately aligned to the step', () => {
        const handleUpdate = jest.fn();
        render(<SliderInput defaultValue={0} step={1} onUpdate={handleUpdate} />);

        fireEvent.change(getInput(), {target: {value: '0.00000000001'}});

        expect(handleUpdate).not.toHaveBeenCalled();
        expect(getInput()).toHaveValue('0.00000000001');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '0');
    });

    it.each([
        {min: 0, max: 0.03, step: 0.01, first: 0.01, second: 0.02},
        {min: 0, max: 1, step: 5e-7, first: 0.01, second: 0.02},
        {min: -0.016, max: 1, step: 0.016, first: 0, second: 0.02},
        {min: 0.006, max: 1, step: 0.1, first: 0.11, second: 0.21},
        {min: 2e15, max: 2e15 + 10, step: 1, first: 2e15 + 1, second: 2e15 + 2},
        {min: 5e-7, max: 1e308, step: 5e-7, first: 0.01, second: 0.02},
    ])(
        'advances one step of $step from $min with either control',
        ({min, max, step, first, second}) => {
            render(
                <form aria-label="Example form">
                    <SliderInput name="amount" min={min} max={max} step={step} marks={0} />
                </form>,
            );
            const form = screen.getByRole<HTMLFormElement>('form', {name: 'Example form'});
            const expectValue = (value: number) => {
                const expected = String(value);
                expect(getInput()).toHaveValue(expected);
                expect(getSlider()).toHaveAttribute('aria-valuenow', expected);
                expect(new FormData(form).get('amount')).toBe(expected);
            };

            fireEvent.keyDown(getInput(), {key: 'ArrowUp', code: 'ArrowUp', keyCode: 38});
            fireEvent.keyUp(getInput(), {key: 'ArrowUp', code: 'ArrowUp', keyCode: 38});
            expectValue(first);

            pressArrowRight();
            expectValue(second);
        },
    );

    it('publishes a decimal step when the minimum is smaller than its floating-point precision', () => {
        const handleUpdate = jest.fn();
        render(<SliderInput min={1e-18} max={1} step={0.1} onUpdate={handleUpdate} />);
        fireEvent.change(getInput(), {target: {value: '0.3'}});

        expect(handleUpdate).toHaveBeenCalledWith(0.3);
        expect(getSlider()).toHaveAttribute('aria-valuenow', '0.3');
    });

    it('rounds the maximum and keeps the field, slider and form aligned', () => {
        render(
            <form aria-label="Example form">
                <SliderInput
                    name="amount"
                    defaultValue={0.2}
                    step={0.1}
                    max={0.36712345678901237}
                />
            </form>,
        );
        fireEvent.keyDown(getInput(), {key: 'ArrowUp'});

        const handleValue = getSlider().getAttribute('aria-valuenow');
        expect(handleValue).toBe('0.3');
        expect(getSlider()).toHaveAttribute('aria-valuemax', '0.37');
        expect(getInput()).toHaveValue(handleValue);
        const form = screen.getByRole<HTMLFormElement>('form', {name: 'Example form'});
        expect(new FormData(form).get('amount')).toBe(handleValue);
    });

    it('collapses a range whose bounds round to the same hundredth', () => {
        render(
            <form aria-label="Example form">
                <SliderInput
                    name="amount"
                    min={0}
                    max={0.000001}
                    step={0.0000001}
                    marks={0}
                    defaultValue={0.0000001}
                />
            </form>,
        );

        expect(getInput()).toHaveValue('0');
        expect(getSlider()).toHaveAttribute('aria-disabled', 'true');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '0');
        expect(
            new FormData(screen.getByRole<HTMLFormElement>('form', {name: 'Example form'})).get(
                'amount',
            ),
        ).toBe('0');
    });

    it.each(['Enter', 'blur'])('rounds a typed decimal to hundredths on %s', (end) => {
        const onUpdate = jest.fn();
        const onUpdateComplete = jest.fn();
        render(
            <form aria-label="Amount">
                <SliderInput
                    name="amount"
                    defaultValue={0.1236}
                    step={0.001}
                    onUpdate={onUpdate}
                    onUpdateComplete={onUpdateComplete}
                />
            </form>,
        );
        const form = screen.getByRole<HTMLFormElement>('form');
        expect(getInput()).toHaveValue('0.12');
        fireEvent.input(getInput(), {target: {value: '0,4567'}});
        expect(getInput()).toHaveValue('0.4567');
        expect(new FormData(form).get('amount')).toBe('0.12');
        expect(onUpdate).not.toHaveBeenCalled();
        if (end === 'Enter') {
            fireEvent.keyDown(getInput(), {key: 'Enter'});
        } else {
            fireEvent.blur(getInput());
        }
        expect(getInput()).toHaveValue('0.46');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '0.46');
        expect(new FormData(form).get('amount')).toBe('0.46');
        expect(onUpdate.mock.calls).toEqual([[0.46]]);
        expect(onUpdateComplete.mock.calls).toEqual([[0.46]]);
    });

    it.each([
        {min: 0, max: 100, marks: 4, next: '33.33'},
        {min: 0.001, max: 0.003, marks: 1, next: '0'},
        {min: 0, max: 0.01, marks: 3, next: '0.01'},
        {min: 0.001, max: 0.101, marks: 3, next: '0.05'},
    ])('uses $next after rounding bounds and automatic marks', ({min, max, marks, next}) => {
        render(<SliderInput min={min} max={max} step={null} marks={marks} />);

        pressArrowRight();

        expect(getInput()).toHaveValue(next);
        expect(getSlider()).toHaveAttribute('aria-valuenow', next);
    });

    it('rounds and deduplicates marks before aligning a controlled value', () => {
        const markFormat = jest.fn(String);
        const onUpdate = jest.fn();
        render(
            <SliderInput
                min={-0.006}
                max={1}
                step={null}
                marks={[0.1239, 0.1241, 0.5678]}
                markFormat={markFormat}
                value={0.1239}
                onUpdate={onUpdate}
            />,
        );
        expect(getSlider()).toHaveAttribute('aria-valuemin', '-0.01');
        expect(getInput()).toHaveValue('0.12');
        expect(screen.getAllByText('0.12')).toHaveLength(1);
        expect(markFormat).toHaveBeenCalledWith(0.57);
        pressArrowRight();
        expect(onUpdate.mock.calls).toEqual([[0.57]]);
    });

    it('resolves a tie between a mark and a step like Slider', () => {
        const handleUpdate = jest.fn();
        const handleUpdateComplete = jest.fn();
        render(
            <SliderInput
                min={0}
                max={10}
                step={2}
                marks={[1]}
                defaultValue={0}
                onUpdate={handleUpdate}
                onUpdateComplete={handleUpdateComplete}
            />,
        );

        fireEvent.change(getInput(), {target: {value: '1.5'}});
        fireEvent.blur(getInput());

        expect(handleUpdate).toHaveBeenLastCalledWith(2);
        expect(handleUpdateComplete).toHaveBeenLastCalledWith(2);
        expect(getInput()).toHaveValue('2');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '2');
    });

    it('normalizes an uncontrolled value when the allowed domain changes', () => {
        const handleUpdate = jest.fn();
        const {rerender} = render(
            <SliderInput
                defaultValue={50}
                min={0}
                max={100}
                step={null}
                marks={[0, 50, 100]}
                onUpdate={handleUpdate}
            />,
        );

        rerender(
            <SliderInput
                defaultValue={50}
                min={0}
                max={60}
                step={null}
                marks={[0, 30, 60]}
                onUpdate={handleUpdate}
            />,
        );

        expect(getInput()).toHaveValue('60');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '60');
        expect(handleUpdate).not.toHaveBeenCalled();
    });

    it('keeps the input synchronized and completes a keyboard slider update', () => {
        const handleUpdate = jest.fn();
        const handleUpdateComplete = jest.fn();
        render(
            <SliderInput
                defaultValue={20}
                step={5}
                onUpdate={handleUpdate}
                onUpdateComplete={handleUpdateComplete}
            />,
        );

        pressArrowRight();

        expect(handleUpdate).toHaveBeenLastCalledWith(25);
        expect(handleUpdateComplete).toHaveBeenLastCalledWith(25);
        expect(getInput()).toHaveValue('25');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '25');
    });

    it.each([undefined, () => ''])('keeps marks selectable with formatter %p', (markFormat) => {
        render(
            <SliderInput
                min={0}
                max={100}
                defaultValue={0}
                marks={[20, 60]}
                step={null}
                markFormat={markFormat}
            />,
        );

        pressArrowRight();

        expect(getInput()).toHaveValue('20');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '20');
    });

    it('shares sorted unique finite in-domain marks and endpoints between both controls', () => {
        const markFormat = jest.fn(String);
        render(
            <SliderInput
                min={0}
                max={100}
                defaultValue={0}
                step={null}
                marks={[60, NaN, -10, 20, Infinity, 60, 110, -Infinity]}
                markFormat={markFormat}
            />,
        );

        for (const value of [20, 60, 100]) {
            fireEvent.keyDown(getInput(), {key: 'ArrowUp'});
            fireEvent.keyUp(getInput(), {key: 'ArrowUp'});
            expect(getInput()).toHaveValue(String(value));
            expect(getSlider()).toHaveAttribute('aria-valuenow', String(value));
        }
        for (const value of [60, 20, 0]) {
            fireEvent.keyDown(getSlider(), {key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37});
            fireEvent.keyUp(getSlider(), {key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37});
            expect(getInput()).toHaveValue(String(value));
            expect(getSlider()).toHaveAttribute('aria-valuenow', String(value));
        }
        expect([...new Set(markFormat.mock.calls.map(([value]) => value))]).toEqual([20, 60]);
    });

    it('moves the input to the next allowed value with ArrowUp', () => {
        const handleUpdate = jest.fn();
        const handleUpdateComplete = jest.fn();
        render(
            <SliderInput
                defaultValue={20}
                step={5}
                onUpdate={handleUpdate}
                onUpdateComplete={handleUpdateComplete}
            />,
        );

        fireEvent.keyDown(getInput(), {key: 'ArrowUp', code: 'ArrowUp', keyCode: 38});

        expect(handleUpdate).toHaveBeenLastCalledWith(25);
        expect(handleUpdateComplete).not.toHaveBeenCalled();
        expect(getInput()).toHaveValue('25');
        fireEvent.keyUp(getInput(), {key: 'ArrowUp', code: 'ArrowUp', keyCode: 38});
        expect(handleUpdateComplete.mock.calls).toEqual([[25]]);
    });

    it('steps from the accepted number when the field is empty and respects both bounds', async () => {
        const user = userEvent.setup();
        const onUpdate = jest.fn();
        render(<SliderInput min={5} max={23} step={5} defaultValue={15} onUpdate={onUpdate} />);
        await user.clear(getInput());
        await user.keyboard('{ArrowDown}{End}{Home}');
        expect(onUpdate.mock.calls).toEqual([[10], [23], [5]]);
        expect(getInput()).toHaveValue('5');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '5');
    });

    it.each([
        {step: null, marks: [0, 20, 60, 100], next: 60},
        {step: 10, marks: [0, 24, 100], next: 24},
    ])('steps to $next once and lets keyboard events bubble', ({step, marks, next}) => {
        const onKeyDown = jest.fn();
        const onKeyUp = jest.fn();
        const onUpdate = jest.fn();
        const onUpdateComplete = jest.fn();
        const onParentKeyDown = jest.fn();
        render(
            <form aria-label="Amount">
                <SliderInput
                    name="amount"
                    defaultValue={20}
                    step={step}
                    marks={marks}
                    onKeyDown={onKeyDown}
                    onKeyUp={onKeyUp}
                    onUpdate={onUpdate}
                    onUpdateComplete={onUpdateComplete}
                />
            </form>,
        );
        const form = screen.getByRole<HTMLFormElement>('form');
        document.addEventListener('keydown', onParentKeyDown, {once: true});
        fireEvent.keyDown(getInput(), {key: 'ArrowUp'});
        fireEvent.keyUp(getInput(), {key: 'ArrowUp'});
        fireEvent.blur(getInput());
        expect(onKeyDown).toHaveBeenCalledTimes(1);
        expect(onKeyUp).toHaveBeenCalledTimes(1);
        expect(onParentKeyDown).toHaveBeenCalledTimes(1);
        expect(onUpdate.mock.calls).toEqual([[next]]);
        expect(onUpdateComplete.mock.calls).toEqual([[next]]);
        expect(getInput()).toHaveValue(String(next));
        expect(new FormData(form).getAll('amount')).toEqual([String(next)]);
    });

    it('submits one canonical value without naming the visible input', async () => {
        const submittedEntries: Array<[string, FormDataEntryValue]> = [];
        const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {
            event.preventDefault();
            submittedEntries.push(...new FormData(event.currentTarget).entries());
        };
        render(
            <form onSubmit={handleSubmit}>
                <SliderInput name="amount" defaultValue={35} />
                <button type="submit">Submit</button>
            </form>,
        );

        expect(getInput()).not.toHaveAttribute('name');

        await userEvent.click(screen.getByRole('button', {name: 'Submit'}));

        expect(submittedEntries).toEqual([['amount', '35']]);
    });

    it.each([undefined, ''])('does not submit or reset without a name (%p)', (name) => {
        render(
            <form aria-label="Amount">
                <SliderInput name={name} defaultValue={35} />
            </form>,
        );
        const form = screen.getByRole<HTMLFormElement>('form');
        fireEvent.change(getInput(), {target: {value: '40'}});
        fireEvent.reset(form);
        expect(getInput()).toHaveValue('40');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '40');
        expect([...new FormData(form)]).toEqual([]);
    });

    it.each(['readOnly', 'disabled'] as const)('blocks edits when %s', (mode) => {
        const onUpdate = jest.fn();
        const onUpdateComplete = jest.fn();
        render(
            <form aria-label="Amount">
                <SliderInput
                    name="amount"
                    defaultValue={35}
                    readOnly={mode === 'readOnly'}
                    disabled={mode === 'disabled'}
                    onUpdate={onUpdate}
                    onUpdateComplete={onUpdateComplete}
                />
            </form>,
        );
        for (const key of ['ArrowUp', 'ArrowDown', 'Home', 'End', 'Enter']) {
            fireEvent.keyDown(getInput(), {key});
            fireEvent.keyUp(getInput(), {key});
        }
        pressArrowRight();
        expect(getInput()).toHaveValue('35');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '35');
        expect(onUpdate).not.toHaveBeenCalled();
        expect(onUpdateComplete).not.toHaveBeenCalled();
        const form = screen.getByRole<HTMLFormElement>('form');
        expect(new FormData(form).getAll('amount')).toEqual(mode === 'readOnly' ? ['35'] : []);
    });

    it('restores the form value when a controlled update is rejected', () => {
        render(
            <form aria-label="Example form">
                <SliderInput name="amount" value={35} step={5} />
            </form>,
        );
        fireEvent.change(getInput(), {target: {value: '40'}});
        const form = screen.getByRole<HTMLFormElement>('form', {name: 'Example form'});
        expect(new FormData(form).get('amount')).toBe('35');
    });

    it.each([
        {response: 'accepts', result: 35, completed: [[35]]},
        {response: 'rejects', result: 40, completed: []},
        {response: 'replaces', result: 45, completed: []},
    ])('handles a reset when the parent $response the value', async ({result, completed}) => {
        const onUpdate = jest.fn();
        const onUpdateComplete = jest.fn((value: number) => {
            expect(getSlider()).toHaveAttribute('aria-valuenow', String(value));
        });
        const form = (value: number) => (
            <form aria-label="Amount">
                <SliderInput
                    name="amount"
                    value={value}
                    onUpdate={onUpdate}
                    onUpdateComplete={onUpdateComplete}
                />
                <button type="reset">Reset</button>
            </form>
        );
        const {rerender} = render(form(35));
        rerender(form(40));
        onUpdate.mockImplementation(() => rerender(form(result)));

        await userEvent.click(screen.getByRole('button', {name: 'Reset'}));

        expect(onUpdate.mock.calls).toEqual([[35]]);
        expect(onUpdateComplete.mock.calls).toEqual(completed);
        expect(getInput()).toHaveValue(String(result));
        expect(getSlider()).toHaveAttribute('aria-valuenow', String(result));
        const formData = new FormData(screen.getByRole<HTMLFormElement>('form'));
        expect(formData.get('amount')).toBe(String(result));
    });

    it.each(['readOnly', 'disabled'] as const)(
        'reports a changed reset value once while %s',
        (mode) => {
            const onUpdate = jest.fn();
            const onUpdateComplete = jest.fn();
            const field = (locked: boolean) => (
                <form aria-label="Amount">
                    <SliderInput
                        name="amount"
                        defaultValue={35}
                        readOnly={locked && mode === 'readOnly'}
                        disabled={locked && mode === 'disabled'}
                        onUpdate={onUpdate}
                        onUpdateComplete={onUpdateComplete}
                    />
                </form>
            );
            const {rerender} = render(field(false));
            fireEvent.change(getInput(), {target: {value: '40'}});
            fireEvent.blur(getInput());
            rerender(field(true));

            const form = screen.getByRole<HTMLFormElement>('form');
            fireEvent.reset(form);
            expect(getInput()).toHaveValue('35');
            expect(getSlider()).toHaveAttribute('aria-valuenow', '35');
            expect(new FormData(form).getAll('amount')).toEqual(mode === 'readOnly' ? ['35'] : []);
            expect(onUpdateComplete.mock.calls).toEqual([[40], [35]]);

            fireEvent.reset(form);
            expect(onUpdate.mock.calls).toEqual([[40], [35]]);
            expect(onUpdateComplete.mock.calls).toEqual([[40], [35]]);
        },
    );

    it('restores the visible draft on native form reset', async () => {
        const handleUpdate = jest.fn();
        const handleUpdateComplete = jest.fn();
        render(
            <form>
                <SliderInput
                    name="amount"
                    defaultValue={20}
                    step={5}
                    onUpdate={handleUpdate}
                    onUpdateComplete={handleUpdateComplete}
                />
                <button type="reset">Reset</button>
            </form>,
        );

        fireEvent.change(getInput(), {target: {value: '35'}});
        fireEvent.change(getInput(), {target: {value: '22'}});
        expect(getInput()).toHaveValue('22');

        await userEvent.click(screen.getByRole('button', {name: 'Reset'}));

        expect(getInput()).toHaveValue('20');
        expect(handleUpdate.mock.calls).toEqual([[35], [20]]);
        expect(handleUpdateComplete).not.toHaveBeenCalled();
        fireEvent.blur(getInput());
        expect(handleUpdateComplete).not.toHaveBeenCalled();
    });

    it('keeps a native reset canonical after the allowed domain changes', async () => {
        const handleUpdate = jest.fn();
        const handleUpdateComplete = jest.fn();
        const {rerender} = render(
            <form>
                <SliderInput
                    name="amount"
                    defaultValue={50}
                    onUpdate={handleUpdate}
                    onUpdateComplete={handleUpdateComplete}
                />
                <button type="reset">Reset</button>
            </form>,
        );

        rerender(
            <form>
                <SliderInput
                    name="amount"
                    defaultValue={50}
                    max={60}
                    step={null}
                    marks={[0, 30, 60]}
                    onUpdate={handleUpdate}
                    onUpdateComplete={handleUpdateComplete}
                />
                <button type="reset">Reset</button>
            </form>,
        );
        handleUpdate.mockClear();
        handleUpdateComplete.mockClear();

        await userEvent.click(screen.getByRole('button', {name: 'Reset'}));

        expect(handleUpdate).not.toHaveBeenCalled();
        expect(handleUpdateComplete).not.toHaveBeenCalled();
        expect(getInput()).toHaveValue('60');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '60');

        fireEvent.change(getInput(), {target: {value: '30'}});
        fireEvent.blur(getInput());
        await userEvent.click(screen.getByRole('button', {name: 'Reset'}));

        expect(handleUpdate.mock.calls).toEqual([[30], [60]]);
        expect(handleUpdateComplete.mock.calls).toEqual([[30], [60]]);
        expect(getInput()).toHaveValue('60');
    });

    it.each([
        {end: 'keyup', returnToStart: false},
        {end: 'blur', returnToStart: false},
        {end: 'keyup', returnToStart: true},
        {end: 'blur', returnToStart: true},
    ])(
        'completes repeated input keys on $end (return to start: $returnToStart)',
        ({end, returnToStart}) => {
            const handleUpdate = jest.fn();
            const handleUpdateComplete = jest.fn();
            render(
                <SliderInput
                    defaultValue={20}
                    step={5}
                    onUpdate={handleUpdate}
                    onUpdateComplete={handleUpdateComplete}
                />,
            );

            fireEvent.keyDown(getInput(), {key: 'ArrowUp'});
            const lastKey = returnToStart ? 'ArrowDown' : 'ArrowUp';
            fireEvent.keyDown(getInput(), {key: lastKey, repeat: !returnToStart});

            expect(handleUpdate.mock.calls).toEqual([[25], [returnToStart ? 20 : 30]]);
            expect(handleUpdateComplete).not.toHaveBeenCalled();
            if (end === 'blur') {
                fireEvent.blur(getInput());
            } else {
                fireEvent.keyUp(getInput(), {key: lastKey});
            }
            expect(handleUpdateComplete.mock.calls).toEqual(returnToStart ? [] : [[30]]);

            fireEvent.keyUp(getInput(), {key: lastKey});
            fireEvent.blur(getInput());
            expect(handleUpdateComplete.mock.calls).toEqual(returnToStart ? [] : [[30]]);
        },
    );

    it.each([
        {mode: 'accepted', nextValue: 50, completed: [[50]]},
        {mode: 'rejected', nextValue: 35, completed: []},
        {mode: 'replaced externally', nextValue: 45, completed: []},
    ])('completes only an accepted controlled edit: $mode', ({nextValue, completed}) => {
        const onUpdate = jest.fn();
        const onUpdateComplete = jest.fn();
        function Example() {
            const [value, setValue] = React.useState(35);
            return (
                <SliderInput
                    name="amount"
                    step={5}
                    value={value}
                    onUpdate={(next) => {
                        onUpdate(next);
                        setValue(nextValue);
                    }}
                    onUpdateComplete={onUpdateComplete}
                />
            );
        }
        render(
            <form aria-label="Amount">
                <Example />
            </form>,
        );
        const form = screen.getByRole<HTMLFormElement>('form');
        fireEvent.change(getInput(), {target: {value: '49'}});
        expect(new FormData(form).get('amount')).toBe('35');
        fireEvent.keyDown(getInput(), {key: 'Enter'});
        fireEvent.blur(getInput());
        expect(getInput()).toHaveValue(String(nextValue));
        expect(getSlider()).toHaveAttribute('aria-valuenow', String(nextValue));
        expect(new FormData(form).getAll('amount')).toEqual([String(nextValue)]);
        expect(onUpdate.mock.calls).toEqual([[50]]);
        expect(onUpdateComplete.mock.calls).toEqual(completed);
    });

    it('cancels a draft when the bounds change without publishing a value', () => {
        const onUpdate = jest.fn();
        const onUpdateComplete = jest.fn();
        const props = {defaultValue: 35, step: 5, name: 'amount', onUpdate, onUpdateComplete};
        const field = (max: number) => (
            <form aria-label="Amount">
                <SliderInput {...props} max={max} />
            </form>
        );
        const {rerender} = render(field(100));
        fireEvent.change(getInput(), {target: {value: '49'}});
        rerender(field(30));
        fireEvent.blur(getInput());
        expect(getInput()).toHaveValue('30');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '30');
        expect(new FormData(screen.getByRole<HTMLFormElement>('form')).get('amount')).toBe('30');
        expect(onUpdate).not.toHaveBeenCalled();
        expect(onUpdateComplete).not.toHaveBeenCalled();
    });

    it.each([
        {mode: 'equivalent marks', marks: [100, 0, 0], step: 1, completed: [[50]]},
        {mode: 'changed marks', marks: [0, 25, 100], step: 1, completed: []},
        {mode: 'changed step', marks: [0, 100], step: 2, completed: []},
    ])('handles a pending edit after $mode', ({marks, step, completed}) => {
        const handleUpdate = jest.fn();
        const handleUpdateComplete = jest.fn();
        const props = {
            defaultValue: 20,
            onUpdate: handleUpdate,
            onUpdateComplete: handleUpdateComplete,
        };
        const {rerender} = render(<SliderInput {...props} marks={[0, 100]} step={1} />);

        fireEvent.change(getInput(), {target: {value: '50'}});
        rerender(<SliderInput {...props} marks={marks} step={step} />);

        expect(handleUpdateComplete).not.toHaveBeenCalled();
        fireEvent.blur(getInput());
        expect(handleUpdate.mock.calls).toEqual([[50]]);
        expect(handleUpdateComplete.mock.calls).toEqual(completed);
        expect(getInput()).toHaveValue('50');
    });

    it.each([1, 3])('keeps rounded marks within a 0.01 range (marks=%s)', (marks) => {
        const markFormat = jest.fn(String);
        render(
            <SliderInput
                min={0.01}
                max={0.02}
                defaultValue={0.01}
                step={null}
                marks={marks}
                markFormat={markFormat}
            />,
        );

        expect(markFormat).not.toHaveBeenCalledWith(0);
        pressArrowRight();
        expect(getInput()).toHaveValue('0.02');
        expect(getSlider()).toHaveAttribute('aria-valuenow', '0.02');
    });

    it('submits a fixed domain value while disabling only the slider', () => {
        render(
            <form aria-label="Example form">
                <SliderInput name="amount" min={5} max={5} defaultValue={0} />
            </form>,
        );

        expect(getInput()).toHaveValue('5');
        expect(getInput()).not.toBeDisabled();
        expect(getSlider()).toHaveAttribute('aria-disabled', 'true');
        expect([
            ...new FormData(screen.getByRole<HTMLFormElement>('form', {name: 'Example form'})),
        ]).toEqual([['amount', '5']]);
    });

    it.each([
        {controlled: false, callback: 'onKeyDown'},
        {controlled: true, callback: 'onKeyDown'},
        {controlled: false, callback: 'onChange'},
        {controlled: true, callback: 'onChange'},
        {controlled: false, callback: 'onUpdate'},
        {controlled: true, callback: 'onUpdate'},
    ])(
        'finishes a synchronous $callback blur (controlled: $controlled)',
        async ({controlled, callback}) => {
            const handleUpdate = jest.fn();
            const handleUpdateComplete = jest.fn();
            function Example() {
                const [value, setValue] = React.useState(10);
                return (
                    <SliderInput
                        value={controlled ? value : undefined}
                        defaultValue={10}
                        onUpdate={(nextValue) => {
                            handleUpdate(nextValue);
                            setValue(nextValue);
                            if (callback === 'onUpdate') {
                                getInput().blur();
                            }
                        }}
                        onUpdateComplete={handleUpdateComplete}
                        onKeyDown={
                            callback === 'onKeyDown'
                                ? (event) => event.currentTarget.blur()
                                : undefined
                        }
                        onChange={
                            callback === 'onChange'
                                ? (event) => event.currentTarget.blur()
                                : undefined
                        }
                    />
                );
            }
            render(<Example />);
            await userEvent.click(getInput());
            expect(handleUpdateComplete).not.toHaveBeenCalled();

            if (callback === 'onChange') {
                fireEvent.change(getInput(), {target: {value: '11'}});
            } else {
                fireEvent.keyDown(getInput(), {key: 'ArrowUp'});
            }

            expect(handleUpdate.mock.calls).toEqual([[11]]);
            expect(handleUpdateComplete.mock.calls).toEqual([[11]]);
            expect(getInput()).toHaveValue('11');
            fireEvent.keyUp(getInput(), {key: 'ArrowUp'});
            fireEvent.blur(getInput());
            expect(handleUpdateComplete.mock.calls).toEqual([[11]]);
        },
    );

    it('reports focus only when focus enters or leaves the whole control', async () => {
        const user = userEvent.setup();
        const handleFocus = jest.fn();
        const handleBlur = jest.fn();
        render(
            <React.Fragment>
                <SliderInput onFocus={handleFocus} onBlur={handleBlur} />
                <button type="button">Outside</button>
            </React.Fragment>,
        );

        await user.click(getInput());
        expect(handleFocus).toHaveBeenCalledTimes(1);
        expect(handleBlur).not.toHaveBeenCalled();

        await user.click(getSlider());
        expect(handleFocus).toHaveBeenCalledTimes(1);
        expect(handleBlur).not.toHaveBeenCalled();

        await user.click(screen.getByRole('button', {name: 'Outside'}));
        expect(handleFocus).toHaveBeenCalledTimes(1);
        expect(handleBlur).toHaveBeenCalledTimes(1);
    });

    it('forwards refs to the root and the visible input', () => {
        const rootRef = React.createRef<HTMLDivElement>();
        const controlRef = React.createRef<HTMLInputElement>();

        render(<SliderInput ref={rootRef} controlRef={controlRef} />);

        expect(rootRef.current).toBeInstanceOf(HTMLDivElement);
        expect(controlRef.current).toBe(getInput());
    });

    it('renders the shared error message after the slider', () => {
        render(
            <SliderInput
                validationState="invalid"
                errorMessage="Invalid value"
                defaultValue={50}
            />,
        );

        const errorMessage = screen.getByText('Invalid value');
        const errorPosition = getSlider().compareDocumentPosition(errorMessage);

        expect(errorPosition).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    });
});
