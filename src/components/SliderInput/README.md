<!--GITHUB_BLOCK-->

# SliderInput

<!--/GITHUB_BLOCK-->

`SliderInput` lets users type a number or drag the handle along the bottom of the field.

```tsx
import {SliderInput} from '@gravity-ui/uikit';
```

The field uses `NumberInput`. It accepts a decimal comma or point and filters pasted text. For example, `12kg` and `1e2` both become `12`.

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

When `value` changes, it takes precedence over the current input. If the parent rejects an edit, `Enter` or blur restores `value`.

`onUpdate` reports each new allowed value. While the field is empty or between allowed values, the slider and form keep the last accepted number. `Enter` or blur selects the nearest allowed value or restores the accepted number if the field contains no number.

`onUpdateComplete` fires once if the accepted value changed during the edit. The edit ends on `Enter`, blur, or release of the handle or a step key. A later update from the parent does not trigger the callback.

## Allowed values

`SliderInput` rounds `min`, `max`, `step` and mark values to two decimal places. The smallest positive step is `0.01`.

- `SliderInput` rounds `value` and `defaultValue` to the nearest allowed value.
- Marks and endpoints are always selectable. With `step={null}`, they are the only choices.
- Set `marks` to a number to space that many marks evenly.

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

Use `Tab` to move from the field to the handle. If `min` equals `max`, only the field is in the tab order.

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

`readOnly` keeps both controls focusable and prevents changes. `disabled` disables both controls.

For errors, set `validationState="invalid"` and provide `errorMessage`. Set `errorPlacement="inside"` to show the message in a tooltip. The field and handle share `aria-describedby`, `note`, and the error message.

<!--SANDBOX
import {Box, SliderInput} from '@gravity-ui/uikit';

export default function () {
    return (
        <Box width="100%" maxWidth={300}>
            <SliderInput defaultValue={40} readOnly aria-label="Read-only" />
            <SliderInput defaultValue={50} disabled aria-label="Disabled" />
            <SliderInput defaultValue={70} validationState="invalid" errorMessage="Invalid value" aria-label="Invalid" />
        </Box>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<SliderInput defaultValue={40} readOnly />
<SliderInput defaultValue={50} disabled />
<SliderInput defaultValue={70} validationState="invalid" errorMessage="Invalid value" />
```

<!--/GITHUB_BLOCK-->

## Usage in forms

Set `name` to submit one accepted value, including in read-only mode or when `min === max`. Disabled controls are omitted. Without a non-empty `name`, the component skips both submission and form reset.

`Enter` confirms the edit before submission. Calling `requestSubmit()` inside `onUpdate` or `onChange` can submit the previous value before React updates the form.

A form reset restores the initial value within the current constraints, even for `readOnly` and `disabled` controls. If that value differs from the current one, `onUpdate` receives it.

`onUpdateComplete` fires once if the reset value is accepted and differs from the value at the start of the edit. If no edit is in progress, the comparison uses the value just before the reset.

```tsx
<form>
  <SliderInput name="amount" defaultValue={35} aria-label="Amount" />
</form>
```

## Properties

| Name             | Description                                                                                   |                Type                |     Default     |
| :--------------- | :-------------------------------------------------------------------------------------------- | :--------------------------------: | :-------------: |
| autoComplete     | The control's `autocomplete` attribute                                                        |         `boolean` `string`         |                 |
| autoFocus        | The control's `autofocus` attribute                                                           |             `boolean`              |                 |
| className        | The control's wrapper class name                                                              |              `string`              |                 |
| aria-describedby | IDs of elements that describe both the field and slider handle                                |              `string`              |                 |
| aria-label       | Accessible label applied to both the field and slider handle                                  |              `string`              |                 |
| aria-labelledby  | IDs of elements that label both the field and slider handle                                   |              `string`              |                 |
| controlProps     | HTML attributes for the visible field                                                         | `NumberInputProps['controlProps']` |                 |
| controlRef       | React ref provided to the visible input element                                               |   `React.Ref<HTMLInputElement>`    |                 |
| defaultValue     | Initial value in uncontrolled mode                                                            |              `number`              |      `min`      |
| disabled         | Disables the field and slider                                                                 |             `boolean`              |     `false`     |
| endContent       | The user's node rendered after the input node                                                 |         `React.ReactNode`          |                 |
| errorMessage     | Error content when `validationState="invalid"`                                                |         `React.ReactNode`          |                 |
| errorPlacement   | Show the error below the control or in a tooltip                                              |       `"outside"` `"inside"`       |   `"outside"`   |
| form             | The associated form element                                                                   |              `string`              |                 |
| id               | The control's `id` attribute                                                                  |              `string`              |                 |
| label            | Help text rendered to the left of the input node                                              |              `string`              |                 |
| marks            | Number of marks below the slider or an array of values. `0` or an empty array hides all marks |        `number` `number[]`         |       `2`       |
| markFormat       | Formats the mark label                                                                        |    `(value: number) => string`     |                 |
| max              | The maximum value of the component                                                            |              `number`              |      `100`      |
| min              | The minimum value of the component                                                            |              `number`              |       `0`       |
| name             | Form field name. The form submits one accepted value                                          |              `string`              |                 |
| note             | An optional element rendered under the control                                                |         `React.ReactNode`          |                 |
| onBlur           | Fires when focus leaves the entire component                                                  |     `(e: FocusEvent) => void`      |                 |
| onChange         | Fires when the user edits the visible field                                                   |     `(e: ChangeEvent) => void`     |                 |
| onFocus          | Fires when focus enters the component                                                         |     `(e: FocusEvent) => void`      |                 |
| onKeyDown        | Fires on a key press in the field                                                             |    `(e: KeyboardEvent) => void`    |                 |
| onKeyUp          | Fires on a key release in the field                                                           |    `(e: KeyboardEvent) => void`    |                 |
| onUpdate         | Fires when the user types or selects a new allowed value                                      |     `(value: number) => void`      |                 |
| onUpdateComplete | Fires when an edit or a form reset changes the accepted value                                 |     `(value: number) => void`      |                 |
| pin              | Border style of the field                                                                     |     `NumberInputProps['pin']`      | `"round-round"` |
| placeholder      | Text shown when the field is empty                                                            |              `string`              |                 |
| qa               | `data-qa` HTML attribute, used for testing                                                    |              `string`              |                 |
| readOnly         | Prevents changes while keeping the controls focusable                                         |             `boolean`              |     `false`     |
| ref              | React ref provided to the wrapper element                                                     |    `React.Ref<HTMLDivElement>`     |                 |
| size             | The size of the control                                                                       |      `"s"` `"m"` `"l"` `"xl"`      |      `"m"`      |
| startContent     | The user's node rendered before the input node                                                |         `React.ReactNode`          |                 |
| step             | Step size. Set to `null` to use `marks` as steps                                              |          `number` `null`           |       `1`       |
| style            | The control's wrapper style                                                                   |       `React.CSSProperties`        |                 |
| tabIndex         | `tabIndex` for both the field and the handle                                                  |              `number`              |                 |
| validationState  | Validation state                                                                              |            `"invalid"`             |                 |
| value            | Value in controlled mode                                                                      |              `number`              |                 |
