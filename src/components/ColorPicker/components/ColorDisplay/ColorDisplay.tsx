import * as React from 'react';

import {hsvaToRgbaString} from '@uiw/react-color';
import type {HsvaColor} from '@uiw/react-color';

import {TextInput} from '../../../controls';
import type {AriaLabelingProps, DOMProps, QAProps} from '../../../types';
import {b} from '../../constants';
import i18n from '../../i18n';
import {Modes} from '../../types';
import {getTextValueByMode, normalizeInputColorForMode} from '../../utils';

type ColorDisplayProps = DOMProps &
    QAProps &
    Pick<AriaLabelingProps, 'aria-label' | 'aria-labelledby'> & {
        hsva: HsvaColor;
        withAlpha: boolean;
        size?: 's' | 'm' | 'l' | 'xl';
        compact?: boolean;
        onClick: () => void;
        onColorChange?: (color: HsvaColor) => void;
        disabled?: boolean;
    };
export const ColorDisplay = React.forwardRef<HTMLDivElement, ColorDisplayProps>(
    (
        {
            hsva,
            withAlpha,
            size = 'm',
            compact,
            disabled,
            onClick,
            onColorChange,
            className,
            style,
            qa,
            'aria-label': ariaLabel,
            'aria-labelledby': ariaLabelledBy,
        },
        ref,
    ) => {
        const {t} = i18n.useTranslation();
        const [inputValue, setInputValue] = React.useState(() =>
            getTextValueByMode(hsva, Modes.Hex, withAlpha),
        );

        React.useEffect(() => {
            setInputValue(getTextValueByMode(hsva, Modes.Hex, withAlpha));
        }, [hsva, withAlpha]);

        const handleInputBlur = React.useCallback(() => {
            try {
                const newHsva = normalizeInputColorForMode(inputValue, Modes.Hex, withAlpha).hsva;

                onColorChange?.(newHsva);
            } catch {
                setInputValue(getTextValueByMode(hsva, Modes.Hex, withAlpha));
            }
        }, [inputValue, withAlpha, onColorChange, hsva]);

        const swatch = (
            <button
                type="button"
                disabled={disabled}
                aria-label={ariaLabel ?? t('label_choose-color')}
                aria-labelledby={ariaLabelledBy}
                // Always set a tabIndex so that Safari allows focusing native buttons
                tabIndex={disabled ? undefined : 0}
                className={b('color-swatch', {size, disabled})}
                onClick={onClick}
                style={{backgroundColor: hsvaToRgbaString(hsva)}}
            />
        );

        return (
            <div
                className={b('picker-wrapper', {compact, size, alpha: withAlpha}, className)}
                style={style}
                data-qa={qa}
                ref={ref}
            >
                <div className={b('picker-handlers')}>
                    {compact ? (
                        swatch
                    ) : (
                        <TextInput
                            disabled={disabled}
                            size={size}
                            startContent={swatch}
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onBlur={handleInputBlur}
                        />
                    )}
                </div>
            </div>
        );
    },
);

ColorDisplay.displayName = 'ColorDisplay';
