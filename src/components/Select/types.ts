import type * as React from 'react';

import type {OpenChangeReason} from '@floating-ui/react';

import type {PopupPlacement} from '../Popup';
import type {SheetOpenChangeReason} from '../Sheet';
import type {InputControlPin, InputControlSize, InputControlView} from '../controls';
import type {AriaLabelingProps, ControlGroupOption, QAProps} from '../types';

import type {Option, OptionGroup} from './tech-components';

/**
 * What opened or closed the popup: the reasons of `Popup` and of the mobile `Sheet`, and
 * `option-action` for an option activated in a single `Select`
 */
export type SelectOpenChangeReason = OpenChangeReason | SheetOpenChangeReason | 'option-action';

export type SelectRenderClearArgs = {
    renderIcon?: () => React.ReactNode;
};

export type SelectRenderTriggerProps = AriaLabelingProps &
    Pick<
        React.ButtonHTMLAttributes<HTMLElement>,
        | 'id'
        | 'type'
        | 'role'
        | 'aria-controls'
        | 'aria-haspopup'
        | 'aria-expanded'
        | 'aria-invalid'
        | 'aria-activedescendant'
        | 'onClick'
        | 'onKeyDown'
        | 'disabled'
    >;

export type SelectRenderControlProps<T extends HTMLElement = HTMLElement> = {
    onClear: () => void;
    renderClear: (args: SelectRenderClearArgs) => React.ReactNode;
    renderCounter: () => React.ReactNode;
    ref: React.Ref<T>;
    open: boolean;
    disabled?: boolean;
    triggerProps: SelectRenderTriggerProps;
};

export type SelectRenderControlOptions<V = string> = {
    value: SelectProps<any, V>['value'];
};
export type SelectRenderControl<T extends HTMLElement = HTMLElement, V = string> = (
    props: SelectRenderControlProps<T>,
    options: SelectRenderControlOptions<V>,
) => React.ReactElement;

export type SelectRenderOptionViewParams = {
    itemHeight: number;
    isItemActive: boolean;
    selected: boolean;
};

export type SelectRenderOption<T, V = string> = (
    option: SelectOptionProps<T, V>,
    options: SelectRenderOptionViewParams,
) => React.ReactElement;

export type SelectRenderOptionGroup<T> = (
    option: Pick<SelectOptionGroupProps<T>, 'label'>,
    options: Omit<SelectRenderOptionViewParams, 'selected'>,
) => React.ReactElement;

export type SelectRenderPopup = (popupItems: {
    renderFilter: () => React.JSX.Element | null;
    renderList: () => React.JSX.Element;
}) => React.ReactElement;

export type SelectFilterInputProps = {value: string} & Pick<
    React.InputHTMLAttributes<HTMLInputElement>,
    | 'placeholder'
    | 'size'
    | 'aria-label'
    | 'aria-controls'
    | 'aria-activedescendant'
    | 'aria-expanded'
    | 'aria-autocomplete'
> &
    // The Select always gives these, and an input that requires them should not have to say so
    Required<Pick<React.InputHTMLAttributes<HTMLInputElement>, 'onKeyDown' | 'onChange' | 'role'>>;
export type SelectRenderFilter = (props: {
    /**
     * The filter changed, as a string rather than as an event. `inputProps.onChange` is the usual
     * way — it fits any input that takes a native handler, `TextInput` included — and this one is
     * for an input that only ever hands over a value of its own
     */
    onChange: (filter: string) => void;
    ref: React.Ref<HTMLInputElement>;
    style: React.CSSProperties;
    /**
     * Everything the input of a combobox needs: the value, the handlers, the placeholder, the size
     * that lets it shrink inside the popup and the ARIA of the combobox. Spread it onto a plain
     * input, or hand the parts over one by one
     */
    inputProps: SelectFilterInputProps;
}) => React.ReactElement;

export type SelectSize = InputControlSize;

export type SelectRenderCounter = (
    originalComponent: React.ReactElement<SelectCounterProps>,
    counterProps: SelectCounterProps,
) => React.ReactNode;

