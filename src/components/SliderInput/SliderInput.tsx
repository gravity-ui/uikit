'use client';

import * as React from 'react';

import {useControlledState, useFocusWithin, useLayoutEffect, useUniqId} from '../../hooks';
import {useFormResetHandler} from '../../hooks/private';
import {NumberInput} from '../NumberInput';
import type {NumberInputProps} from '../NumberInput';
import {getParsedValue} from '../NumberInput/utils';
import {Slider} from '../Slider';
import type {SliderProps, SliderSize} from '../Slider';
import {OuterAdditionalContent} from '../controls/common/OuterAdditionalContent/OuterAdditionalContent';
import {DefaultPropsContext, DefaultPropsProvider} from '../theme/DefaultPropsProvider';
import {useDefaultProps} from '../theme/useDefaultProps';
import type {AriaLabelingProps, FocusEventHandlers} from '../types';
import {block} from '../utils/cn';
import {filterDOMProps} from '../utils/filterDOMProps';

import type {SliderInputDomain} from './utils';
import {
    alignSliderInputValue,
    getAdjacentSliderInputValue,
    prepareSliderInputDomain,
} from './utils';

import './SliderInput.scss';

const b = block('slider-input');
const controlDefaults = {NumberInput: undefined, TextInput: undefined, Slider: undefined};
const inputUpdateKeys = ['ArrowUp', 'ArrowDown', 'Home', 'End'];

interface SliderInputInteraction {
    source: 'input' | 'slider' | 'reset';
    startValue: number;
    lastValue: number;
    pendingValue?: number;
}

export type SliderInputSize = SliderSize;

type SliderInputSliderProps = Pick<
    SliderProps<number>,
    | 'value'
    | 'defaultValue'
    | 'min'
    | 'max'
    | 'step'
    | 'marks'
    | 'markFormat'
    | 'form'
    | 'onUpdate'
    | 'onUpdateComplete'
>;

export type SliderInputProps = Omit<
    NumberInputProps,
    | keyof SliderInputSliderProps
    | 'allowDecimal'
    | 'hiddenControls'
    | 'hasClear'
    | 'view'
    | 'shiftMultiplier'
    | 'onFocus'
    | 'onBlur'
> &
    SliderInputSliderProps &
    AriaLabelingProps &
    FocusEventHandlers<HTMLDivElement>;

interface NumberInputFieldProps extends NumberInputProps {
    domain: SliderInputDomain;
    committedValue: number;
    onEdit: (value: number | null) => void;
    onCommit: () => void;
}

function NumberInputField({
    domain,
    committedValue,
    onEdit,
    onCommit,
    onChange,
    onKeyDown,
    onKeyUp,
    ...props
}: NumberInputFieldProps) {
    const editable = !props.disabled && !props.readOnly;

    const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (event) => {
        if (editable) {
            switch (event.key) {
                case 'ArrowUp':
                case 'ArrowDown':
                    onEdit(
                        getAdjacentSliderInputValue(
                            props.value ?? committedValue,
                            event.key === 'ArrowUp' ? 'up' : 'down',
                            domain,
                        ),
                    );
                    break;
                case 'Home':
                    onEdit(domain.min);
                    break;
                case 'End':
                    onEdit(domain.max);
                    break;
                case 'Enter':
                    onCommit();
                    break;
            }
        }
        onKeyDown?.(event);
    };

    return (
        <NumberInput
            {...props}
            min={domain.min}
            max={domain.max}
            allowDecimal
            hiddenControls
            hasClear={false}
            onChange={(event) => {
                if (editable) {
                    const {value} = getParsedValue(event.currentTarget.value);
                    onEdit(Number.isFinite(value) ? value : null);
                }
                onChange?.(event);
            }}
            onKeyDown={handleKeyDown}
            onKeyUp={(event) => {
                if (editable && inputUpdateKeys.includes(event.key)) {
                    onCommit();
                }
                onKeyUp?.(event);
            }}
            onFocus={props.controlProps?.onFocus}
            onBlur={(event) => {
                onCommit();
                props.controlProps?.onBlur?.(event);
            }}
        />
    );
}

