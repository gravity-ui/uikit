<!--GITHUB_BLOCK-->

# Slider

<!--/GITHUB_BLOCK-->

The slider is a customizable and responsive React component that allows users to select a single value or a range of values from a specified data set.

```tsx
import {Slider} from '@gravity-ui/uikit';
```

## Slider variations

### Single slider

This is a slider with one handle to select a single value. It is used by default.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider />
```

<!--/GITHUB_BLOCK-->

### Range slider

This is slider with two handles to select a range. To use it, set `defaultValue` (for an uncontrolled slider) or `value` (for a controlled one) for the array.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider defaultValue={[20, 40]} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider defaultValue={[20, 40]} />
```

<!--/GITHUB_BLOCK-->

## States

### Disabled

This is a state of a `Slider` where you do not want to allow the user to work with this component.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider disabled />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider disabled={true} />
```

<!--/GITHUB_BLOCK-->

### Read-only

Use `readOnly` to keep the handles focusable while preventing changes by mouse, touch or keyboard. Each handle gets `aria-readonly="true"`. The slider still reflects changes to `value`. If both `disabled` and `readOnly` are set, `disabled` takes precedence.

### Error

This `Slider` state is for incorrect user input. To change the `Slider` appearance, use the `validationState` property with the `"invalid"` value. Each enabled handle then receives `aria-invalid="true"`. Optionally, you can provide an error message through the `errorMessage` property. This message text will be rendered under the slider.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <Box width="100%" maxWidth={300}>
                <Slider validationState="invalid" />
            </Box>
            <Box width="100%" maxWidth={300}>
                <Slider validationState="invalid" errorMessage="Error message" />
            </Box>
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider validationState={"invalid"} />
<Slider validationState={"invalid"} errorMessage="Error message" />
```

<!--/GITHUB_BLOCK-->

## Size

Use the `size` property to manage the `Slider` size. The default size is `m`.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <Box width="100%" maxWidth={300}>
                <Slider size="s" />
            </Box>
            <Box width="100%" maxWidth={300}>
                <Slider size="m" />
            </Box>
            <Box width="100%" maxWidth={300}>
                <Slider size="l" />
            </Box>
            <Box width="100%" maxWidth={300}>
                <Slider size="xl" />
            </Box>
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider size="s" />
<Slider size="m" />
<Slider size="l" />
<Slider size="xl" />
```

<!--/GITHUB_BLOCK-->

## Value

### Minimum and maximum value

The `min` and `max` properties define the limits of the range the `Slider` can handle. These properties are essential for setting the boundaries of the selectable values.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <Box width="100%" maxWidth={300}>
                <Slider min={10} />
            </Box>
            <Box width="100%" maxWidth={300}>
                <Slider max={50} />
            </Box>
            <Box width="100%" maxWidth={300}>
                <Slider min={20} max={60} />
            </Box>
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider min={10} />
<Slider max={50} />
<Slider min={20} max={60} />
```

<!--/GITHUB_BLOCK-->

### Step

The `step` property determines the increments within the minimum and maximum value range. This means how much the value changes with a single slider move.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider step={10} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider step={10} />
```

<!--/GITHUB_BLOCK-->

### Marks

The `marks` property is utilized in `Slider` component to specify visual markers along the slider that help to indicate various points between the minimum and maximum value. This property enhances the usability and visual interface of the slider, especially for denoting specific intervals. By default it is 2 (`min` and `max` values). You can use it in 2 different ways:

- the amount of visual markers along the slider

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider marks={11} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider marks={11} />
```

<!--/GITHUB_BLOCK-->

- the array of marker values along the slider

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider marks={[0, 50, 100]} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider marks={[0, 50, 100]} />
```

<!--/GITHUB_BLOCK-->

`0` or empty array `[]` value in `marks` property hide all marks from `Slider`.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider marks={0} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider marks={0} />
```

<!--/GITHUB_BLOCK-->

> The mark value is available for selection, even if it does not match the `step` value condition

You are able to change display format of marks values by using `marksFormat` property.

#### Define available values

