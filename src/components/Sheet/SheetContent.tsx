'use client';

import * as React from 'react';

import type {UseInteractionsReturn} from '@floating-ui/react';
import {useMergeRefs} from '@floating-ui/react';

import type {UseFloatingTransitionResult} from '../../hooks/private/useFloatingTransition';
import {MobileContext} from '../mobile';
import type {AriaLabelingProps} from '../types';
import {warnOnce} from '../utils/warn';

import {SheetContentArea, SheetSwipeArea, SheetVeil} from './components';
import {SheetQa, sheetBlock} from './constants';
import {useContentScroll} from './hooks/useContentScroll';
import type {UseSheetDismissResult} from './hooks/useSheetDismiss';
import {useSheetHash} from './hooks/useSheetHash';
import {useSwipe} from './hooks/useSwipe';
import type {CancelSwipeOptions} from './hooks/useSwipe';
import {useVeil} from './hooks/useVeil';
import type {Status} from './types';

import './Sheet.scss';

const DEFAULT_MAX_CONTENT_HEIGHT_FROM_VIEWPORT_COEFFICIENT = 0.9;

export type SheetPresenceStatus = UseFloatingTransitionResult['status'];

let fullViewportSize = {width: 0, height: 0};

function getFullViewportHeight(width: number, height: number) {
    if (width !== fullViewportSize.width || height > fullViewportSize.height) {
        fullViewportSize = {width, height};
    }

    return fullViewportSize.height;
}

function warnAboutOutOfRange() {
    warnOnce(
        '[Sheet] The value of the "maxContentHeightCoefficient" property must be between 0 and 1',
    );
}

interface SheetContentBaseProps {
    requestDismiss: UseSheetDismissResult['requestDismiss'];
    floatingRef: React.Ref<HTMLDivElement>;
    getFloatingProps: UseInteractionsReturn['getFloatingProps'];
    content: React.ReactNode;
    presenceStatus: SheetPresenceStatus;
    id?: string;
    title?: string;
    /** The name and the description of the dialog */
    labelingProps?: AriaLabelingProps;
    contentClassName?: string;
    swipeAreaClassName?: string;
    hideTopBar?: boolean;
    maxContentHeightCoefficient?: number;
    alwaysFullHeight?: boolean;
}

interface SheetContentDefaultProps {
    id: string;
    allowHideOnContentScroll: boolean;
}

type SheetContentProps = SheetContentBaseProps & Partial<SheetContentDefaultProps>;

