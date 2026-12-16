'use client';

import * as React from 'react';

import {mergeRefs} from '../../../hooks/useForkRef';
import {useLayoutEffect} from '../../../hooks/useLayoutEffect';
import {block} from '../../utils/cn';

import {observeTextEllipsis} from './sharedResizeObserver';
import type {TextEllipsisRootProps, UseTextEllipsisOptions, UseTextEllipsisResult} from './types';
import {ELLIPSIS, computeTextEllipsis, getGraphemeBoundaries} from './utils';

import './TextEllipsis.scss';

const b = block('text-ellipsis');

/** A string fits when it is at most this much wider than the space. */
const FIT_TOLERANCE = 0.02;
/** How many times an overshooting string is recomputed with more slack. */
const MAX_VERIFY_RETRIES = 3;

interface Measured {
    dir: 'ltr' | 'rtl';
    text: string;
    truncated: boolean;
}

/** The elements a string is measured in and their widths: the string depends on nothing else. */
interface Sizes {
    container: Element;
    containerWidth: number;
    full: Element;
    fullWidth: number;
}

// One range for all measurements in a document: a live range costs on every DOM mutation.
const ranges = new WeakMap<Document, Range>();

function isSameMeasured(prev: Measured | null, next: Measured) {
    return (
        prev !== null &&
        prev.dir === next.dir &&
        prev.text === next.text &&
        prev.truncated === next.truncated
    );
}

function readSizes(full: Element, container: Element): Sizes {
    return {
        container,
        containerWidth: container.getBoundingClientRect().width,
        full,
        fullWidth: full.getBoundingClientRect().width,
    };
}

// Exact: the same layout gives the same widths, and any other width is a resize.
function isSameSizes(prev: Sizes | null, next: Sizes) {
    return (
        prev !== null &&
        prev.container === next.container &&
        prev.containerWidth === next.containerWidth &&
        prev.full === next.full &&
        prev.fullWidth === next.fullWidth
    );
}

function getRange(doc: Document) {
    let range = ranges.get(doc);
    if (!range) {
        range = doc.createRange();
        ranges.set(doc, range);
    }
    return range;
}

/** An observed element and the function that stops observing it. */
interface Observation {
    element: Element;
    stop: () => void;
}

/** Observes `element` in place of the element of `observation`, unless it is the same element. */
function follow(observation: Observation | null, element: Element | null, onResize: () => void) {
    if (observation?.element === element) {
        return observation;
    }
    observation?.stop();
    return element ? {element, stop: observeTextEllipsis(element, onResize)} : null;
}

