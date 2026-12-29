'use client';

import * as React from 'react';

import {ArrowLeft, ArrowRight, ArrowUpRightFromSquare, CircleInfo, Xmark} from '@gravity-ui/icons';

import {ClipboardIcon} from '../ClipboardIcon';
import {CopyToClipboard} from '../CopyToClipboard';
import type {CopyToClipboardStatus} from '../CopyToClipboard';
import {Icon} from '../Icon';
import type {IconData} from '../Icon';
import {useDefaultProps} from '../theme/useDefaultProps';
import {useDirection} from '../theme/useDirection';
import type {QAProps} from '../types';
import {block} from '../utils/cn';
import {getLinkRelWithFallback} from '../utils/getLinkRelWithFallback';

import {LabelQa} from './constants';

import './Label.scss';

const b = block('label');

const iconSizeMap: Record<NonNullable<LabelProps['size']>, number> = {
    '2xs': 12,
    xs: 12,
    s: 14,
    m: 16,
} as const;

export interface LabelProps extends QAProps {
    /** Label icon (at start) */
    icon?: React.ReactNode;
    /** Disabled state */
    disabled?: boolean;
    /** Handler for click on close button */
    onCloseClick?(event: React.MouseEvent<HTMLButtonElement>): void;
    /** Text to copy */
    copyText?: string;
    /** `aria-label` of close button */
    closeButtonLabel?: string;
    /** `aria-label` of copy button */
    copyButtonLabel?: string;
    /** Handler for copy event */
    onCopy?(text: string, result: boolean): void;
    /** Handler for click on label itself */
    onClick?(event: React.MouseEvent<HTMLElement>): void;
    /** Class name */
    className?: string;
    /** Content */
    children?: React.ReactNode;
    /** Display hover */
    interactive?: boolean;
    /** Label value (shows as "children : value") */
    value?: React.ReactNode;
    /** Label color */
    theme?: 'normal' | 'info' | 'danger' | 'warning' | 'success' | 'utility' | 'unknown' | 'clear';
    /** Label type (plain, with copy text button, with close button, with info icon, or link) */
    type?: 'default' | 'copy' | 'close' | 'info' | 'link';
    /** Link URL (for `type="link"`) */
    href?: string;
    /** Link `target` HTML attribute (for `type="link"`) */
    target?: string;
    /** Link `rel` HTML attribute (for `type="link"`), defaults to `noopener noreferrer` for `target="_blank"` */
    rel?: string;
    /** Label size */
    size?: '2xs' | 'xs' | 's' | 'm';
    /** Container width behavior */
    width?: 'auto';
    /** Browser title for Label */
    title?: string;
    loading?: boolean;
}

export const Label = React.forwardRef(function Label(
    rawProps: LabelProps,
    ref: React.Ref<HTMLDivElement>,
) {
    const props = useDefaultProps('Label', rawProps);
    const {
        type = 'default',
        theme = 'normal',
        size = 'xs',
        width,
        title,
        icon,
        children,
        onCloseClick,
        className,
        disabled,
        copyText,
        closeButtonLabel,
        copyButtonLabel,
        interactive = false,
        value,
        onCopy,
        onClick,
        qa,
        loading = false,
        href,
        target,
        rel,
    } = props;
    const direction = useDirection();
    const hasContent = children !== '' && React.Children.count(children) > 0;
    const hasOnClick = typeof onClick === 'function';
    // `copy` and `close` addons make no sense without text
    const textToCopy = type === 'copy' && hasContent ? copyText : undefined;
    const isInteractive =
        (hasOnClick || Boolean(textToCopy) || type === 'info' || type === 'link' || interactive) &&
        !disabled;
    const iconSize = iconSizeMap[size];

    const startContent = icon && (
        <div className={b('addon', {side: hasContent ? 'start' : undefined, type: 'icon'})}>
            {icon}
        </div>
    );

    const text = hasContent && (
        <div className={b('text')}>
            <div className={b('content')}>{children}</div>
            {Boolean(value) && (
                <div className={b('value')}>
                    <div className={b('separator')}>:</div>
                    <div className={b('key')}>{value}</div>
                </div>
            )}
        </div>
    );

    let mainContent: React.ReactNode = text;
    if (type === 'link') {
        mainContent = (
            // Without `href` a disabled link is neither focusable nor activatable
            // eslint-disable-next-line jsx-a11y/anchor-is-valid
            <a
                href={disabled ? undefined : href}
                target={target}
                rel={getLinkRelWithFallback({target, rel})}
                role={disabled ? 'link' : undefined}
                aria-disabled={disabled || undefined}
                aria-label={hasContent ? undefined : title}
                onClick={disabled ? undefined : onClick}
                className={b('main-button')}
                data-qa={LabelQa.mainButton}
            >
                {text}
            </a>
        );
    } else if (hasOnClick) {
        mainContent = (
            <button
                type="button"
                disabled={disabled}
                onClick={onClick}
                className={b('main-button')}
                data-qa={LabelQa.mainButton}
            >
                {text}
            </button>
        );
    }

    const renderEndIcon = (data: IconData) => (
        <div className={b('addon', {side: 'end', type: 'icon'})}>
            <Icon size={iconSize} data={data} />
        </div>
    );

    const renderEndContent = (copyStatus?: CopyToClipboardStatus) => {
        switch (type) {
            case 'copy':
                return (
                    hasContent && (
                        <button
                            type="button"
                            aria-label={copyButtonLabel || undefined}
                            onClick={onClick}
                            disabled={disabled}
                            className={b('addon', {
                                side: 'end',
                                type: 'button',
                                action: hasOnClick ? 'click' : 'copy',
                            })}
                            data-qa={LabelQa.copyButton}
                        >
                            <ClipboardIcon status={copyStatus || 'pending'} size={iconSize} />
                        </button>
                    )
                );
            case 'close':
                return (
                    hasContent && (
                        <button
                            type="button"
                            aria-label={closeButtonLabel || undefined}
                            onClick={onCloseClick}
                            disabled={disabled}
                            className={b('addon', {side: 'end', type: 'button', action: 'close'})}
                            data-qa={LabelQa.closeButton}
                        >
                            <Icon size={iconSize} data={Xmark} />
                        </button>
                    )
                );
            case 'info':
                return renderEndIcon(CircleInfo);
            case 'link':
                if (target === '_blank') {
                    return renderEndIcon(ArrowUpRightFromSquare);
                }
                return renderEndIcon(direction === 'rtl' ? ArrowLeft : ArrowRight);
            default:
                return null;
        }
    };

    const renderLabel = (copyStatus?: CopyToClipboardStatus) => (
        <div
            ref={ref}
            className={b({theme, size, width, interactive: isInteractive, disabled}, className)}
            title={title}
            data-qa={qa}
        >
            {!disabled && loading && <div className={b('animation-container')} />}
            {startContent}
            {mainContent}
            {renderEndContent(copyStatus)}
        </div>
    );

    if (textToCopy) {
        return (
            <CopyToClipboard text={textToCopy} onCopy={onCopy} timeout={1000}>
                {renderLabel}
            </CopyToClipboard>
        );
    }

    return renderLabel();
});