export function SheetContent(props: SheetContentProps) {
    const {
        content,
        contentClassName,
        swipeAreaClassName,
        hideTopBar,
        title,
        labelingProps,
        presenceStatus,
        requestDismiss,
        floatingRef,
        getFloatingProps,
        maxContentHeightCoefficient,
        alwaysFullHeight,
        id = 'sheet',
        allowHideOnContentScroll = true,
    } = props;

    const {platform, useHistory, useLocation} = React.useContext(MobileContext);
    const history = useHistory();
    const location = useLocation();

    const sheetRef = React.useRef<HTMLDivElement>(null);
    const veilRef = React.useRef<HTMLDivElement>(null);
    const isAnimatingRef = React.useRef(false);
    const presenceStatusRef = React.useRef(presenceStatus);
    presenceStatusRef.current = presenceStatus;
    const sheetTopRef = React.useRef<HTMLDivElement>(null);
    const sheetMarginBoxRef = React.useRef<HTMLDivElement>(null);
    const sheetScrollContainerRef = React.useRef<HTMLDivElement>(null);
    const handleSheetRef = useMergeRefs([sheetRef, floatingRef]);

    const observerRef = React.useRef<ResizeObserver | null>(null);

    const prevSheetHeightRef = React.useRef(0);
    const inWindowResizeScopeRef = React.useRef(false);
    const hashSetRef = React.useRef(false);

    const prevLocationRef = React.useRef(location);

    const {setHash, removeHash, shouldClose, resetHashHistory} = useSheetHash({
        id,
        platform,
        history,
        location,
    });

    // --- Getters ---
    const getSheetTopHeight = React.useCallback(
        () => sheetTopRef.current?.getBoundingClientRect().height || 0,
        [],
    );

    const getSheetHeight = React.useCallback(
        () => sheetRef.current?.getBoundingClientRect().height || 0,
        [],
    );

    /**
     * How far the content under the finger is scrolled from its top: the sheet and every container
     * between it and the touched element. A nested list scrolled down scrolls back before the sheet
     * moves, as the sheet itself does
     */
    const getSheetScrollTop = React.useCallback((target: EventTarget | null) => {
        const scrollContainer = sheetScrollContainerRef.current;

        if (!scrollContainer) {
            return 0;
        }

        let scrollTop = 0;
        let element: Element | null =
            target instanceof Element && scrollContainer.contains(target)
                ? target
                : scrollContainer;

        while (element) {
            // iOS reports a negative offset while the content bounces at its top
            scrollTop += Math.max(0, element.scrollTop);

            if (element === scrollContainer) {
                break;
            }

            element = element.parentElement;
        }

        return scrollTop;
    }, []);

    const getSheetContentHeight = React.useCallback(
        () => sheetMarginBoxRef.current?.getBoundingClientRect().height || 0,
        [],
    );

    const getIsPrefersReducedMotion = React.useCallback(
        () => Boolean(window?.matchMedia('(prefers-reduced-motion: reduce)').matches),
        [],
    );

    const setStyles = React.useCallback(
        ({status, deltaHeight = 0}: {status: Status; deltaHeight?: number}) => {
            if (!sheetRef.current || !veilRef.current) {
                return;
            }

            const sheetHeight = getSheetHeight();
            const visibleHeight = sheetHeight - deltaHeight;
            const translate =
                status === 'showing'
                    ? `translate3d(0, -${visibleHeight}px, 0)`
                    : 'translate3d(0, 0, 0)';
            let opacity = 0;

            if (status === 'showing') {
                opacity = deltaHeight === 0 ? 1 : visibleHeight / sheetHeight;
            }

            veilRef.current.style.opacity = String(opacity);

            sheetRef.current.style.transform = translate;

            if (getIsPrefersReducedMotion()) {
                sheetRef.current.style.opacity = String(opacity);
                sheetRef.current.style.transform = `translate3d(0, -${visibleHeight}px, 0)`;
            }
        },
        [getSheetHeight, getIsPrefersReducedMotion],
    );

    const getAvailableContentHeight = React.useCallback(
        (sheetHeight: number) => {
            let heightCoefficient = DEFAULT_MAX_CONTENT_HEIGHT_FROM_VIEWPORT_COEFFICIENT;

            if (
                typeof maxContentHeightCoefficient === 'number' &&
                maxContentHeightCoefficient >= 0 &&
                maxContentHeightCoefficient <= 1
            ) {
                heightCoefficient = maxContentHeightCoefficient;
            } else if (typeof maxContentHeightCoefficient === 'number') {
                warnAboutOutOfRange();
            }

            // iOS WebViews update innerHeight a few frames before the overlay the sheet hangs from.
            const overlay = sheetRef.current?.parentElement;
            const viewportHeight = overlay?.clientHeight || window.innerHeight;
            const fullViewportHeight = getFullViewportHeight(
                overlay?.clientWidth || window.innerWidth,
                viewportHeight,
            );
            // Without the keyboard this is `viewportHeight * heightCoefficient`. The keyboard keeps the
            // top edge, but never leaves a top gap wider than the default one.
            const topGap =
                fullViewportHeight *
                Math.min(
                    1 - heightCoefficient,
                    1 - DEFAULT_MAX_CONTENT_HEIGHT_FROM_VIEWPORT_COEFFICIENT,
                );
            const availableViewportHeight = Math.max(
                0,
                Math.min(fullViewportHeight * heightCoefficient, viewportHeight - topGap) -
                    getSheetTopHeight(),
            );

            if (alwaysFullHeight) {
                return availableViewportHeight;
            }

            const availableContentHeight =
                sheetHeight >= availableViewportHeight ? availableViewportHeight : sheetHeight;

            return availableContentHeight;
        },
        [alwaysFullHeight, getSheetTopHeight, maxContentHeightCoefficient],
    );

    /**
     * Bounds the content by the most the sheet can give it, so that a part of the content can scroll
     * on its own. The bound is the maximum, not the current height: the content still grows the sheet
     */
    const setMaxContentHeight = React.useCallback(() => {
        sheetScrollContainerRef.current?.style.setProperty(
            '--_--max-content-height',
            `${getAvailableContentHeight(Infinity)}px`,
        );
    }, [getAvailableContentHeight]);

    const show = React.useCallback(() => {
        isAnimatingRef.current = true;
        setStyles({status: 'showing'});

        if (!hashSetRef.current) {
            hashSetRef.current = true;
            setHash();
        }
    }, [setStyles, setHash]);

    const hide = React.useCallback(() => {
        isAnimatingRef.current = true;
        setStyles({status: 'hiding'});

        if (hashSetRef.current) {
            hashSetRef.current = false;
            removeHash();
        }
    }, [setStyles, removeHash]);

    // Read through a ref so the resize handlers and observers survive presence status changes.
    const getIsExitAnimating = React.useCallback(() => presenceStatusRef.current === 'close', []);

    const {
        deltaY,
        swipeAreaTouched,
        velocityTrackerRef,
        startYRef,
        deltaYRef,
        swipeAreaTouchedRef,
        setDeltaY,
        onTouchEndAction,
        cancelSwipe,
        swipeAreaHandlers,
    } = useSwipe({
        setStyles,
        getSheetHeight,
        show,
        getIsExitAnimating,
        requestDismiss,
    });

    const resetScrollTransition = React.useCallback(() => {
        if (sheetScrollContainerRef.current) {
            sheetScrollContainerRef.current.style.transition = 'none';
        }
    }, []);

    const {contentTouched, resetContentTouch, contentAreaHandlers} = useContentScroll({
        velocityTrackerRef,
        startYRef,
        deltaYRef,
        swipeAreaTouchedRef,
        setDeltaY,
        onTouchEndAction,
        allowHideOnContentScroll,
        getSheetScrollTop,
        setStyles,
        getIsExitAnimating,
        resetScrollTransition,
    });

    const cancelDrag = React.useCallback(
        (options: CancelSwipeOptions) => {
            resetContentTouch();
            cancelSwipe(options);
        },
        [cancelSwipe, resetContentTouch],
    );

    const onTouchCancel = React.useCallback(() => {
        cancelDrag({restoreOpenPosition: veilRef.current?.style.opacity !== '1'});
    }, [cancelDrag]);

    const dragging = deltaY !== 0;
    const activeGesture = dragging || swipeAreaTouched || contentTouched;

    const onResize = React.useCallback(() => {
        // A resize during the exit transition (e.g. content that changes its height while
        // closing) must not restore the open position.
        if (!sheetRef.current || !sheetScrollContainerRef.current || getIsExitAnimating()) {
            return;
        }

        // The viewport may have changed: the content is measured within the new bound
        setMaxContentHeight();

        const sheetContentHeight = getSheetContentHeight();

        if (sheetContentHeight === prevSheetHeightRef.current && !inWindowResizeScopeRef.current) {
            return;
        }

        const availableContentHeight = getAvailableContentHeight(sheetContentHeight);
        // A viewport resize during the opening transition (e.g. an autofocused input showing
        // the keyboard) is applied immediately; otherwise the sheet finishes opening at the old
        // height and jumps again.
        const withTransition = isAnimatingRef.current && !inWindowResizeScopeRef.current;

        sheetScrollContainerRef.current.style.transition =
            withTransition && prevSheetHeightRef.current > sheetContentHeight
                ? 'height 0s ease var(--_--transition-duration)'
                : 'none';

        if (!withTransition) {
            sheetRef.current.style.transition = 'none';
        }

        sheetScrollContainerRef.current.style.height = `${availableContentHeight}px`;
        sheetRef.current.style.transform = `translate3d(0, -${availableContentHeight + getSheetTopHeight()}px, 0)`;

        if (!withTransition) {
            // Commit the position before restoring the transition.
            sheetRef.current.getBoundingClientRect();
            sheetRef.current.style.transition = '';
        }

        prevSheetHeightRef.current = sheetContentHeight;
        inWindowResizeScopeRef.current = false;
    }, [
        getSheetContentHeight,
        getAvailableContentHeight,
        getSheetTopHeight,
        getIsExitAnimating,
        setMaxContentHeight,
    ]);

    const onResizeWindow = React.useCallback(() => {
        if (getIsExitAnimating()) {
            return;
        }

        inWindowResizeScopeRef.current = true;
        onResize();
    }, [getIsExitAnimating, onResize]);

    const {veilHandlers} = useVeil({
        isAnimatingRef,
        requestDismiss,
    });

    const isVisible = presenceStatus !== 'unmounted';

    React.useEffect(() => {
        // A hidden overlay measures zero. Showing it would look like a viewport resize.
        if (!isVisible) {
            return undefined;
        }

        const overlay = sheetRef.current?.parentElement;
        let overlayWidth = overlay?.clientWidth;
        let overlayHeight = overlay?.clientHeight;
        const overlayObserver = overlay
            ? new ResizeObserver(() => {
                  // The initial notification is not a viewport change and must not cancel
                  // the opening transition.
                  if (
                      overlay.clientWidth === overlayWidth &&
                      overlay.clientHeight === overlayHeight
                  ) {
                      return;
                  }

                  overlayWidth = overlay.clientWidth;
                  overlayHeight = overlay.clientHeight;
                  onResizeWindow();
              })
            : null;

        if (overlay && overlayObserver) {
            overlayObserver.observe(overlay);
        }

        if (sheetMarginBoxRef.current) {
            observerRef.current = new ResizeObserver(() => {
                if (!inWindowResizeScopeRef.current) {
                    onResize();
                }
            });
            observerRef.current.observe(sheetMarginBoxRef.current);
        }

        // Reapply changed height constraints to an already open sheet.
        if (presenceStatusRef.current === 'open') {
            onResizeWindow();
        }

        return () => {
            overlayObserver?.disconnect();

            if (observerRef.current) {
                observerRef.current.disconnect();
            }
        };
    }, [isVisible, onResize, onResizeWindow]);

    React.useEffect(() => {
        if (presenceStatus === 'initial' && sheetScrollContainerRef.current) {
            // An interrupted exit keeps the observers mounted and may have skipped resizes.
            setMaxContentHeight();
            const contentHeight = getSheetContentHeight();
            resetScrollTransition();
            sheetScrollContainerRef.current.style.height = `${getAvailableContentHeight(contentHeight)}px`;
            prevSheetHeightRef.current = contentHeight;
            show();
        }
    }, [
        presenceStatus,
        setMaxContentHeight,
        getSheetContentHeight,
        resetScrollTransition,
        getAvailableContentHeight,
        show,
    ]);

    React.useEffect(() => {
        if (presenceStatus === 'close') {
            cancelDrag({restoreOpenPosition: false});
        }
    }, [cancelDrag, presenceStatus]);

    React.useEffect(() => {
        if (presenceStatus === 'close' && !activeGesture) {
            hide();
        }
    }, [activeGesture, hide, presenceStatus]);

    // --- componentDidUpdate ---
    React.useEffect(() => {
        const prevLocation = prevLocationRef.current;

        const shouldCloseOnNavigation = hashSetRef.current && shouldClose(prevLocation);

        if (shouldCloseOnNavigation) {
            requestDismiss({reason: 'navigation'});
        }

        if (prevLocation.pathname !== location.pathname) {
            resetHashHistory();
        }

        prevLocationRef.current = location;
    });

    const withTransition = presenceStatus === 'close' || !dragging;

    const contentWithoutScroll = (deltaY > 0 && contentTouched) || swipeAreaTouched;

    return (
        <React.Fragment>
            <SheetVeil veilRef={veilRef} withTransition={withTransition} {...veilHandlers} />
            <div
                ref={handleSheetRef}
                className={sheetBlock('sheet', {'with-transition': withTransition})}
                {...getFloatingProps(labelingProps)}
            >
                {!hideTopBar && (
                    <div
                        ref={sheetTopRef}
                        className={sheetBlock('sheet-top')}
                        data-qa={SheetQa.TOP}
                    >
                        <div className={sheetBlock('sheet-top-resizer')} />
                    </div>
                )}
                <SheetSwipeArea
                    className={swipeAreaClassName}
                    {...swipeAreaHandlers}
                    onTouchCancel={onTouchCancel}
                />
                <SheetContentArea
                    scrollContainerRef={sheetScrollContainerRef}
                    marginBoxRef={sheetMarginBoxRef}
                    contentClassName={contentClassName}
                    title={title}
                    withoutScroll={contentWithoutScroll}
                    alwaysFullHeight={alwaysFullHeight}
                    {...contentAreaHandlers}
                    onTouchCancel={onTouchCancel}
                >
                    {content}
                </SheetContentArea>
            </div>
        </React.Fragment>
    );
}

export const SheetContentContainer = SheetContent;