export function useTextEllipsis({
    keepEnd = 0,
    keepStart = 0,
    position = 'end',
    text,
}: UseTextEllipsisOptions): UseTextEllipsisResult {
    const rootRef = React.useRef<HTMLElement | null>(null);
    const observationRef = React.useRef<{full: Observation | null; root: Observation | null}>({
        full: null,
        root: null,
    });
    const fullRef = React.useRef<HTMLElement | null>(null);
    const probeRef = React.useRef<HTMLElement | null>(null);
    const visibleRef = React.useRef<HTMLElement | null>(null);
    const mergedRootRef = React.useRef<{
        merged: React.RefCallback<HTMLElement>;
        ref: React.Ref<HTMLElement> | undefined;
    } | null>(null);
    const slackRef = React.useRef(0);
    const retriesRef = React.useRef(0);
    // The sizes of the last measurement of the committed text, position and kept parts.
    const sizesRef = React.useRef<Sizes | null>(null);
    // The committed recompute and the committed (shown) string, set by the first layout effect.
    const recomputeRef = React.useRef<(() => void) | null>(null);
    const shownRef = React.useRef<Measured | null>(null);
    const [measured, setMeasured] = React.useState<Measured | null>(null);
    const boundaries = React.useMemo(() => getGraphemeBoundaries(text), [text]);

    // Slices are measured apart, and kerning at the joins can add a fraction of a pixel: read the
    // shown string, and on overshoot recompute it with the overshoot as slack, a few times at most.
    const verify = React.useCallback(() => {
        const visible = visibleRef.current;
        const container = fullRef.current?.parentElement;
        if (!shownRef.current?.truncated || !visible || !container) {
            return;
        }
        const overshoot =
            visible.getBoundingClientRect().width - container.getBoundingClientRect().width;
        if (overshoot > FIT_TOLERANCE && retriesRef.current < MAX_VERIFY_RETRIES) {
            retriesRef.current += 1;
            slackRef.current += overshoot;
            recomputeRef.current?.();
        }
    }, []);

    // Reads only: the full text stays laid out, and the widths of its slices come from a Range.
    const recompute = React.useCallback(() => {
        const full = fullRef.current;
        const probe = probeRef.current;
        const container = full?.parentElement;
        if (!full || !probe || !container) {
            return;
        }
        const node = full.firstChild;
        // The DOM holds another text: this closure comes from a render that was not committed.
        if ((node?.nodeValue ?? '') !== text) {
            return;
        }
        const dir = getComputedStyle(full).direction === 'rtl' ? 'rtl' : 'ltr';
        const update = (next: Measured) => {
            setMeasured((prev) => (isSameMeasured(prev, next) ? prev : next));
        };
        if (!node) {
            update({dir, text, truncated: false});
            return;
        }
        // Not rendered (display: none): keep what is shown.
        if (full.getClientRects().length === 0) {
            return;
        }
        // The full text sits in a block as wide as the root: that is the space there is.
        const sizes = readSizes(full, container);
        sizesRef.current = sizes;
        const available = Math.max(0, sizes.containerWidth - slackRef.current);
        const range = getRange(full.ownerDocument);
        const measure = (start: number, end: number) => {
            if (end <= start) {
                return 0;
            }
            range.setStart(node, start);
            range.setEnd(node, end);
            const rects = range.getClientRects();
            let width = 0;
            for (let i = 0; i < rects.length; i++) {
                width += rects[i].width;
            }
            return width;
        };
        const result = computeTextEllipsis({
            available: available + FIT_TOLERANCE,
            boundaries,
            ellipsisWidth: probe.getBoundingClientRect().width,
            keepEnd,
            keepStart,
            measure,
            position,
            text,
        });
        const next: Measured = {dir, text: result.text, truncated: result.truncated};
        update(next);
        // The DOM already shows this string, and no commit will follow to check it: check it now.
        if (isSameMeasured(shownRef.current, next)) {
            verify();
        }
    }, [boundaries, keepEnd, keepStart, position, text, verify]);

    // Set at commit, not during render: a render that React discards (a suspended transition)
    // must not hand the observer a text that is not in the DOM.
    useLayoutEffect(() => {
        recomputeRef.current = recompute;
        shownRef.current = measured;
    });

    // The observer also reports the sizes an element has when it starts observing it, right after
    // the layout effect has measured it: a string measured at the same sizes is not measured again.
    const onResize = React.useCallback(() => {
        const full = fullRef.current;
        const container = full?.parentElement;
        if (full && container && isSameSizes(sizesRef.current, readSizes(full, container))) {
            return;
        }
        slackRef.current = 0;
        retriesRef.current = 0;
        recomputeRef.current?.();
    }, []);

    // Observing follows the committed root: the ref only records it, so a consumer ref that changes
    // on every render detaches and attaches the root without observing it again, and a root that
    // is replaced by another element is observed in its place. The full text is observed too: its
    // width follows the font (an ancestor's font-weight or letter-spacing) when the root's does not.
    useLayoutEffect(() => {
        const observation = observationRef.current;
        observation.root = follow(observation.root, rootRef.current, onResize);
        observation.full = follow(observation.full, fullRef.current, onResize);
    });

    useLayoutEffect(() => {
        const observation = observationRef.current;
        return () => {
            observation.root?.stop();
            observation.full?.stop();
            observation.root = null;
            observation.full = null;
        };
    }, []);

    useLayoutEffect(() => {
        // Sizes measured for another text, position or kept parts say nothing about this string:
        // when the text is not rendered and cannot be measured now, the next resize measures it.
        sizesRef.current = null;
        slackRef.current = 0;
        retriesRef.current = 0;
        recompute();
    }, [recompute]);

    // A new string is checked once it is committed.
    useLayoutEffect(() => {
        verify();
    }, [measured, verify]);

    const setRoot = React.useCallback((root: HTMLElement | null) => {
        rootRef.current = root;
    }, []);

    const truncated = measured?.truncated ?? false;
    const visibleText = measured?.text ?? text;

    const getRootProps = <P extends TextEllipsisRootProps = TextEllipsisRootProps>(props?: P) => {
        const {className, ref, ...rest} = props ?? ({} as P);
        // A new merged ref on every render would detach and attach the root each time.
        if (!mergedRootRef.current || mergedRootRef.current.ref !== ref) {
            mergedRootRef.current = {merged: mergeRefs(setRoot, ref), ref};
        }
        return {
            ...rest,
            className: b({measured: measured !== null, truncated}, className),
            ref: mergedRootRef.current.merged,
        };
    };

    const getFullTextProps = () => ({
        children: [
            React.createElement('bdi', {key: 'text', ref: fullRef}, text),
            React.createElement(
                'span',
                {'aria-hidden': true, className: b('probe'), key: 'probe', ref: probeRef},
                ELLIPSIS,
            ),
        ],
        className: b('full'),
    });

    const getVisibleTextProps = () => ({
        'aria-hidden': true as const,
        children: React.createElement('bdi', {dir: measured?.dir, ref: visibleRef}, visibleText),
        className: b('visible'),
    });

    return {getFullTextProps, getRootProps, getVisibleTextProps, truncated, visibleText};
}
