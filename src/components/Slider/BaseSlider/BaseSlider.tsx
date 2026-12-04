'use client';

import * as React from 'react';

import RcSlider from 'rc-slider';
import type {SliderProps, SliderRef} from 'rc-slider';

import {block} from '../../utils/cn';
import type {StateModifiers} from '../types';
import {getSliderStepValue, needsSliderStepNormalization} from '../utils';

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
    if (!needsSliderStepNormalization(min, step)) {
        return props;
    }

    // rc-slider derives precision from decimal strings. In step units the grid is 0, 1, 2, ...
    const useStepUnits = Number.isFinite((max - min) / step);
    const unit = useStepUnits ? step : 1;
    // If the number of steps overflows, keep the original units. Give rc-slider a decimal
    // minimum that exposes the fractional digits of a step written in scientific notation.
    const trackMin = !useStepUnits && step < 1e-6 ? 1e-6 + step : 0;
    const toTrack = (value: number) => trackMin + (value - min) / unit;
    const trackMax = toTrack(max);
    const originalPoints = new Map<number, number>([
        [trackMin, min],
        [trackMax, max],
    ]);
    const trackMarks = Object.fromEntries(
        Object.entries(marks ?? {}).map(([point, mark]) => {
            const value = Number(point);
            const trackPoint = toTrack(value);
            originalPoints.set(trackPoint, value);
            return [trackPoint, mark];
        }),
    );
    const fromTrack = (point: number) =>
        originalPoints.get(point) ?? getSliderStepValue((point - trackMin) * unit, min, max, step);
    const mapValue = (value: number | number[], convert: (point: number) => number) =>
        Array.isArray(value) ? value.map(convert) : convert(value);

    return {
        ...props,
        min: trackMin,
        max: trackMax,
        step: step / unit,
        value: props.value === undefined ? undefined : mapValue(props.value, toTrack),
        defaultValue:
            props.defaultValue === undefined ? undefined : mapValue(props.defaultValue, toTrack),
        startPoint: startPoint === undefined ? undefined : toTrack(startPoint),
        marks: trackMarks,
        onChange: (next) => props.onChange?.(mapValue(next, fromTrack)),
        onChangeComplete: (next) => props.onChangeComplete?.(mapValue(next, fromTrack)),
        handleRender: (handle, info) => {
            const value = fromTrack(info.value);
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