export type SelectProps<T = any, V = string> = AriaLabelingProps &
    QAProps & {
        /** The initial open state of the popup (uncontrolled mode) */
        defaultOpen?: boolean;
        /**
         * Called when the popup closes
         * @deprecated Use `onOpenChange`: it is called with `open` set to `false`
         */
        onClose?: () => void;
        /**
         * Called when the popup opens or closes, with the event and the reason of the change.
         * With a controlled `open` it is a request: the popup follows `open`
         */
        onOpenChange?: (open: boolean, event?: Event, reason?: SelectOpenChangeReason) => void;
        /** The open state of the popup (controlled mode) */
        open?: boolean;
        onUpdate?: (value: V[]) => void;
        renderControl?: SelectRenderControl<HTMLElement, V>;
        renderFilter?: SelectRenderFilter;
        renderOption?: SelectRenderOption<T, V>;
        renderOptionGroup?: SelectRenderOptionGroup<T>;
        /**
         * How a row shows that its option is selected: `auto` — the check mark of a multiple
         * `Select` and the highlight of a single one, `none` — nothing, for options that draw
         * their own indication with `renderOption`
         */
        selectionStyle?: 'auto' | 'none';
        /** The content of the control for the whole selection, in the order of `value`; called only with a value */
        renderSelectedOptions?: (options: SelectOptionProps<T, V>[]) => React.ReactNode;
        renderEmptyOptions?: ({filter}: {filter: string}) => React.ReactElement;
        renderPopup?: SelectRenderPopup;
        renderCounter?: SelectRenderCounter;
        /**
         * The text of an option: the trigger shows it for a selected option, the filter matches it
         * and the search by the first letters looks it up. Defaults to the content of the option
         * when that is a string or a number, otherwise to its value — `getSelectOptionText` is
         * that default
         */
        getOptionText?: (option: SelectOptionProps<T, V>) => string;
        /**
         * The string a value is known by: the id of its row, the value of the hidden form field,
         * the equality of two values. Defaults to the value itself for a string and to `String()`
         * for another primitive; an object value needs it
         */
        getValueKey?: (value: V) => string;
        getOptionHeight?: (option: SelectOptionProps<T, V>, index: number) => number;
        getOptionGroupHeight?: (option: SelectOptionGroupProps<T, V>, index: number) => number;
        filterOption?: (option: SelectOptionProps<T, V>, filter: string) => boolean;
        view?: InputControlView;
        size?: SelectSize;
        pin?: InputControlPin;
        width?: 'auto' | 'max' | number;
        popupWidth?: 'fit' | number;
        className?: string;
        controlClassName?: string;
        popupClassName?: string;
        popupPlacement?: PopupPlacement;
        sheetClassName?: string;
        label?: string;
        placeholder?: React.ReactNode;
        filterPlaceholder?: string;
        value?: V[];
        defaultValue?: V[];
        options?: (SelectOptionProps<T, V> | SelectOptionGroupProps<T, V>)[];
        /** Determines content of the error message */
        errorMessage?: React.ReactNode;
        /** Determines whether the error message will be placed under the input field as text or in the tooltip */
        errorPlacement?: 'outside' | 'inside';
        /** Describes the validation state */
        validationState?: 'invalid';
        multiple?: boolean;
        filterable?: boolean;
        /** Automatically highlight an option when the filter opens or its active result disappears. */
        filterAutoHighlight?: boolean;
        filter?: string;
        onFilterChange?: (filter: string) => void;
        disablePortal?: boolean;
        hasClear?: boolean;
        onFocus?: (e: React.FocusEvent) => void;
        onBlur?: (e: React.FocusEvent) => void;
        loading?: boolean;
        onLoadMore?: () => void;
        children?:
            | React.ReactElement<SelectOptionProps<T, V>, typeof Option>
            | React.ReactElement<SelectOptionProps<T, V>, typeof Option>[]
            | React.ReactElement<SelectOptionGroupProps<T, V>, typeof OptionGroup>
            | React.ReactElement<SelectOptionGroupProps<T, V>, typeof OptionGroup>[];
        id?: string;
        /**Shows selected options count if multiple selection is avalable */
        hasCounter?: boolean;
        title?: string;
        name?: string;
        form?: string;
        disabled?: boolean;
    };

export type SelectOptionProps<T = any, V = string> = QAProps &
    Omit<ControlGroupOption, 'value'> & {
        value: V;
        data?: T;
    };

export type SelectOptionGroupProps<T = any, V = string> = {
    /**
     * Label is a string which displayed above the options group.
     * An empty label makes the group a separator: a line between the options instead of a header
     * (nothing at all when the group opens the list)
     */
    label: string;
    data?: T;
    options?: SelectOptionProps<T, V>[];
    children?:
        | React.ReactElement<SelectOptionProps<any, V>, typeof Option>
        | React.ReactElement<SelectOptionProps<any, V>, typeof Option>[];
};

type SelectClearIconProps = {
    size: SelectSize;
    renderIcon: SelectRenderClearArgs['renderIcon'];
};

export type SelectClearProps = SelectClearIconProps & {
    onClick: (e: React.MouseEvent) => void;
    /**
     * select control (button) has styles on focus, focus-in with animation on click event
     * to prevent this on click by clear icon need to set class on button
     * with disabling animation on button
     * @param e
     */
    onMouseEnter: (e: React.MouseEvent) => void;
    onMouseLeave: (e: React.MouseEvent) => void;
};

export type SelectCounterProps = {
    /** amount of selected elements to show */
    count: number;
    /** size of the parent element */
    size: SelectSize;
    /** disabled state of the parent element*/
    disabled?: boolean;
};

export type SelectOptions<T = any, V = string> = NonNullable<SelectProps<T, V>['options']>;
