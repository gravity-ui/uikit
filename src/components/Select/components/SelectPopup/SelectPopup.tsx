'use client';

import * as React from 'react';

import {Popup} from '../../../Popup';
import type {PopupPlacement} from '../../../Popup';
import {Sheet} from '../../../Sheet';
import {block} from '../../../utils/cn';
import {getMiddlewares} from '../../../utils/popupMiddlewares';
import {SelectQa} from '../../constants';

import type {SelectPopupProps} from './types';

import './SelectPopup.scss';

const b = block('select-popup');

const DEFAULT_PLACEMENT: PopupPlacement = ['bottom-start', 'bottom-end', 'top-start', 'top-end'];

export const SelectPopup = React.forwardRef<HTMLDivElement, SelectPopupProps>(
    (
        {
            onOpenChange,
            onAfterOpen,
            onAfterClose,
            width,
            open,
            placement = DEFAULT_PLACEMENT,
            controlRef,
            children,
            customContent,
            className,
            sheetClassName,
            sheetTitle,
            disablePortal,
            virtualized,
            mobile,
            id,
            sheetInitialFocus,
            sheetLabelledBy,
        },
        ref,
    ) => {
        const [anchorElement, setAnchorElement] = React.useState<HTMLDivElement | null>(null);

        React.useEffect(() => {
            setAnchorElement(ref && typeof ref !== 'function' ? ref.current : null);
        }, [ref]);

        const handleOpenChange: SelectPopupProps['onOpenChange'] = (isOpen, event, reason) => {
            if (!isOpen) {
                onOpenChange(false, event, reason);
            }
        };

        return mobile ? (
            <Sheet
                qa={SelectQa.SHEET}
                className={sheetClassName}
                contentClassName={customContent ? undefined : b('sheet-content')}
                title={sheetTitle}
                open={Boolean(open)}
                onOpenChange={handleOpenChange}
                onTransitionOutComplete={onAfterClose}
                initialFocus={sheetInitialFocus}
                returnFocus={controlRef}
                aria-labelledby={sheetLabelledBy}
            >
                {children}
            </Sheet>
        ) : (
            <Popup
                className={b(null, className)}
                qa={SelectQa.POPUP}
                anchorElement={anchorElement}
                placement={placement}
                open={open}
                onOpenChange={handleOpenChange}
                disablePortal={disablePortal}
                returnFocus={controlRef}
                floatingMiddlewares={getMiddlewares({width, placement, disablePortal, virtualized})}
                id={id}
                onTransitionIn={onAfterOpen}
                onTransitionOutComplete={onAfterClose}
            >
                {children}
            </Popup>
        );
    },
);

SelectPopup.displayName = 'SelectPopup';
