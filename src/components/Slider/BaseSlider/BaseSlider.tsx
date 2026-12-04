'use client';

import * as React from 'react';

import RcSlider from 'rc-slider';
import type {SliderProps, SliderRef} from 'rc-slider';

import {block} from '../../utils/cn';
import type {StateModifiers} from '../types';
import {getSliderPrecisionScale} from '../utils';

import './BaseSlider.scss';

const b = block('base-slider');

// ESM consumers may receive the CommonJS exports object instead of the component.
const Slider = (RcSlider as typeof RcSlider & {default?: typeof RcSlider}).default ?? RcSlider;

type BaseSliderProps<T = number | number[]> = {stateModifiers: StateModifiers} & Omit<
    SliderProps<T>,
    'classNames' | 'prefixCls' | 'className' | 'pushable' | 'keyboard'
>;

function getRcSliderProps(props: SliderProps): SliderProps {
    const {min = 0, max = 100, startPoint, marks} = props;
    const step = props.step ?? 0;
    const scale = getSliderPrecisionScale(min, max, step);
    if (scale === 1) {
        return props;
    }

    const scaleValue = (value: number | number[], factor: number) =>
        Array.isArray(value) ? value.map((point) => point * factor) : value * factor;

    return {
        ...props,
        min: min * scale,
        max: max * scale,
        step: step * scale,
        value: props.value === undefined ? undefined : scaleValue(props.value, scale),
        defaultValue:
            props.defaultValue === undefined ? undefined : scaleValue(props.defaultValue, scale),
        startPoint: startPoint === undefined ? undefined : startPoint * scale,
        marks: Object.fromEntries(
            Object.entries(marks ?? {}).map(([point, mark]) => [Number(point) * scale, mark]),
        ),
        onChange: (next) => props.onChange?.(scaleValue(next, 1 / scale)),
        onChangeComplete: (next) => props.onChangeComplete?.(scaleValue(next, 1 / scale)),
        handleRender: (handle, info) => {
            const value = info.value / scale;
            const originalHandle = React.cloneElement(handle, {
                'aria-valuemin': min,
                'aria-valuemax': max,
                'aria-valuenow': value,
            });
            return props.handleRender?.(originalHandle, {...info, value}) ?? originalHandle;
        },
    };
}

export const BaseSlider = React.forwardRef<SliderRef, BaseSliderProps>(function BaseSlider(
    {stateModifiers, ...restProps},
    ref,
) {
    return (
        <Slider
            {...getRcSliderProps(restProps)}
            ref={ref}
            className={b(stateModifiers)}
            classNames={{
                handle: b('handle', stateModifiers),
                rail: b('rail', stateModifiers),
                track: b('track', stateModifiers),
            }}
            pushable={false}
            dots={false}
            keyboard={true}
        />
    );
}) as <T>(p: BaseSliderProps<T> & {ref?: React.Ref<SliderRef>}) => React.ReactElement;