You can set `step` property to `null` to define a set of specific values that the slider can handle, as opposed to a continuous range. This is particularly useful when only certain discrete values are valid for selection. In that case properties `min`, `max` and `marks` allows specifying an array of numbers representing the exact values that users are allowed to select using the `Slider`.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider marks={[10, 20, 50, 55, 65, 80]} step={null} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider marks={[10, 20, 50, 55, 65, 80]} step={null} />
```

<!--/GITHUB_BLOCK-->

## Start point

The `startPoint` property allows you to set the start point of the track. It uses the minimal `Slider` value by default. It will be ignored if you use `Slider` with range values or if you set `inverted` property.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider startPoint={50} />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider startPoint={50} />
```

<!--/GITHUB_BLOCK-->

## Inverted

The `inverted` property allows you to set the inverted view of the `Slider`'s track.
By default (of `false`) `Slider` shows interval from `min` to handle.
If `true` then it indicates interval from pin to `max`.
Only for single `Slider`. Property `startPoint` will be ignored.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider inverted />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider inverted />
```

<!--/GITHUB_BLOCK-->

## Tooltip

The `tooltipDisplay` property is used in `Slider` component to control the display behaviour of a tooltip that shows the current value as the user interacts with the slider. `auto` value shows tooltip only when `Slider`'s handle are hovered by cursor or focused.

<!--SANDBOX
import {Box, Slider} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <Slider tooltipDisplay="on" />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Slider tooltipDisplay="on" />
```

<!--/GITHUB_BLOCK-->

You are able to change display format of tooltip value by using `tooltipFormat` property. If you don't specify `tooltipformat` then will be used `marksFormat` to display the value in tooltip.

## Forms

By default, resetting the associated form restores the slider's initial value, even if `name` is missing or empty. Use `form` to associate the slider with an external form by ID.

Set a non-empty `name` to submit the slider value. A range submits two values under the same name. Read-only sliders submit their values. Disabled sliders are omitted.

Use `<Slider disableForm />` to skip both submission and reset, even when `name` and `form` are set. The slider remains interactive.

## Properties

