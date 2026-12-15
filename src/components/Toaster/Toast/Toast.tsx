'use client';

import * as React from 'react';

import {
    CircleCheckFill,
    CircleInfoFill,
    ThunderboltFill,
    TriangleExclamationFill,
    Xmark,
} from '@gravity-ui/icons';

import {useCloseOnTimeout} from '../../../hooks/private';
import {Button} from '../../Button';
import {Icon} from '../../Icon';
import type {IconProps} from '../../Icon';
import {block} from '../../utils/cn';
import i18n from '../i18n';
import type {InternalToastProps, ToastAction, ToastProps, ToastTheme} from '../types';

import './Toast.scss';

const b = block('toast');
const DEFAULT_TIMEOUT = 5000;
const TITLE_ICONS: Record<ToastTheme, IconProps['data'] | null> = {
    normal: null,
    info: CircleInfoFill,
    success: CircleCheckFill,
    warning: TriangleExclamationFill,
    danger: TriangleExclamationFill,
    utility: ThunderboltFill,
};

interface ToastInnerProps {
    removeCallback: (name: string) => void;
    mobile?: boolean;
}

type ToastUnitedProps = InternalToastProps & ToastInnerProps;

function renderToastFooter({actions, renderFooter}: ToastProps, onClose: VoidFunction) {
    function renderActions(items: ToastAction[]) {
        if (!items.length) {
            return null;
        }

        const buttons = items.map(
            ({label, onClick, view = 'outlined', removeAfterClick = true}, index) => {
                const onActionClick = () => {
                    onClick();
                    if (removeAfterClick) {
                        onClose();
                    }
                };

                return (
                    <Button
                        key={`${label}__${index}`}
                        onClick={onActionClick}
                        type="button"
                        size="l"
                        view={view}
                        width="auto"
                    >
                        {label}
                    </Button>
                );
            },
        );

        return <div className={b('actions')}>{buttons}</div>;
    }

    const footer = renderFooter ?? actions;
    if (Array.isArray(footer)) {
        return renderActions(footer);
    }

    let calledRenderActions = false;
    const content = footer?.({
        renderActions: (items) => {
            calledRenderActions = true;
            return renderActions(items);
        },
    });

    if (renderFooter || calledRenderActions) {
        return content;
    }

    return content ? <div className={b('actions')}>{content}</div> : null;
}

interface RenderIconProps {
    theme?: ToastTheme;
}

function renderIconByType({theme}: RenderIconProps) {
    if (!theme || !TITLE_ICONS[theme]) {
        return null;
    }

    return <Icon data={TITLE_ICONS[theme]!} size={20} className={b('icon', {[theme]: true})} />;
}

export const Toast = React.forwardRef<HTMLDivElement, ToastUnitedProps>(function Toast(props, ref) {
    const {
        name,
        content,
        title,
        className,
        theme = 'normal',
        renderIcon,
        autoHiding: timeoutProp = DEFAULT_TIMEOUT,
        isClosable = true,
        mobile = false,
        onClose,
        removeCallback,
    } = props;

    const handleClose = React.useCallback(() => {
        removeCallback(name);

        if (onClose) {
            onClose();
        }
    }, [removeCallback, onClose, name]);
    const timeout = typeof timeoutProp === 'number' ? timeoutProp : undefined;
    const closeOnTimeoutProps = useCloseOnTimeout<HTMLDivElement>({onClose: handleClose, timeout});

    const mods = {
        mobile,
        theme,
    };

    const hasTitle = Boolean(title);
    const hasContent = Boolean(content);

    const {t} = i18n.useTranslation();

    const icon = renderIcon ? renderIcon(props) : renderIconByType({theme});

    return (
        <div ref={ref} className={b(mods, className)} {...closeOnTimeoutProps} data-toast>
            {icon && <div className={b('icon-container')}>{icon}</div>}
            <div className={b('container')}>
                {hasTitle && <h3 className={b('title')}>{title}</h3>}
                {isClosable && (
                    <Button
                        size="s"
                        view="flat"
                        className={b('btn-close')}
                        onClick={handleClose}
                        aria-label={t('label_close-button')}
                    >
                        <Icon data={Xmark} />
                    </Button>
                )}
                {hasContent && (
                    <div className={b('content', {'without-title': !hasTitle})}>{content}</div>
                )}
                {renderToastFooter(props, handleClose)}
            </div>
        </div>
    );
});
