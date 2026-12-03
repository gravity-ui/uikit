import {SMOOTH_SCROLL_DURATION, watchScroll} from '../watchScroll';

// The fake timers run the animation frames too: a frame is 16ms of the fake clock
const FRAME = 16;

function createContainer() {
    const container = document.createElement('div');
    document.body.appendChild(container);
    return container;
}

function mockReducedMotion(matches: boolean) {
    return jest.spyOn(window, 'matchMedia').mockImplementation(
        (media) =>
            ({
                matches: matches && media === '(prefers-reduced-motion: reduce)',
                media,
                addEventListener() {},
                removeEventListener() {},
            }) as unknown as MediaQueryList,
    );
}

/** A target of the alignment helpers: the offset to go to, `undefined` once it is reached */
const towards = (container: HTMLElement, getOffset: () => number) => () =>
    Math.abs(getOffset() - container.scrollTop) <= 1 ? undefined : getOffset();

beforeEach(() => {
    jest.useFakeTimers();
});

afterEach(() => {
    jest.useRealTimers();
    document.body.innerHTML = '';
});

describe('watchScroll', () => {
    test('an instant watch lands on the target in the first frame, synchronously', () => {
        const container = createContainer();

        watchScroll(
            container,
            towards(container, () => 500),
        );

        expect(container.scrollTop).toBe(500);
    });

    test('the watch follows a target that moves, and ends once it stays put', () => {
        const container = createContainer();
        let offset = 500;

        watchScroll(
            container,
            towards(container, () => offset),
        );
        offset = 540;
        jest.advanceTimersByTime(FRAME);

        expect(container.scrollTop).toBe(540);
        expect(jest.getTimerCount()).toBe(1);
        jest.advanceTimersByTime(FRAME * 3);
        expect(jest.getTimerCount()).toBe(0);
    });

    test('a smooth watch eases toward the target instead of jumping', () => {
        const container = createContainer();

        watchScroll(
            container,
            towards(container, () => 1000),
            {behavior: 'smooth'},
        );
        expect(container.scrollTop).toBe(0);

        jest.advanceTimersByTime(SMOOTH_SCROLL_DURATION / 2);
        // Ease-out: past the linear middle, short of the target
        expect(container.scrollTop).toBeGreaterThan(500);
        expect(container.scrollTop).toBeLessThan(1000);

        jest.advanceTimersByTime(SMOOTH_SCROLL_DURATION);
        expect(container.scrollTop).toBe(1000);
        jest.advanceTimersByTime(FRAME * 4);
        expect(jest.getTimerCount()).toBe(0);
    });

    test('a smooth watch lands on a target that has moved on the way', () => {
        const container = createContainer();
        let offset = 1000;

        watchScroll(
            container,
            towards(container, () => offset),
            {behavior: 'smooth'},
        );
        jest.advanceTimersByTime(SMOOTH_SCROLL_DURATION / 2);
        // The rows on the way were measured taller than estimated
        offset = 1200;
        jest.advanceTimersByTime(SMOOTH_SCROLL_DURATION);

        expect(container.scrollTop).toBe(1200);
    });

    test('a frame in place does not count as quiet while the content is not settled', () => {
        const container = createContainer();
        let settled = false;

        watchScroll(
            container,
            towards(container, () => 500),
            {isSettled: () => settled},
        );
        jest.advanceTimersByTime(FRAME * 5);
        expect(jest.getTimerCount()).toBe(1);

        settled = true;
        jest.advanceTimersByTime(FRAME * 4);
        expect(jest.getTimerCount()).toBe(0);
    });

    test('a smooth watch is instant with prefers-reduced-motion', () => {
        const matchMediaSpy = mockReducedMotion(true);
        try {
            const container = createContainer();

            watchScroll(
                container,
                towards(container, () => 1000),
                {behavior: 'smooth'},
            );

            expect(container.scrollTop).toBe(1000);
        } finally {
            matchMediaSpy.mockRestore();
        }
    });

    test('a watch that never settles ends by a deadline', () => {
        const container = createContainer();
        let offset = 1000;

        watchScroll(
            container,
            () => {
                offset += 10;
                return offset;
            },
            {behavior: 'smooth'},
        );
        jest.advanceTimersByTime(5000);

        expect(jest.getTimerCount()).toBe(0);
    });

    test('a target that is gone ends the watch', () => {
        const container = createContainer();
        let target: number | null = 1000;

        watchScroll(container, () => target, {behavior: 'smooth'});
        target = null;
        jest.advanceTimersByTime(FRAME);
        const scrollTop = container.scrollTop;
        jest.advanceTimersByTime(SMOOTH_SCROLL_DURATION);

        expect(container.scrollTop).toBe(scrollTop);
        expect(jest.getTimerCount()).toBe(0);
    });

    test.each(['wheel', 'touchstart', 'touchmove', 'pointerdown'])(
        'the reader takes the scroll over: %s ends the watch',
        (type) => {
            const container = createContainer();

            watchScroll(
                container,
                towards(container, () => 1000),
                {behavior: 'smooth'},
            );
            jest.advanceTimersByTime(FRAME * 2);
            container.dispatchEvent(new Event(type));
            const scrollTop = container.scrollTop;
            jest.advanceTimersByTime(SMOOTH_SCROLL_DURATION);

            expect(container.scrollTop).toBe(scrollTop);
            expect(jest.getTimerCount()).toBe(0);
        },
    );

    test('a navigation key ends the watch, a character does not', () => {
        const container = createContainer();

        watchScroll(
            container,
            towards(container, () => 1000),
            {behavior: 'smooth'},
        );
        container.dispatchEvent(new KeyboardEvent('keydown', {key: 'a', bubbles: true}));
        expect(jest.getTimerCount()).toBe(1);

        container.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowDown', bubbles: true}));
        expect(jest.getTimerCount()).toBe(0);
    });

    test('a detached container ends the watch', () => {
        const container = createContainer();
        const getTarget = jest.fn(towards(container, () => 1000));

        watchScroll(container, getTarget, {behavior: 'smooth'});
        container.remove();
        getTarget.mockClear();
        jest.advanceTimersByTime(SMOOTH_SCROLL_DURATION);

        expect(getTarget).not.toHaveBeenCalled();
        expect(jest.getTimerCount()).toBe(0);
    });

    test('the returned function ends the watch', () => {
        const container = createContainer();

        const stop = watchScroll(
            container,
            towards(container, () => 1000),
            {
                behavior: 'smooth',
            },
        );
        stop();
        jest.advanceTimersByTime(SMOOTH_SCROLL_DURATION);

        expect(container.scrollTop).toBe(0);
    });

    test('writes are instant whatever the CSS scroll-behavior of the container is', () => {
        const container = createContainer();
        const scrollToSpy = jest.fn(({top}: ScrollToOptions) => {
            container.scrollTop = top ?? 0;
        });
        container.scrollTo = scrollToSpy as unknown as HTMLElement['scrollTo'];

        watchScroll(
            container,
            towards(container, () => 500),
        );

        expect(scrollToSpy).toHaveBeenCalledWith({top: 500, behavior: 'instant'});
    });
});
