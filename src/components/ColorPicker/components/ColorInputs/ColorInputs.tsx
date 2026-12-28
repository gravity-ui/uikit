import * as React from 'react';

import {hsvaToRgba, rgbaToHsva} from '@uiw/react-color';
import type {HsvaColor} from '@uiw/react-color';

import {NumberInput} from '../../../NumberInput';
import {Text} from '../../../Text';
import {b} from '../../constants';
import {Modes} from '../../types';

type ColorInputsProps = {
    hsva: HsvaColor;
    mode: typeof Modes.Rgb | typeof Modes.Hsb;
    withAlpha: boolean;
    onChange: (updates: Partial<HsvaColor>) => void;
};

type ChannelInputProps = {
    label: string;
    value: number;
    max: number;
    onChange: (value: number) => void;
};

function ChannelInput({label, value, max, onChange}: ChannelInputProps) {
    const [draft, setDraft] = React.useState<number | null>(value);

    React.useEffect(() => {
        setDraft(value);
    }, [value]);

    return (
        <NumberInput
            className={b('input')}
            size="m"
            value={draft}
            min={0}
            max={max}
            step={1}
            allowDecimal={false}
            controlProps={{'aria-label': label}}
            startContent={
                <Text className={b('text')} color="secondary" variant="caption-1">
                    {label}
                </Text>
            }
            onUpdate={(next) => {
                setDraft(next);
                if (next !== null && Number.isFinite(next) && next >= 0 && next <= max) {
                    onChange(next);
                }
            }}
            onBlur={() => {
                if (draft === null) {
                    setDraft(value);
                }
            }}
            onKeyDown={(event) => {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    event.currentTarget.blur();
                }
            }}
        />
    );
}

export function ColorInputs({hsva, mode, withAlpha, onChange}: ColorInputsProps) {
    const rgba = hsvaToRgba(hsva);

    return (
        <div className={b('color-inputs')}>
            {mode === Modes.Rgb &&
                (['r', 'g', 'b'] as const).map((channel) => (
                    <ChannelInput
                        key={channel}
                        label={channel.toUpperCase()}
                        value={rgba[channel]}
                        max={255}
                        onChange={(value) => onChange(rgbaToHsva({...rgba, [channel]: value}))}
                    />
                ))}
            {mode === Modes.Hsb &&
                (['h', 's', 'v'] as const).map((channel) => (
                    <ChannelInput
                        key={channel}
                        label={channel === 'v' ? 'B' : channel.toUpperCase()}
                        value={Math.round(hsva[channel])}
                        max={channel === 'h' ? 360 : 100}
                        onChange={(value) => onChange({[channel]: value})}
                    />
                ))}
            {withAlpha && (
                <ChannelInput
                    label="A"
                    value={Math.round(hsva.a * 100)}
                    max={100}
                    onChange={(value) => onChange({a: value / 100})}
                />
            )}
        </div>
    );
}
