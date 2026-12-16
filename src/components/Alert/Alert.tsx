import * as React from 'react';

import {Xmark} from '@gravity-ui/icons';

import {Button} from '../Button';
import {Card} from '../Card';
import {Icon} from '../Icon';
import {colorText} from '../Text';
import {useDefaultProps} from '../theme/useDefaultProps';

import {AlertAction} from './AlertAction';
import {AlertActions} from './AlertActions';
import {AlertContextProvider} from './AlertContextProvider';
import {AlertIcon} from './AlertIcon';
import {AlertTitle} from './AlertTitle';
import {DEFAULT_ICON_SIZE, bAlert} from './constants';
import i18n from './i18n';
import type {AlertProps, AlertSize} from './types';

export const Alert = Object.assign(React.forwardRef(AlertComponent), {
    Icon: AlertIcon,
    Title: AlertTitle,
    Actions: AlertActions,
    Action: AlertAction,
});

Alert.displayName = 'Alert';

function AlertComponent(rawProps: AlertProps, ref: React.ForwardedRef<HTMLDivElement>) {
    const props = useDefaultProps('Alert', rawProps);
    const {
        theme = 'normal',
        view = 'filled',
        size = 'm',
        layout = 'vertical',
        actionsLayout = layout === 'vertical' ? 'horizontal' : 'vertical',
        message,
        className,
        corners,
        style,
        onClose,
        align = 'baseline',
        qa,
    } = props;
    const hasTitleLine = typeof props.title === 'string' && props.title.length > 0;
    const builtInIconSize = alertSizeToIconSize(size);

    const commonProps = {
        style,
        className: bAlert({corners, size, align: align}, className),
    };

    const {t} = i18n.useTranslation();
    const alignBuiltInIconWithText =
        align === 'baseline' &&
        typeof props.icon === 'undefined' &&
        theme !== 'normal' &&
        theme !== 'clear' &&
        (hasTitleLine ||
            ((props.title === undefined || props.title === null || props.title === '') &&
                Boolean(message)));

    const icon =
        typeof props.icon === 'undefined' ? (
            <Alert.Icon theme={theme} view={view} align={align} size={builtInIconSize} />
        ) : (
            props.icon && ( // ability to pass `null` as `icon` prop value
                <div className={bAlert('icon-wrapper', {align})}>{props.icon}</div>
            )
        );

    const textContent = (
        <div className={bAlert('content')}>
            {typeof props.title === 'string' ? <Alert.Title text={props.title} /> : props.title}
            {message ? (
                <div className={bAlert('message', {'with-top-margin': Boolean(props.title)})}>
                    {message}
                </div>
            ) : null}
        </div>
    );

    const main = (
        <div
            className={bAlert('main', {layout})}
            style={
                alignBuiltInIconWithText
                    ? ({'--_--icon-size': `${builtInIconSize}px`} as React.CSSProperties)
                    : undefined
            }
        >
            {alignBuiltInIconWithText ? (
                <div className={bAlert('text', {'with-title': hasTitleLine})}>
                    {icon}
                    {textContent}
                </div>
            ) : (
                textContent
            )}
            {Array.isArray(props.actions) ? <Alert.Actions items={props.actions} /> : props.actions}
        </div>
    );

    const content = (
        <React.Fragment>
            {!alignBuiltInIconWithText && icon}
            {main}
            {onClose && (
                <Button
                    view="flat"
                    className={bAlert('close-btn')}
                    onClick={onClose}
                    aria-label={t('label_close')}
                    size={size}
                >
                    <Icon
                        data={Xmark}
                        size={DEFAULT_ICON_SIZE}
                        className={colorText({color: 'secondary'})}
                    />
                </Button>
            )}
        </React.Fragment>
    );

    return (
        <AlertContextProvider layout={layout} view={view} size={size} actionsLayout={actionsLayout}>
            {theme === 'clear' ? (
                <div {...commonProps} data-qa={qa} ref={ref}>
                    {content}
                </div>
            ) : (
                <Card {...commonProps} qa={qa} theme={theme} view={view} ref={ref}>
                    {content}
                </Card>
            )}
        </AlertContextProvider>
    );
}

function alertSizeToIconSize(alertSize: AlertSize): number {
    switch (alertSize) {
        case 's':
            return 16;
        case 'm':
            return 18;
        case 'l':
        default:
            return 22;
    }
}
