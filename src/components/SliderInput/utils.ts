import type {SliderProps} from '../Slider';
import {calculateMarksArray, getSliderPrecisionScale} from '../Slider/utils';

export interface SliderInputDomain {
    min: number;
    max: number;
    step: number | null;
    markPoints: number[];
}

const DEFAULT_MIN = 0;
const DEFAULT_MAX = 100;
const DEFAULT_STEP = 1;
const DEFAULT_MARKS = 2;

export function prepareSliderInputDomain({
    min: minProp = DEFAULT_MIN,
    max: maxProp = DEFAULT_MAX,
    step: stepProp = DEFAULT_STEP,
    marks: marksProp = DEFAULT_MARKS,
}: Pick<SliderProps<number>, 'min' | 'max' | 'step' | 'marks'>): SliderInputDomain {
    const finiteMin = Number.isFinite(minProp) ? minProp : DEFAULT_MIN;
    const finiteMax = Number.isFinite(maxProp) ? maxProp : DEFAULT_MAX;
    const min = Math.min(finiteMin, finiteMax);
    const max = Math.max(finiteMin, finiteMax);
    let step: number | null = null;
    if (stepProp !== null) {
        step = Number.isFinite(stepProp) && stepProp > 0 ? stepProp : DEFAULT_STEP;
    }

    const rawMarkPoints = Array.isArray(marksProp)
        ? marksProp
        : calculateMarksArray({
              count: Number.isFinite(marksProp) && marksProp > 0 ? Math.floor(marksProp) : 0,
              min,
              max,
          });
    const markPoints = Array.from(
        new Set(
            rawMarkPoints.filter((point) => Number.isFinite(point) && point >= min && point <= max),
        ),
    ).sort((left, right) => left - right);

    return {min, max, step, markPoints};
}

function clamp(value: number, min: number, max: number) {
    return Math.min(Math.max(value, min), max);
}

function getDecimalPlaces(value: number) {
    // Keep canonicalization in sync with Slider's step precision.
    return String(value).split('.')[1]?.length ?? 0;
}

function roundToDomainPrecision(value: number, domain: SliderInputDomain) {
    const step = domain.step ?? 0;
    const scale = getSliderPrecisionScale(domain.min, domain.max, step);
    const precision = Math.min(
        100,
        Math.max(
            getDecimalPlaces(domain.min * scale),
            getDecimalPlaces(domain.max * scale),
            getDecimalPlaces(step * scale),
        ),
    );

    return Number((value * scale).toFixed(precision)) / scale;
}

function getCandidates(value: number, domain: SliderInputDomain, stepOffset = 0) {
    const candidates = [...domain.markPoints];

    if (domain.step !== null) {
        const index = Math.round((value - domain.min) / domain.step);
        const indices = stepOffset === 0 ? [index] : [index, index + stepOffset];
        for (const stepIndex of indices) {
            const stepValue = roundToDomainPrecision(domain.min + stepIndex * domain.step, domain);
            if (stepValue >= domain.min && stepValue <= domain.max) {
                candidates.push(stepValue);
            }
        }
    }

    candidates.push(domain.min, domain.max);

    return candidates;
}

export function alignSliderInputValue(value: number, domain: SliderInputDomain) {
    const safeValue = Number.isFinite(value) ? clamp(value, domain.min, domain.max) : domain.min;

    const candidates = getCandidates(safeValue, domain);
    return candidates.reduce((nearest, candidate) => {
        const candidateDistance = Math.abs(candidate - safeValue);
        const nearestDistance = Math.abs(nearest - safeValue);
        return candidateDistance <= nearestDistance ? candidate : nearest;
    }, candidates[0]);
}

export function getAdjacentSliderInputValue(
    value: number,
    direction: 'up' | 'down',
    domain: SliderInputDomain,
) {
    const candidates = getCandidates(value, domain, direction === 'up' ? 1 : -1);
    if (direction === 'up') {
        return candidates.reduce(
            (next, candidate) => (candidate > value ? Math.min(next, candidate) : next),
            domain.max,
        );
    }
    return candidates.reduce(
        (next, candidate) => (candidate < value ? Math.max(next, candidate) : next),
        domain.min,
    );
}

export function parseSliderInputDraft(value: string) {
    const normalized = value.trim().replace(',', '.');
    if (!/^[+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?$/i.test(normalized)) {
        return undefined;
    }

    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : undefined;
}
