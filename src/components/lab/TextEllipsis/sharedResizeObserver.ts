'use client';

import {flushSync} from 'react-dom';

// One ResizeObserver for every TextEllipsis: all reads happen in one callback, and all updates are
// committed in one synchronous render before paint, so no frame shows a stale string while resizing.

type Recompute = () => void;

const callbacks = new Map<Element, Recompute>();
let observer: ResizeObserver | undefined;

function runInOneCommit(recomputes: Iterable<Recompute | undefined>) {
    // An instance observes several elements: when more than one of them resized, it runs once.
    const unique = new Set(recomputes);
    flushSync(() => {
        for (const recompute of unique) {
            recompute?.();
        }
    });
}

function onResizeEntries(entries: ResizeObserverEntry[]) {
    runInOneCommit(entries.map((entry) => callbacks.get(entry.target)));
}

function recomputeAll() {
    runInOneCommit(Array.from(callbacks.values()));
}

function hasResizeObserver() {
    return typeof window.ResizeObserver !== 'undefined';
}

function hasFontEvents() {
    return 'fonts' in document && typeof document.fonts.addEventListener === 'function';
}

function listenGlobalEvents() {
    if (!hasResizeObserver()) {
        window.addEventListener('resize', recomputeAll, false);
    }
    if (hasFontEvents()) {
        document.fonts.addEventListener('loadingdone', recomputeAll);
    }
}

function unlistenGlobalEvents() {
    window.removeEventListener('resize', recomputeAll, false);
    if (hasFontEvents()) {
        document.fonts.removeEventListener('loadingdone', recomputeAll);
    }
}

/**
 * Calls `recompute` when `element` resizes and when web fonts finish loading; without
 * ResizeObserver, on window resize. Returns the function that stops it.
 */
export function observeTextEllipsis(element: Element, recompute: Recompute) {
    if (callbacks.size === 0) {
        listenGlobalEvents();
    }
    callbacks.set(element, recompute);
    if (hasResizeObserver()) {
        observer ??= new ResizeObserver(onResizeEntries);
        observer.observe(element);
    }

    return () => {
        observer?.unobserve(element);
        callbacks.delete(element);
        if (callbacks.size === 0) {
            unlistenGlobalEvents();
        }
    };
}
