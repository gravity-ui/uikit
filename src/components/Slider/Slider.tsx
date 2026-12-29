'use client';

import * as React from 'react';

import {useControlledState, useUniqId} from '../../hooks';
import {useFormResetHandler} from '../../hooks/private';
import {useDirection} from '../theme';
import {useDefaultProps} from '../theme/useDefaultProps';
import {block} from '../utils/cn';
import {filterDOMProps} from '../utils/filterDOMProps';

import {BaseSlider} from './BaseSlider/BaseSlider';
import {HandleWithTooltip} from './HandleWithTooltip/HandleWithTooltip';
import type {HandleWithTooltipProps, SliderProps, StateModifiers} from './types';
import {prepareSliderInnerState} from './utils';

import './Slider.scss';

const b = block('slider');

export const Slider = React.forwardRef(function Slider(
    rawProps: SliderProps,
    ref: React.ForwardedRef<HTMLDivElement>,
) {
    const {
        value,
        defaultValue,
        size = 'm',
        min = 0,
        max = 100,
        step = 1,
        markFormat,
        marks = 2,
        tooltipDisplay,
        tooltipFormat = markFormat,
        errorMessage,
        validationState,
        disabled = false,
        readOnly: readOnlyProp = false,
        startPoint,
        inverted,
        onBlur,
        onUpdate,
        onUpdateComplete,
        onFocus,
        autoFocus = false,
        tabIndex,
        className,
        style,
        qa,
        apiRef,
        'aria-label': ariaLabelForHandle,
        'aria-labelledby': ariaLabelledByForHandle,
        'aria-describedby': ariaDescribedByForHandle,
        name,
        form,
        ...restProps
    } = useDefaultProps('Slider', rawProps);
    const direction = useDirection();
    const errorMessageId = useUniqId();
    const readOnly = readOnlyProp && !disabled;

    const innerState = prepareSliderInnerState({
        defaultValue,
        max,
        min,
        step,
        value,
        markFormat,
        marks,
        tooltipDisplay,
        tooltipFormat,
        startPoint: inverted ? Math.max(min, max) : startPoint,
    });
    const [innerValue, setValue] = useControlledState(
        innerState.value,
        innerState.defaultValue,
        onUpdate,
    );

    const handleReset = React.useCallback(
        (v: number | [number, number]) => {
            setValue(v);
            onUpdateComplete?.(v);
        },
        [onUpdateComplete, setValue],
    );

    const inputRef = useFormResetHandler({initialValue: innerValue, onReset: handleReset});

    const stateModifiers: StateModifiers = {
        size,
        error: validationState === 'invalid' && !disabled,
        disabled,
        'read-only': readOnly,
        'tooltip-display': innerState.tooltipDisplay,
        rtl: direction === 'rtl',
        'no-marks': Array.isArray(marks) ? marks.length === 0 : marks === 0,
        inverted: innerState.startPoint === innerState.max && !innerState.range,
        'with-start-point': Boolean(
            innerState.startPoint &&
            !innerState.range &&
            innerState.startPoint !== innerState.max &&
            innerState.startPoint !== innerState.min,
        ),
    };
    const hasErrorMessage = stateModifiers.error && Boolean(errorMessage);
    const sliderStyles =
        innerState.min === innerState.max
            ? {
                  handle: {
                      [stateModifiers.rtl ? 'right' : 'left']: 'var(--g-slider-handle-inset, auto)',
                  },
              }
            : undefined;

    const handleReadOnlyMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
        event.stopPropagation();
        if (event.target instanceof Element && !event.target.closest('[role="slider"]')) {
            event.preventDefault();
        }
    };

    const handleRender = (
        originHandle: HandleWithTooltipProps['originHandle'],
        originHandleProps: HandleWithTooltipProps['originHandleProps'],
    ) => {
        const handleDescription = Array.isArray(ariaDescribedByForHandle)
            ? ariaDescribedByForHandle[originHandleProps.index]
            : ariaDescribedByForHandle;
        const ariaDescribedBy = [handleDescription, hasErrorMessage ? errorMessageId : undefined]
            .filter(Boolean)
            .join(' ');
        const handleWithAria = React.cloneElement(originHandle, {
            'aria-describedby': ariaDescribedBy || undefined,
            'aria-invalid': stateModifiers.error || undefined,
            'aria-readonly': readOnly || undefined,
            // rc-slider can focus the other handle even when the value change is ignored.
            ...(readOnly && {
                onKeyDown: undefined,
                onTouchStart: undefined,
            }),
        });
        const handle =
            innerState.tooltipDisplay === 'off' ? (
                handleWithAria
            ) : (
                <HandleWithTooltip
                    originHandle={handleWithAria}
                    originHandleProps={originHandleProps}
                    stateModifiers={stateModifiers}
                    className={b('tooltip')}
                    tooltipFormat={innerState.tooltipFormat}
                />
            );

        return (
            <React.Fragment>
                {handle}
                {name ? (
                    <input
                        ref={inputRef}
                        type="hidden"
                        name={name}
                        form={form}
                        value={originHandleProps.value}
                        disabled={disabled}
                    />
                ) : null}
            </React.Fragment>
        );
    };

    return (
        <div
            {...filterDOMProps(restProps)}
            className={b(null, className)}
            style={style}
            ref={ref}
            onMouseDownCapture={readOnly ? handleReadOnlyMouseDown : undefined}
        >
            <div className={b('top', {size, 'tooltip-display': tooltipDisplay})}>
                {/* use this block to reserve place for tooltip */}
            </div>
            <BaseSlider
                ref={apiRef}
                value={innerValue}
                min={innerState.min}
                max={innerState.max}
                step={innerState.step}
                range={innerState.range}
                disabled={disabled}
                marks={innerState.marks}
                startPoint={innerState.startPoint}
                onBlur={onBlur}
                onFocus={onFocus}
                onChange={readOnly ? undefined : setValue}
                onChangeComplete={readOnly ? undefined : onUpdateComplete}
                stateModifiers={stateModifiers}
                styles={sliderStyles}
                autoFocus={autoFocus}
                tabIndex={tabIndex}
                data-qa={qa}
                handleRender={handleRender}
                reverse={stateModifiers.rtl}
                ariaLabelForHandle={ariaLabelForHandle}
                ariaLabelledByForHandle={ariaLabelledByForHandle}
            />
            {hasErrorMessage && (
                <div id={errorMessageId} className={b('error', {size})}>
                    {errorMessage}
                </div>
            )}
        </div>
    );
}) as <T extends number | [number, number]>(
    p: SliderProps<T> & {ref?: React.Ref<HTMLDivElement>},
) => React.ReactElement;