| Name                               | Description                                                                                                                                                                              |                         Type                         | Default |
| :--------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------: | :-----: |
| apiRef                             | Ref to Slider's component props of focus and blur                                                                                                                                        |                `RefObject<SliderRef>`                |         |
| aria-describedby                   | ID of the element that describes the handle, or IDs for range handles                                                                                                                    |             `string` `[string, string]`              |         |
| autoFocus                          | The control's `autofocus` attribute                                                                                                                                                      |                      `boolean`                       |         |
| className                          | The control's wrapper class name                                                                                                                                                         |                       `string`                       |         |
| [defaultValue](#slider-variations) | The control's default value, used when the component is not controlled. It uses the minimal `Slider` value by default.                                                                   |             `number` `[number, number]`              |         |
| [disabled](#disabled)              | Indicates that the user cannot interact with the control                                                                                                                                 |                      `boolean`                       | `false` |
| [disableForm](#forms)              | Excludes the slider from form submission and reset                                                                                                                                       |                      `boolean`                       | `false` |
| [errorMessage](#error)             | Text of an error to show                                                                                                                                                                 |                       `string`                       |         |
| form                               | ID of the associated form                                                                                                                                                                |                       `string`                       |         |
| [marks](#marks)                    | Text marks under the slider. Could be set to the amount of the slider's marks, or could be set to the array of values which should have marks. `0` or empty array value hides all marks. |                 `number` `number[]`                  |   `2`   |
| [marksFormat](#marks)              | Formatter for the mark's displayed value                                                                                                                                                 |             `(value: number) => string`              |         |
| [max](#minimum-and-maximum-value)  | The maximum value of the component.                                                                                                                                                      |                       `number`                       |  `100`  |
| [min](#minimum-and-maximum-value)  | The minimum value of the component.                                                                                                                                                      |                       `number`                       |   `0`   |
| name                               | Name used to submit the slider value                                                                                                                                                     |                       `string`                       |         |
| onBlur                             | Fires when the control lost focus. Provides focus event as a callback's argument                                                                                                         | `((e: FocusEvent<HTMLDivElement, Element>) => void)` |         |
| onUpdate                           | Receives the new value when the user changes it or a form reset restores a different value.                                                                                              |   `((value: number \| [number, number]) => void)`    |         |
| onUpdateComplete                   | Receives the value when an interaction ends or the associated form resets, even if the reset leaves the value unchanged.                                                                 |   `((value: number \| [number, number]) => void)`    |         |
| onFocus                            | Fires when the control gets focus. Provides focus event as a callback's argument                                                                                                         | `((e: FocusEvent<HTMLDivElement, Element>) => void)` |         |
| readOnly                           | Keeps handles focusable and prevents user changes                                                                                                                                        |                      `boolean`                       | `false` |
| [size](#size)                      | The size of the control                                                                                                                                                                  |               `"s"` `"m"` `"l"` `"xl"`               |  `"m"`  |
| [step](#step)                      | Value to be added or subtracted on each step the slider makes. Can be set to `null` to make `marks` as steps.                                                                            |                   `number` `null`                    |   `1`   |
| [startPoint](#start-point)         | Start point of the track. Ignored for range slider and for inverted slider.                                                                                                              |                       `number`                       |         |
| [inverted](#inverted)              | Slider with inverted track (from handle to `max`).                                                                                                                                       |                      `boolean`                       |         |
| tabIndex                           | The control's `tabIndex` attribute                                                                                                                                                       |             `number` `[number, number]`              |         |
| [tooltipDisplay](#tooltip)         | The tooltip's display behaviour                                                                                                                                                          |                  `off` `on` `auto`                   |  `off`  |
| [tooltipFormat](#tooltip)          | Formatter for the tooltip's displayed value. Uses `marksFormat` if not set                                                                                                               |             `(value: number) => string`              |         |
| [validationState](#error)          | Validation state                                                                                                                                                                         |                     `"invalid"`                      |         |
| [value](#slider-variations)        | The value of the control                                                                                                                                                                 |             `number` `[number, number]`              |         |

## CSS API

The handle keeps `--g-slider-handle-background-color` in disabled and invalid states unless you set a background color for that state.

| Name                                          | Description                                                                                                     |
| :-------------------------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| `--g-slider-rail-size`                        | Height (thickness) of the rail and the filled track                                                             |
| `--g-slider-rail-background-color`            | Rail background color                                                                                           |
| `--g-slider-rail-background-color-disabled`   | Rail background color in the disabled state                                                                     |
| `--g-slider-rail-background-color-error`      | Rail background color in the invalid state                                                                      |
| `--g-slider-track-background-color`           | Filled track color                                                                                              |
| `--g-slider-handle-size`                      | Handle diameter                                                                                                 |
| `--g-slider-handle-background-color`          | Handle center color                                                                                             |
| `--g-slider-handle-border-color`              | Handle border color                                                                                             |
| `--g-slider-handle-border-width`              | Handle border width                                                                                             |
| `--g-slider-handle-background-color-disabled` | Handle center color in the disabled state                                                                       |
| `--g-slider-handle-background-color-error`    | Handle center color in the invalid state                                                                        |
| `--g-slider-handle-focus-outline-color`       | Handle focus ring color                                                                                         |
| `--g-slider-handle-focus-outline-color-error` | Handle focus ring color in the invalid state                                                                    |
| `--g-slider-dot-size`                         | Mark dot diameter                                                                                               |
| `--g-slider-dot-background-color`             | Mark dot color                                                                                                  |
| `--g-slider-edge-offset`                      | Distance the rail and fill extend past the handle center at each end (defaults to half the custom handle size). |
| `--g-slider-mark-space`                       | Vertical space reserved under the rail for the marks                                                            |
| `--g-slider-part-pointer-events`              | Pointer events on the rail, fill, handles, mark labels and dots                                                 |
| `--g-slider-track-body-background-color`      | Background of the filled track, excluding its edge extension                                                    |
| `--g-slider-track-paint-width`                | Width of the fill painted by the track’s `::before` element                                                     |
| `--g-slider-mark-offset`                      | Vertical offset of the mark container from the bottom of the slider                                             |
| `--g-slider-mark-line-height`                 | Line height of mark labels                                                                                      |
| `--g-slider-track-visibility`                 | Visibility of the fill in disabled and invalid states                                                           |
| `--g-slider-handle-inset`                     | Inline start offset of the handle and tooltip when `min` equals `max`                                           |
