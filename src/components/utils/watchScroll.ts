/** How a scroll gets to its target: at once, or animated */
export type WatchScrollBehavior = 'instant' | 'smooth';

/** How many quiet frames end the watch */
const SETTLED_FRAMES = 3;
/** How many frames an instant watch lasts at most */
const INSTANT_MAX_FRAMES = 20;
/** How long a smooth scroll travels, and how long it may correct itself after that */
export const SMOOTH_SCROLL_DURATION = 300;
const SMOOTH_SCROLL_CORRECTION = 1000;

/** The reader has taken the scroll over: the watch must not pull the container back */
const USER_SCROLL_EVENTS = ['wheel', 'touchstart', 'touchmove', 'pointerdown'] as const;
const NAVIGATION_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);

export function prefersReducedMotion(): boolean {
    return (
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
}

/**
 * An instant scroll whatever the CSS `scroll-behavior` of the container says: a bare `scrollTop`
 * follows it, and with `smooth` there every write of a watch would start an animation of its own
 */
export function setScrollTop(container: HTMLElement, top: number) {
    if (typeof container.scrollTo === 'function') {
        container.scrollTo({top, behavior: 'instant'});
    } else {
        // eslint-disable-next-line no-param-reassign
        container.scrollTop = top;
    }
}

const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3;

/**
 * Brings the scroll of the container to a target that may move on the way — rows measured as they
 * appear shift the rows below them. Every frame the target is read anew and an instant position is
 * written: the target itself, or, with `smooth`, a point eased toward it. A native smooth scroll is
 * not used: any instant write (a correction for a measured row) cancels it, and the browser does not
 * honor `prefers-reduced-motion` for it — here `smooth` turns `instant` then.
 *
 * `getTarget` returns the offset to scroll to, `undefined` once the container is there, `null` when
 * the target is gone (the watch ends). The watch ends once the target has stayed put for a few frames,
 * by a deadline, when the reader scrolls (wheel, touch, a press, a navigation key), when the container
 * is detached or when the returned function is called. `isSettled` keeps a frame in place from
 * counting as quiet — content that is yet to be measured may move the target. The first frame runs
 * synchronously
 */
export function watchScroll(
    container: HTMLElement,
    getTarget: () => number | undefined | null,
    {
        behavior = 'instant',
        isSettled,
    }: {behavior?: WatchScrollBehavior; isSettled?: () => boolean} = {},
): () => void {
    const smooth = behavior === 'smooth' && !prefersReducedMotion();
    const from = container.scrollTop;
    // Taken by the first frame: the frame of the call writes where the scroll starts
    let startTime: number | undefined;
    let frame = 0;
    let frames = 0;
    let settledFrames = 0;
    let stopped = false;
    // The target of an eased write: reaching its slack, the animation still lands on it exactly
    let easedTarget: number | undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
        if (NAVIGATION_KEYS.has(event.key)) {
            stop();
        }
    };

    function stop() {
        if (stopped) {
            return;
        }
        stopped = true;
        cancelAnimationFrame(frame);
        USER_SCROLL_EVENTS.forEach((type) => container.removeEventListener(type, stop));
        container.removeEventListener('keydown', handleKeyDown);
    }

    const tick = () => {
        // The container has been unmounted: nothing to scroll any more
        const target = container.isConnected ? getTarget() : null;
        if (target === null) {
            stop();
            return;
        }
        frames += 1;
        let elapsed = 0;
        if (smooth) {
            const now = performance.now();
            startTime ??= now;
            elapsed = now - startTime;
        }
        if (target === undefined) {
            settledFrames = !isSettled || isSettled() ? settledFrames + 1 : 0;
            if (easedTarget !== undefined) {
                setScrollTop(container, easedTarget);
                easedTarget = undefined;
            }
        } else {
            settledFrames = 0;
            const progress = smooth ? Math.min(elapsed / SMOOTH_SCROLL_DURATION, 1) : 1;
            easedTarget = progress < 1 ? target : undefined;
            setScrollTop(
                container,
                progress < 1 ? from + (target - from) * easeOutCubic(progress) : target,
            );
        }
        const done =
            settledFrames >= SETTLED_FRAMES ||
            (smooth
                ? elapsed > SMOOTH_SCROLL_DURATION + SMOOTH_SCROLL_CORRECTION
                : frames > INSTANT_MAX_FRAMES);
        if (done) {
            stop();
        } else {
            frame = requestAnimationFrame(tick);
        }
    };

    USER_SCROLL_EVENTS.forEach((type) => container.addEventListener(type, stop, {passive: true}));
    container.addEventListener('keydown', handleKeyDown);
    tick();
    return stop;
}
