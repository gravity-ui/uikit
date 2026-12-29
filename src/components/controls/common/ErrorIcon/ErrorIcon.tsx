'use client';

import type * as React from 'react';

import {TriangleExclamation} from '@gravity-ui/icons';

import {Alert} from '../../../Alert';
import {Icon} from '../../../Icon';
import {Popover} from '../../../Popover';
import {useDirection} from '../../../theme';
import {block} from '../../../utils/cn';
import type {InputControlSize} from '../../types';
import {CONTROL_ERROR_ICON_QA} from '../../utils';

import i18n from './i18n';

import './ErrorIcon.scss';

const b = block('control-error-icon');

export function getErrorIconSize(size: InputControlSize) {
    return size === 's' ? 12 : 16;
}

interface ErrorIconProps {
    size: InputControlSize;
    message: React.ReactNode;
    className?: string;
}

export function ErrorIcon({size, message, className}: ErrorIconProps) {
    const direction = useDirection();
    const {t} = i18n.useTranslation();

    return (
        <Popover
            placement={direction === 'rtl' ? ['left', 'bottom'] : ['right', 'bottom']}
            className={b('popover')}
            hasArrow
            content={
                <Alert
                    className={b('content')}
                    theme="clear"
                    message={<div role="presentation">{message}</div>}
                />
            }
        >
            <button
                type="button"
                className={b(null, className)}
                aria-label={t('label_show-error-info')}
                data-qa={CONTROL_ERROR_ICON_QA}
            >
                <Icon data={TriangleExclamation} size={getErrorIconSize(size)} />
            </button>
        </Popover>
    );
}
