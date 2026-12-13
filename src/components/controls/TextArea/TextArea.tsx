'use client';

import * as React from 'react';

import {
    useControlledState,
    useForkRef,
    useLayoutEffect,
    useResizeObserver,
    useUniqId,
} from '../../../hooks';
import {useFormResetHandler} from '../../../hooks/private';
import {useDefaultProps} from '../../theme/useDefaultProps';
import type {CSSProperties} from '../../types';
import {block} from '../../utils/cn';
import {ClearButton, ErrorIcon, getErrorIconSize, mapTextInputSizeToButtonSize} from '../common';
import {OuterAdditionalContent} from '../common/OuterAdditionalContent/OuterAdditionalContent';
import type {
    BaseInputControlProps,
    InputControlPin,
    InputControlSize,
    InputControlView,
} from '../types';
import {getInputControlState, prepareAutoComplete} from '../utils';

import {TextAreaControl} from './TextAreaControl';

import './TextArea.scss';

const b = block('text-area');

export type TextAreaProps = BaseInputControlProps<HTMLTextAreaElement> & {
    /** The control's html attributes */
    controlProps?: React.TextareaHTMLAttributes<HTMLTextAreaElement>;
    /** The number of visible text lines for the control. If not specified, the hight will be automatically calculated based on the content */
    rows?: number;
    /** The number of minimum visible text lines for the control. Ignored if `rows` is specified */
    minRows?: number;
    /** The number of maximum visible text lines for the control. Ignored if `rows` is specified */
    maxRows?: number;
    /** An optional element displayed under the lower right corner of the control and sharing the place with the error container */
    note?: React.ReactNode;
};
export type TextAreaPin = InputControlPin;
export type TextAreaSize = InputControlSize;
export type TextAreaView = InputControlView;

export const TextArea: React.ForwardRefExoticComponent<
    React.PropsWithoutRef<TextAreaProps> & React.RefAttributes<HTMLSpanElement>
> = React.forwardRef<HTMLSpanElement, TextAreaProps>(function TextArea(rawProps, ref) {
    const props = useDefaultProps('TextArea', rawProps);
    const {
        view = 'normal',
        size = 'm',
        pin = 'round-round',
        name,
        value,
        defaultValue,
        disabled,
        readOnly,
        hasClear = false,
        errorMessage,
        errorPlacement = 'outside',
        validationState,
        autoComplete,
        id: idProp,
        tabIndex,
        style,
        className,
        qa,
        controlProps,
        note,
        onUpdate,
        onChange,
    } = props;

    const [inputValue, setInputValue] = useControlledState(value, defaultValue ?? '', onUpdate);
    const innerControlRef = React.useRef<HTMLTextAreaElement>(null);
    const fieldRef = useFormResetHandler({initialValue: inputValue, onReset: setInputValue});
    const handleRef = useForkRef(props.controlRef, innerControlRef, fieldRef);
    const [hasVerticalScrollbar, setHasVerticalScrollbar] = React.useState(false);
    const [scrollbarWidth, setScrollbarWidth] = React.useState(0);
    const state = getInputControlState(validationState);
    const innerId = useUniqId();

    const isErrorMsgVisible =
        validationState === 'invalid' && Boolean(errorMessage) && errorPlacement === 'outside';
    const isErrorIconVisible =
        validationState === 'invalid' && Boolean(errorMessage) && errorPlacement === 'inside';
    const isClearControlVisible = Boolean(hasClear && !disabled && !readOnly && inputValue);
    const id = idProp || innerId;

    const errorMessageId = useUniqId();
    const noteId = useUniqId();
    const ariaDescribedBy = [
        controlProps?.['aria-describedby'],
        note ? noteId : undefined,
        isErrorMsgVisible ? errorMessageId : undefined,
    ]
        .filter(Boolean)
        .join(' ');

    const commonProps = {
        id,
        tabIndex,
        name,
        onChange(event: React.ChangeEvent<HTMLTextAreaElement>) {
            setInputValue(event.target.value);
            if (onChange) {
                onChange(event);
            }
        },
        autoComplete: prepareAutoComplete(autoComplete),
        controlProps: {
            ...controlProps,
            'aria-describedby': ariaDescribedBy || undefined,
            'aria-invalid': validationState === 'invalid' || undefined,
        },
    };

    const handleClear = (event: React.MouseEvent<HTMLSpanElement>) => {
        const control = innerControlRef.current;

        if (control) {
            control.focus();

            const syntheticEvent = Object.create(event);
            syntheticEvent.target = control;
            syntheticEvent.currentTarget = control;

            control.value = '';

            if (onChange) {
                onChange(syntheticEvent);
            }
        }

        setInputValue('');
    };

    const updateScrollbar = React.useCallback(() => {
        if (!isClearControlVisible && !isErrorIconVisible) {
            setHasVerticalScrollbar(false);
            setScrollbarWidth(0);
            return;
        }

        const control = innerControlRef.current;

        if (control) {
            const computed = getComputedStyle(control);
            const borderWidth =
                (parseFloat(computed.borderLeftWidth) || 0) +
                (parseFloat(computed.borderRightWidth) || 0);

            setHasVerticalScrollbar(control.scrollHeight > control.clientHeight);
            setScrollbarWidth(Math.max(0, control.offsetWidth - control.clientWidth - borderWidth));
        }
    }, [isClearControlVisible, isErrorIconVisible]);

    useLayoutEffect(updateScrollbar, [
        updateScrollbar,
        inputValue,
        size,
        view,
        props.rows,
        props.minRows,
        props.maxRows,
    ]);
    useResizeObserver({
        ref: isClearControlVisible || isErrorIconVisible ? innerControlRef : undefined,
        onResize: updateScrollbar,
    });

    const rootStyle: CSSProperties = {
        ...style,
        '--_--scrollbar-width': `${scrollbarWidth}px`,
        '--_--error-icon-size': `${getErrorIconSize(size)}px`,
    };

    return (
        <span
            ref={ref}
            style={rootStyle}
            className={b(
                {
                    view,
                    size,
                    disabled,
                    state,
                    pin: view === 'clear' ? undefined : pin,
                    'has-clear': isClearControlVisible,
                    'has-error-icon': isErrorIconVisible,
                    'has-scrollbar': hasVerticalScrollbar,
                },
                className,
            )}
            data-qa={qa}
        >
            <span className={b('content')}>
                <TextAreaControl
                    {...props}
                    {...commonProps}
                    controlRef={handleRef}
                    inputValue={inputValue}
                />
                {isClearControlVisible && (
                    <ClearButton
                        className={b('clear', {size})}
                        size={mapTextInputSizeToButtonSize(size)}
                        onClick={handleClear}
                    />
                )}
                {isErrorIconVisible && (
                    <span className={b('error-icon-wrap')}>
                        <ErrorIcon size={size} message={errorMessage} className={b('error-icon')} />
                    </span>
                )}
            </span>
            <OuterAdditionalContent
                errorMessage={isErrorMsgVisible ? errorMessage : null}
                errorMessageId={errorMessageId}
                note={note}
                noteId={noteId}
            />
        </span>
    );
});