export const SliderInput = React.forwardRef<HTMLDivElement, SliderInputProps>(
    function SliderInput(rawProps, ref) {
        const props = useDefaultProps('SliderInput', rawProps);
        const {
            value: valueProp,
            defaultValue: defaultValueProp,
            min,
            max,
            step,
            marks,
            markFormat,
            size = 'm',
            disabled = false,
            readOnly = false,
            name,
            form,
            onUpdate,
            onUpdateComplete,
            onFocus,
            onBlur,
            tabIndex,
            id,
            label,
            startContent,
            endContent,
            note,
            validationState,
            errorMessage,
            errorPlacement = 'outside',
            controlProps,
            className,
            style,
            qa,
            ...fieldProps
        } = props;

        const domain = React.useMemo(
            () => prepareSliderInputDomain({min, max, step, marks}),
            [min, max, step, marks],
        );
        const [storedValue, setStoredValue] = useControlledState(
            valueProp,
            defaultValueProp ?? domain.min,
        );
        const committedValue = alignSliderInputValue(storedValue, domain);
        // undefined follows the accepted value, null represents an incomplete number.
        const [draft, setDraft] = React.useState<number | null>();
        const [completion, setCompletion] = React.useState<SliderInputInteraction | null>(null);
        const interactionRef = React.useRef<SliderInputInteraction | null>(null);
        const previousStateRef = React.useRef({valueProp, domain});
        const sliderRef = React.useRef<HTMLDivElement>(null);

        useLayoutEffect(() => {
            const previous = previousStateRef.current;
            const domainChanged =
                previous.domain.min !== domain.min ||
                previous.domain.max !== domain.max ||
                previous.domain.step !== domain.step ||
                previous.domain.markPoints.length !== domain.markPoints.length ||
                previous.domain.markPoints.some(
                    (point, index) => point !== domain.markPoints[index],
                );
            const interaction = interactionRef.current;
            const externalUpdate =
                !Object.is(previous.valueProp, valueProp) &&
                committedValue !==
                    (interaction?.source === 'input' ? draft : interaction?.lastValue);
            previousStateRef.current = {valueProp, domain};

            if (disabled || readOnly || domainChanged || externalUpdate) {
                interactionRef.current = null;
                setDraft(undefined);
            }
            if (valueProp === undefined && !Object.is(storedValue, committedValue)) {
                setStoredValue(committedValue);
            }

            // A mark click or a synchronous blur can finish in the same batch as the update.
            if (completion) {
                setCompletion(null);
                if (
                    (completion.source === 'reset' || (!disabled && !readOnly)) &&
                    !domainChanged &&
                    completion.lastValue === committedValue &&
                    completion.startValue !== committedValue
                ) {
                    onUpdateComplete?.(committedValue);
                }
            }
        }, [
            committedValue,
            completion,
            disabled,
            domain,
            draft,
            onUpdateComplete,
            readOnly,
            setStoredValue,
            storedValue,
            valueProp,
        ]);

        function publish(next: number) {
            setStoredValue(next);
            onUpdate?.(next);
        }

        function edit(source: SliderInputInteraction['source'], next: number | null) {
            if (interactionRef.current?.source !== source) {
                interactionRef.current = {
                    source,
                    startValue: committedValue,
                    lastValue: committedValue,
                };
            }
            const interaction = interactionRef.current;
            if (source === 'input') {
                setDraft(next);
            }
            interaction.pendingValue = undefined;
            if (next === null) {
                return;
            }
            const aligned = alignSliderInputValue(next, domain);
            if (aligned === interaction.lastValue) {
                return;
            }
            // Keep the correction available if a consumer blurs the field before React renders.
            if (source === 'input' && aligned !== next) {
                interaction.pendingValue = aligned;
                return;
            }
            interaction.lastValue = aligned;
            publish(aligned);
        }

        function finish(source: SliderInputInteraction['source']) {
            const interaction = interactionRef.current;
            if (interaction?.source !== source) {
                return;
            }
            interactionRef.current = null;
            setDraft(undefined);
            if (interaction.pendingValue !== undefined) {
                interaction.lastValue = interaction.pendingValue;
                publish(interaction.lastValue);
            }
            setCompletion(interaction);
        }

        const finishSlider = () => finish('slider');
        const {focusWithinProps: sliderFocusWithinProps} = useFocusWithin<HTMLDivElement>({
            onBlurWithin: finishSlider,
        });
        const resetRef = useFormResetHandler({
            initialValue: committedValue,
            onReset(initialValue) {
                const startValue = interactionRef.current?.startValue ?? committedValue;
                const next = alignSliderInputValue(initialValue, domain);
                interactionRef.current = null;
                setDraft(undefined);
                if (next !== committedValue) {
                    publish(next);
                }
                setCompletion({source: 'reset', startValue, lastValue: next});
            },
        });

        const formatMark = React.useCallback(
            (value: number) => {
                const formattedValue = markFormat ? markFormat(value) : String(value);
                // rc-slider removes a selectable mark when its label is an empty string.
                return formattedValue === '' ? '\u00a0' : formattedValue;
            },
            [markFormat],
        );

        const {focusWithinProps} = useFocusWithin<HTMLDivElement>({
            onFocusWithin: onFocus,
            onBlurWithin: onBlur,
        });
        const invalid = validationState === 'invalid' && !disabled;
        const insideError = invalid && errorPlacement === 'inside' && errorMessage;
        const [errorPopup, setErrorPopup] = React.useState<HTMLSpanElement | null>(null);
        const errorMessageId = useUniqId();
        const noteId = useUniqId();
        const ariaDescribedBy = [
            props['aria-describedby'],
            note ? noteId : undefined,
            invalid && errorMessage ? errorMessageId : undefined,
        ]
            .filter(Boolean)
            .join(' ');
        const ariaProps = filterDOMProps(fieldProps, {labelable: true});
        const sharedLabel = props['aria-label'] ?? label;

        const outerDefaults = React.useContext(DefaultPropsContext);
        const withOuterDefaults = (content: React.ReactNode) =>
            content && (
                <DefaultPropsContext.Provider value={outerDefaults}>
                    {content}
                </DefaultPropsContext.Provider>
            );

        return (
            <div
                {...ariaProps}
                {...focusWithinProps}
                ref={ref}
                className={b(
                    {size, disabled, invalid, fixed: domain.min === domain.max},
                    className,
                )}
                style={style}
                data-qa={qa}
                role="group"
                aria-describedby={undefined}
                aria-disabled={disabled || undefined}
                onPointerDownCapture={(event) => {
                    if (sliderRef.current?.contains(event.target as Node)) {
                        finish('input');
                    }
                }}
            >
                <DefaultPropsProvider defaultProps={controlDefaults}>
                    <NumberInputField
                        {...fieldProps}
                        className={b('input')}
                        domain={domain}
                        committedValue={committedValue}
                        value={draft === undefined ? committedValue : draft}
                        size={size}
                        disabled={disabled}
                        readOnly={readOnly}
                        tabIndex={tabIndex}
                        id={id}
                        label={label}
                        startContent={withOuterDefaults(startContent)}
                        endContent={withOuterDefaults(endContent)}
                        validationState={invalid ? 'invalid' : undefined}
                        errorPlacement={errorPlacement}
                        errorMessage={
                            insideError && (
                                <span ref={setErrorPopup} id={errorMessageId}>
                                    {withOuterDefaults(insideError)}
                                </span>
                            )
                        }
                        controlProps={{
                            ...controlProps,
                            form,
                            // Submit the accepted number even if the draft ends in a decimal point.
                            pattern: controlProps?.pattern ?? '.*',
                            'aria-label': controlProps?.['aria-label'] ?? sharedLabel,
                            'aria-labelledby':
                                controlProps?.['aria-labelledby'] ?? props['aria-labelledby'],
                            'aria-describedby':
                                [controlProps?.['aria-describedby'], ariaDescribedBy]
                                    .filter(Boolean)
                                    .join(' ') || undefined,
                        }}
                        onEdit={(next) => edit('input', next)}
                        onCommit={() => finish('input')}
                    />
                    <Slider<number>
                        {...sliderFocusWithinProps}
                        ref={sliderRef}
                        className={b('slider')}
                        value={committedValue}
                        min={domain.min}
                        max={domain.max}
                        step={domain.step}
                        marks={domain.markPoints}
                        markFormat={formatMark}
                        size={size}
                        disabled={disabled || domain.min === domain.max}
                        tooltipDisplay="off"
                        tabIndex={tabIndex}
                        readOnly={readOnly}
                        aria-label={sharedLabel}
                        aria-labelledby={props['aria-labelledby']}
                        validationState={invalid ? 'invalid' : undefined}
                        aria-describedby={ariaDescribedBy || undefined}
                        onUpdate={(next) => edit('slider', next)}
                        onUpdateComplete={finishSlider}
                    />
                </DefaultPropsProvider>
                {name && (
                    <input
                        key={form}
                        ref={resetRef}
                        type="hidden"
                        name={name}
                        form={form}
                        value={committedValue}
                        disabled={disabled}
                    />
                )}
                {/* Keep the description available while the field's popover is unmounted. */}
                {insideError && !errorPopup && (
                    <span id={errorMessageId} hidden>
                        {insideError}
                    </span>
                )}
                <OuterAdditionalContent
                    note={note}
                    noteId={noteId}
                    errorMessage={
                        invalid && errorPlacement === 'outside' ? errorMessage : undefined
                    }
                    errorMessageId={errorMessageId}
                />
            </div>
        );
    },
);
