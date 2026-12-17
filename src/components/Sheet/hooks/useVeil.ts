'use client';

import * as React from 'react';

import type {UseSheetDismissResult} from './useSheetDismiss';

export interface UseVeilProps {
    /** Guards interactions while an open/close animation is running. */
    isAnimatingRef: React.MutableRefObject<boolean>;
    /** Sends a request to dismiss the sheet. */
    requestDismiss: UseSheetDismissResult['requestDismiss'];
}

export interface VeilHandlers {
    onClick: React.MouseEventHandler<HTMLDivElement>;
    onTransitionEnd: () => void;
}

export interface UseVeilResult {
    /** Click/transition handlers to be spread onto the veil element. */
    veilHandlers: VeilHandlers;
}

export function useVeil(props: UseVeilProps): UseVeilResult {
    const {isAnimatingRef, requestDismiss} = props;

    const onClick = React.useCallback(
        (event: React.MouseEvent<HTMLDivElement>) => {
            if (isAnimatingRef.current) {
                return;
            }

            requestDismiss({
                reason: 'outside-press',
                event: event.nativeEvent,
            });
        },
        [isAnimatingRef, requestDismiss],
    );

    const onTransitionEnd = React.useCallback(() => {
        isAnimatingRef.current = false;
    }, [isAnimatingRef]);

    return {
        veilHandlers: {
            onClick,
            onTransitionEnd,
        },
    };
}
