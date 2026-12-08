<!--GITHUB_BLOCK-->

# SliderInput

<!--/GITHUB_BLOCK-->

```tsx
import {SliderInput} from '@gravity-ui/uikit';
```

`SliderInput` is a numeric control that combines a text field with a slider along its bottom edge. Users can type an exact value or select one by dragging the slider handle.

The field keeps what you type, including extra digits. The slider and form use the last accepted value. On `Enter` or blur, the field selects the nearest allowed number or restores the previous value for invalid text.

## Usage

`SliderInput` is uncontrolled by default. Use `defaultValue` to set the initial value.

<!--SANDBOX
import {Box, SliderInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <SliderInput defaultValue={50} aria-label="Value" />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<SliderInput defaultValue={50} aria-label="Value" />
```

<!--/GITHUB_BLOCK-->

In controlled mode, pass `value` and update it in `onUpdate`.

```tsx
const [value, setValue] = React.useState(50);

<SliderInput value={value} onUpdate={setValue} aria-label="Value" />;
```

`value` controls the slider and form value. While the field has focus, delayed updates from the parent preserve newer digits. If the parent rejects an edit, `Enter` or blur restores `value`. An unrelated change to `value` cancels the edit.

`onUpdate` reports each allowed value as you type or move the slider.

`onUpdateComplete` fires once if the accepted value has changed since the edit began. Editing ends on `Enter`, blur, or release of the handle or a step key. Changes accepted later don't trigger the callback. Blur after `Enter` doesn't trigger it again.

## Allowed values

`SliderInput` rounds `min`, `max`, `step` and values in the `marks` array to three decimal places. The smallest positive step is `0.001`.

- `SliderInput` rounds `value` and `defaultValue` to the nearest allowed value.
- With `step={null}`, only marks and endpoints are selectable.
- Set `marks` to a number to space that many marks evenly. As in `Slider`, marks use two decimal places unless a third is needed to preserve the bounds or keep adjacent marks distinct.

`markFormat` changes only the label. Returning an empty string keeps the mark selectable.

<!--SANDBOX
import {Box, SliderInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <SliderInput min={0} max={100} step={null} marks={[0, 25, 50, 75, 100]} defaultValue={50} aria-label="Value" />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<SliderInput min={0} max={100} step={null} marks={[0, 25, 50, 75, 100]} defaultValue={50} />
```

<!--/GITHUB_BLOCK-->

## Keyboard interaction

The text field and the slider handle are separate tab stops. If `min` equals `max`, only the text field is in the tab order.

The following keys work when the text field has focus.

- `ArrowUp` and `ArrowDown` move to the next or previous allowed value. If the current draft is a number, the step starts from that number.
- `Home` and `End` set the value to `min` and `max`, respectively.
- `Enter` commits the current draft by selecting the nearest allowed value.

The slider handle supports the standard `Slider` keyboard controls.

## Size

The `size` prop defaults to `m`.

<!--SANDBOX
import {Box, SliderInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <SliderInput size="s" defaultValue={25} aria-label="Small" />
            <SliderInput size="m" defaultValue={50} aria-label="Medium" />
            <SliderInput size="l" defaultValue={75} aria-label="Large" />
            <SliderInput size="xl" defaultValue={100} aria-label="Extra large" />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<SliderInput size="s" />
<SliderInput size="m" />
<SliderInput size="l" />
<SliderInput size="xl" />
```

<!--/GITHUB_BLOCK-->

## States

Set `disabled` to block interaction with both controls. Use `validationState="invalid"` for errors, `errorMessage` for optional error text, and `note` for a description.

`aria-describedby`, `note`, and `errorMessage` describe both the field and the handle. The group has no description. `controlProps` adds attributes and handlers only to the visible field.

<!--SANDBOX
import {Box, SliderInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <SliderInput defaultValue={50} disabled aria-label="Disabled" />
            <SliderInput defaultValue={70} validationState="invalid" errorMessage="Invalid value" aria-label="Invalid" />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<SliderInput defaultValue={50} disabled />
<SliderInput defaultValue={70} validationState="invalid" errorMessage="Invalid value" />
```

<!--/GITHUB_BLOCK-->

## Usage in forms

Set `name` on `SliderInput` to submit its value. Only the hidden input receives the name. The form submits the fixed value when `min === max` and omits disabled controls.

- Before blur, `requestSubmit()` sends the last accepted value. `Enter` confirms the edit before submission.
- Submitting synchronously from `onUpdate` or `controlProps.onChange` sends the new allowed value. Invalid text or a number between allowed values leaves the form value unchanged.
- After React handles the event, controlled inputs follow `value`.

A native reset restores the value from the first render, adjusted to the current allowed values. It triggers `onUpdate` only if the value changes and never triggers `onUpdateComplete`. The shared reset hook ignores `event.preventDefault()`.

```tsx
<form>
  <SliderInput name="amount" defaultValue={35} aria-label="Amount" />
</form>
```

## Properties

| Name             | Description                                                                                   |             Type              | Default |
| :--------------- | :-------------------------------------------------------------------------------------------- | :---------------------------: | :-----: |
| autoComplete     | The control's `autocomplete` attribute                                                        |      `boolean` `string`       |         |
| autoFocus        | The control's `autofocus` attribute                                                           |           `boolean`           |         |
| className        | The control's wrapper class name                                                              |           `string`            |         |
| aria-describedby | IDs of elements that describe both the field and slider handle                                |           `string`            |         |
| aria-label       | Accessible label applied to both the field and slider handle                                  |           `string`            |         |
| aria-labelledby  | IDs of elements that label both the field and slider handle                                   |           `string`            |         |
| controlProps     | Additional HTML attributes and handlers of the visible field                                  |   `SliderInputControlProps`   |         |
| controlRef       | React ref provided to the visible input element                                               | `React.Ref<HTMLInputElement>` |         |
| defaultValue     | Initial value in uncontrolled mode                                                            |           `number`            |  `min`  |
| disabled         | Disables the field and slider                                                                 |           `boolean`           | `false` |
| endContent       | The user's node rendered after the input node                                                 |       `React.ReactNode`       |         |
| errorMessage     | Error content shown under the control when `validationState` is `"invalid"`                   |       `React.ReactNode`       |         |
| form             | The associated form element                                                                   |           `string`            |         |
| id               | The control's `id` attribute                                                                  |           `string`            |         |
| label            | Help text rendered to the left of the input node                                              |           `string`            |         |
| marks            | Number of marks below the slider or an array of values. `0` or an empty array hides all marks |      `number` `number[]`      |   `2`   |
| markFormat       | Formats the mark label                                                                        |  `(value: number) => string`  |         |
| max              | The maximum value of the component                                                            |           `number`            |  `100`  |
| min              | The minimum value of the component                                                            |           `number`            |   `0`   |
| name             | Form field name. The form submits one accepted value                                          |           `string`            |         |
| note             | An optional element rendered under the control                                                |       `React.ReactNode`       |         |
| onBlur           | Fires when focus leaves the entire component                                                  |   `(e: FocusEvent) => void`   |         |
| onFocus          | Fires when focus enters the control                                                           |   `(e: FocusEvent) => void`   |         |
| onUpdate         | Fires when the user types or selects a new allowed value                                      |   `(value: number) => void`   |         |
| onUpdateComplete | Fires when an edit ends with a changed value                                                  |   `(value: number) => void`   |         |
| placeholder      | Text shown when the field is empty                                                            |           `string`            |         |
| qa               | `data-qa` HTML attribute, used for testing                                                    |           `string`            |         |
| ref              | React ref provided to the wrapper element                                                     |  `React.Ref<HTMLDivElement>`  |         |
| size             | The size of the control                                                                       |   `"s"` `"m"` `"l"` `"xl"`    |  `"m"`  |
| startContent     | The user's node rendered before the input node                                                |       `React.ReactNode`       |         |
| step             | Step size. Set to `null` to use `marks` as steps                                              |        `number` `null`        |   `1`   |
| style            | The control's wrapper style                                                                   |     `React.CSSProperties`     |         |
| tabIndex         | `tabIndex` for both the field and the handle                                                  |           `number`            |         |
| validationState  | Validation state                                                                              |          `"invalid"`          |         |
| value            | Value in controlled mode                                                                      |           `number`            |         |
