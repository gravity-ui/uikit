<!--GITHUB_BLOCK-->

# Select

<!--/GITHUB_BLOCK-->

`Select` is a control that provides a list of options that a user can select.

```tsx
import {Select} from '@gravity-ui/uikit';
```

> [!NOTE]
> In v8 the options are drawn by the new list. What changed for a consumer is collected in the
> [migration guide](https://github.com/gravity-ui/uikit/blob/main/docs/migration-select-v8.md).

## Options

Options to select.

### Defining options

You can define options as an array of objects or as the children of a component. The first approach is useful for cases where options require complex preparation and, possibly, memorization. The second one is convenient when there are few options, and their configuration does not require complex calculations.

In a React Server Component `Select.Option` and `Select.OptionGroup` are not reachable: use the named
`SelectOption` and `SelectOptionGroup` instead. Their props types are `SelectOptionProps` and
`SelectOptionGroupProps`.

#### Flat list

<!--SANDBOX
import {Flex, Select} from '@gravity-ui/uikit';

const options = [
    {value: 'val_1', content: 'Value 1'},
    {value: 'val_2', content: 'Value 2'},
    {value: 'val_3', content: 'Value 3'},
    {value: 'val_4', content: 'Value 4'},
];

export default function () {
    return (
        <>
            <Flex gap="spacing-1" alignItems="center">
                Array of objects
                <Select placeholder="value" options={options} />
            </Flex>
            <Flex gap="spacing-1" alignItems="center">
                Child nodes
                <Select placeholder="value">
                    <Select.Option value="val_1">Value 1</Select.Option>
                    <Select.Option value="val_2">Value 2</Select.Option>
                    <Select.Option value="val_3">Value 3</Select.Option>
                    <Select.Option value="val_4">Value 4</Select.Option>
                </Select>
            </Flex>
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
// Array of objects
<Select
  placeholder="value"
  options={[
    {value: 'val_1', content: 'Value 1'},
    {value: 'val_2', content: 'Value 2'},
    {value: 'val_3', content: 'Value 3'},
    {value: 'val_4', content: 'Value 4'},
  ]}
/>
// Child nodes
<Select placeholder="value">
  <Select.Option value="val_1">Value 1</Select.Option>
  <Select.Option value="val_2">Value 2</Select.Option>
  <Select.Option value="val_3">Value 3</Select.Option>
  <Select.Option value="val_4">Value 4</Select.Option>
</Select>
```

<!--/GITHUB_BLOCK-->

#### The text of an option

The text of an option is what the trigger shows for a selected option, what the filter matches and
what the search by the first letters looks up. By default it is the content of the option when that
is a string or a number, its children when those are, and its `value` otherwise — so an option that renders anything but a plain string needs
`getOptionText`, or it will be searched and named by its value.

<!--GITHUB_BLOCK-->

```tsx
import {Flex, Icon, Select, getSelectOptionText} from '@gravity-ui/uikit';

<Select
  options={cities}
  renderOption={(option) => (
    <Flex gap="spacing-1">
      <Icon data={option.data.icon} />
      {option.data.name}
    </Flex>
  )}
  // The options of the list are not always the ones of a single shape: `getSelectOptionText` is
  // the default, so the ones without `data` keep the text they had
  getOptionText={(option) => option.data?.name ?? getSelectOptionText(option)}
/>;
```

<!--/GITHUB_BLOCK-->

`useSelectOptions` takes the same property: pass it there as well when the options are filtered
outside of the component. Define the function outside the component or memoize it — it takes part in
the memoization of the list, and a new function on every render rebuilds the rows.

`getOptionText` replaces the `text` property of an option, which is gone: the text of an option is
asked for rather than stored, so one function covers every option instead of a field repeated on
each of them.

The `value` of an option identifies its row, so the values have to be unique across the whole list,
groups included (for a [non-string value](#non-string-values) — its key). The DOM `id` of the row is
derived from it, and that id is what `aria-activedescendant` of the trigger points at — read it from
there rather than building it by hand: the escaping of a value belongs to the list and is not a
contract.

#### Grouped list

A group header is a caption rather than an option: it carries `role="presentation"`, stays out of
the keyboard walk and out of the count of `role="option"` rows, and describes the options under it
through `aria-describedby`. A group whose `label` is empty draws a separating line instead of a
header — as the first row of the list it has nothing to separate and takes no space at all. That is
the default drawing of a group: `renderOptionGroup` and `getOptionGroupHeight` are asked first and
render and measure whatever they like, empty label or not.

<!--SANDBOX
import {Flex, Select} from '@gravity-ui/uikit';

const groupedOptions = [
    {
        label: 'Group 1',
        options: [
            {value: 'val_1', content: 'Value 1'},
            {value: 'val_2', content: 'Value 2'},
        ],
    },
    {
        label: 'Group 2',
        options: [
            {value: 'val_3', content: 'Value 3'},
            {value: 'val_4', content: 'Value 4'},
        ],
    },
];

export default function () {
    return (
        <>
            <Flex gap="spacing-1" alignItems="center">
                Array of objects
                <Select placeholder="value" options={groupedOptions} />
            </Flex>
            <Flex gap="spacing-1" alignItems="center">
                Child nodes
                <Select placeholder="value">
                    <Select.OptionGroup label="Group 1">
                        <Select.Option value="val_1" content="Value 1" />
                        <Select.Option value="val_2" content="Value 2" />
                    </Select.OptionGroup>
                    <Select.OptionGroup label="Group 2">
                        <Select.Option value="val_3" content="Value 3" />
                        <Select.Option value="val_4" content="Value 4" />
                    </Select.OptionGroup>
                </Select>
            </Flex>
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
// Array of objects
<Select
  placeholder="value"
  options={[
    {
      label: 'Group 1',
      options: [
        {value: 'val_1', content: 'Value 1'},
        {value: 'val_2', content: 'Value 2'},
      ],
    },
    {
      label: 'Group 2',
      options: [
        {value: 'val_3', content: 'Value 3'},
        {value: 'val_4', content: 'Value 4'},
      ],
    },
  ]}
/>
// Child nodes
<Select placeholder="value">
  <Select.OptionGroup label="Group 1">
    <Select.Option value="val_1" content="Value 1" />
    <Select.Option value="val_2" content="Value 2" />
  </Select.OptionGroup>
  <Select.OptionGroup label="Group 2">
    <Select.Option value="val_3" content="Value 3" />
    <Select.Option value="val_4" content="Value 4" />
  </Select.OptionGroup>
</Select>
```

<!--/GITHUB_BLOCK-->

### Storing data in options

You can define and store unique data in each option by using the `option.data` property. This can be useful when you need to enrich the data when using the `onUpdate` callback or, for example, when drawing your options with `renderOption`.

### Non-string values

The value of an option can be of any type: the type of `value`, `defaultValue` and `onUpdate` follows
the options. The Select knows a value by a string key — the id of its row, the field of a form and
the comparison of two values all use it. A string is its own key, another primitive is turned into
one with `String()`, and an object needs `getValueKey`. Values with equal keys are one value: an
object from a new response selects the option it matches. Define `getValueKey` outside the component
or memoize it, as `getOptionText`.

<!--GITHUB_BLOCK-->

```tsx
type City = {id: number; name: string};

const getCityKey = (city: City) => String(city.id);

<Select
  options={cities.map((city) => ({value: city, content: city.name}))}
  getValueKey={getCityKey}
  onUpdate={(value) => setSelected(value)} // City[]
/>;
```

<!--/GITHUB_BLOCK-->

An object value has no text of its own: give the option a string `content` or pass `getOptionText`.
A `Select.Option` child takes a string unless its type is named: `<Select.Option<unknown, number>
value={1}>`; the Select itself takes the type from `value` or a typed `onUpdate={(value: number[]) =>
…}`. A selected value with no option is shown by its key; keep its option in `options` or render it
with `renderSelectedOptions`. A form submits keys, not values. In a union type `1`
and `"1"` share a key and are one value.

### Nullable values

`''`, `null` and `undefined` mean no value unless an option declares them. Without an option such a
value has no text, clear button or count, a form sends it as `''`, while `value` and `onUpdate` keep
it as is. `0` and `false` are always values.

<!--GITHUB_BLOCK-->

```tsx
// No value: the placeholder, no clear button
<Select options={[{value: 'a', content: 'A'}]} value={['']} placeholder="Letter" hasClear />

// A value: the text "Any", the clear button
<Select
  options={[{value: '', content: 'Any'}, {value: 'a', content: 'A'}]}
  value={['']}
  placeholder="Letter"
  hasClear
/>

// The counter shows 1: '' has no option
<Select options={[{value: 'a', content: 'A'}]} value={['', 'a']} multiple hasCounter />
```

<!--/GITHUB_BLOCK-->

## Selecting multiple options

To enable multiple selection, use the `multiple` property. Its default value is `false`.

<!--SANDBOX
import {Select} from '@gravity-ui/uikit';

export default function () {
    return (
        <Select multiple placeholder="values">
            <Select.Option value="val_1">Value 1</Select.Option>
            <Select.Option value="val_2">Value 2</Select.Option>
            <Select.Option value="val_3">Value 3</Select.Option>
            <Select.Option value="val_4">Value 4</Select.Option>
        </Select>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Select multiple={true} placeholder="values">
  <Select.Option value="val_1">Value 1</Select.Option>
  <Select.Option value="val_2">Value 2</Select.Option>
  <Select.Option value="val_3">Value 3</Select.Option>
  <Select.Option value="val_4">Value 4</Select.Option>
</Select>
```

<!--/GITHUB_BLOCK-->

Shift+click, Shift+↑/↓ and Shift+Space select a range of options, from the option chosen last to the
target.

### Counter

You can add a counter of the selected items to the component using the `hasCounter` property.

<!--SANDBOX
import {Select} from '@gravity-ui/uikit';

export default function () {
    return (
        <Select multiple hasCounter placeholder="values">
            <Select.Option value="val_1">Value 1</Select.Option>
            <Select.Option value="val_2">Value 2</Select.Option>
            <Select.Option value="val_3">Value 3</Select.Option>
            <Select.Option value="val_4">Value 4</Select.Option>
        </Select>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Select multiple={true} hasCounter={true} placeholder="values">
  <Select.Option value="val_1">Value 1</Select.Option>
  <Select.Option value="val_2">Value 2</Select.Option>
  <Select.Option value="val_3">Value 3</Select.Option>
  <Select.Option value="val_4">Value 4</Select.Option>
</Select>
```

<!--/GITHUB_BLOCK-->

## Filtering options

To enable filter section, use the `filterable` property. Its default value is `false`.

<!--SANDBOX
import {Select} from '@gravity-ui/uikit';

export default function () {
    return (
        <Select filterable placeholder="Filterable">
            <Select.Option value="val_1">Value 1</Select.Option>
            <Select.Option value="val_2">Value 2</Select.Option>
            <Select.Option value="val_3">Value 3</Select.Option>
            <Select.Option value="val_4">Value 4</Select.Option>
        </Select>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Select filterable={true} placeholder="Filterable">
  <Select.Option value="val_1">Value 1</Select.Option>
  <Select.Option value="val_2">Value 2</Select.Option>
  <Select.Option value="val_3">Value 3</Select.Option>
  <Select.Option value="val_4">Value 4</Select.Option>
</Select>
```

<!--/GITHUB_BLOCK-->

## The search by the first letters

With the popup open and no filter in the way, the character keys look up an option: the list moves
the activity to the first option whose text **starts with** what was typed, the buffer resets a
second after the last key, and repeating one character cycles through the options that start with
it. A space belongs to the query while it is being typed, so a label with a space in it is
reachable — and it selects nothing until the buffer is empty again. A character the list took for
its search does not reach the hotkeys of the application around it.

In a `filterable` Select the keys go into the filter instead: typing there is filtering.

## Size

To manage the default control and option size, use the `size` property. Its default size is `m`.

<!--SANDBOX
import {Select} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <Select size="s" placeholder="S Size">
                <Select.Option value="val_1">Value 1</Select.Option>
            </Select>
            <Select size="m" placeholder="M Size">
                <Select.Option value="val_1">Value 1</Select.Option>
            </Select>
            <Select size="l" placeholder="L Size">
                <Select.Option value="val_1">Value 1</Select.Option>
            </Select>
            <Select size="xl" placeholder="XL Size">
                <Select.Option value="val_1">Value 1</Select.Option>
            </Select>
        </>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
<Select size="s" placeholder="S Size">
  <Select.Option value="val_1">Value 1</Select.Option>
</Select>
<Select size="m" placeholder="M Size">
  <Select.Option value="val_1">Value 1</Select.Option>
</Select>
<Select size="l" placeholder="L Size">
  <Select.Option value="val_1">Value 1</Select.Option>
</Select>
<Select size="xl" placeholder="XL Size">
  <Select.Option value="val_1">Value 1</Select.Option>
</Select>
```

<!--/GITHUB_BLOCK-->

## Control width

By default, the control width stretches to match the width of the content of the selected options. You can manage it by using the `width` property:

`'max'`: Stretches to the full width of the parent.

`number`: Applies width in pixels.

<!--SANDBOX
import {Select, SelectProps} from '@gravity-ui/uikit';
import {type CSSProperties} from 'react';

const containerStyle: CSSProperties = {
    width: 150,
    border: '2px dashed gray',
    textAlign: 'center',
};

function SelectExample(props: SelectProps) {
    return (
        <Select {...props}>
            <Select.Option value="val_1">Value 1</Select.Option>
            <Select.Option value="val_2">Value 2</Select.Option>
            <Select.Option value="val_3">Value 3</Select.Option>
            <Select.Option value="val_4">Value 4</Select.Option>
        </Select>
    );
}

export default function () {
    return (
        <>
            <div style={containerStyle}>
                <h4>Default</h4>
                <SelectExample multiple />
            </div>
            <div style={containerStyle}>
                <h4>Max</h4>
                <SelectExample width="max" multiple />
            </div>
            <div style={containerStyle}>
                <h4>In pixels</h4>
                <SelectExample width={110} multiple />
            </div>
        </>
    );
}
SANDBOX-->

## Popup width

You can manage the popup width with the `popupWidth` property. The available values are:

`'fit'`: Apply control width.

`number`: Apply width in pixels.

Points to note about the default behavior:

- The popup width is equal to the width of the widest option, but not wider than `90vw`. This does not apply to a [virtualized](#virtualized-list) `Select`.

- Narrow options are stretched to fit the width of the control.

<!--SANDBOX
import {Box, Select, SelectProps} from '@gravity-ui/uikit';
import {type CSSProperties} from 'react';

const containerStyle: CSSProperties = {
    width: 200,
    border: '2px dashed gray',
    textAlign: 'center',
};

function ShortValueSelect(props: SelectProps) {
    return (
        <Select placeholder="Short value" {...props}>
            <Select.Option value="val_1">Value 1</Select.Option>
            <Select.Option value="val_2">Value 2</Select.Option>
            <Select.Option value="val_3">Value 3</Select.Option>
            <Select.Option value="val_4">Value 4</Select.Option>
        </Select>
    );
}

function LongValueSelect(props: SelectProps) {
    return (
        <Select placeholder="Long value" {...props}>
            <Select.Option value="val_1">Loooooooooooooooooooong Value 1</Select.Option>
            <Select.Option value="val_2">Loooooooooooooooooooong Value 2</Select.Option>
            <Select.Option value="val_3">Loooooooooooooooooooong Value 3</Select.Option>
            <Select.Option value="val_4">Loooooooooooooooooooong Value 4</Select.Option>
        </Select>
    );
}

export default function () {
    return (
        <>
            <div style={containerStyle}>
                <h4>Default</h4>
                <Box marginBlock="spacing-3">
                    <ShortValueSelect />
                </Box>
                <Box marginBlock="spacing-3">
                    <LongValueSelect />
                </Box>
            </div>
            <div style={containerStyle}>
                <h4>Fit</h4>
                <Box marginBlock="spacing-3">
                    <ShortValueSelect popupWidth="fit" />
                </Box>
                <Box marginBlock="spacing-3">
                    <LongValueSelect popupWidth="fit" />
                </Box>
            </div>
            <div style={containerStyle}>
                <h4>In pixels</h4>
                <Box marginBlock="spacing-3">
                    <ShortValueSelect popupWidth={80} />
                </Box>
                <Box marginBlock="spacing-3">
                    <LongValueSelect popupWidth={80} />
                </Box>
            </div>
        </>
    );
}
SANDBOX-->

## Virtualized list

A long list of options is rendered row by row unless you ask for otherwise: every option is a DOM row. To render only the visible ones, wrap the `Select` in `ListVirtualizer` from the `@gravity-ui/uikit/virtualizer` entry point — the wrapper needs no configuration, and the popup keeps working through the portal. A couple of hundred options is where it starts to pay off; above 150 the `Select` says so in a development warning.

The entry point needs `@tanstack/react-virtual`: it is an optional peer dependency of the package and has to be installed alongside it.

```tsx
import {Select} from '@gravity-ui/uikit';
import {ListVirtualizer} from '@gravity-ui/uikit/virtualizer';

<ListVirtualizer>
  <Select options={thousandsOfOptions} />
</ListVirtualizer>;
```

The wrapper does not have to stand next to the `Select`: one wrapper with `minItemsCount` at the root of the app covers every `Select` below it. A `Select` of fewer options renders as if there were no wrapper — every option a DOM row, the popup as wide as the widest option. The `Select` counts all of its options, without the group headers and without the filter, so typing does not switch the list.

```tsx
import {Provider} from '@gravity-ui/uikit';
import {ListVirtualizer} from '@gravity-ui/uikit/virtualizer';

<Provider theme="light">
  <ListVirtualizer minItemsCount={50}>
    <App />
  </ListVirtualizer>
</Provider>;
```

To change the settings for one `Select`, put a second wrapper right around it. It changes only what it is given and takes the rest from the one at the root: `overscan={20}` keeps the threshold, `minItemsCount={0}` virtualizes that `Select` whatever the number of its options, and `minItemsCount={Infinity}` keeps it plain.

```tsx
import {Select} from '@gravity-ui/uikit';
import {ListVirtualizer} from '@gravity-ui/uikit/virtualizer';

// Under the wrapper at the root: this Select is virtualized whatever the number of its options
<ListVirtualizer minItemsCount={0}>
  <Select options={options} />
</ListVirtualizer>;
```

The code of the virtualizer is a chunk of its own, and it is not loaded for the shorter `Select`s. A `Select` that is going to be virtualized starts loading it on mount; a popup opened before it arrives shows its first options until the window takes over, and scrolls to the selected one then.

Things to keep in mind about a virtualized `Select`:

- The popup width no longer gets adjusted to the length of the longest option.

- The minimum width of the popup is equal to the width of the control, or `100px` if the control is shorter.

- The height of a row before it is rendered is taken from [getOptionHeight](#rendering-options-with-different-heights) and the `size` of the `Select`; the `estimateItemSize` of the wrapper is not used, since the type of an option row does not leave the `Select` — passing it writes a warning in development. The `measure` and `overscan` properties of the wrapper work as [described](https://github.com/gravity-ui/uikit/blob/main/src/components/List/README.md#virtualization) for the `List`.

- A popup rendered on the server gets its first options instead of the window — there is no viewport to measure it against — and the window takes over after hydration.

- The wrapper covers the list of this `Select`, the one [renderPopup](#rendering-options-list) puts on the page included. A list inside a row of it, or a `Select` placed in such a row, renders every row of its own instead: the virtualization of a list does not reach what its rows draw.

- Define `getOptionHeight` and `renderOption` outside the component or memoize them: a new function on every render makes the virtualizer start its measurements over and the rows re-render.

<!--SANDBOX
import {Box, Select} from '@gravity-ui/uikit';
import {ListVirtualizer} from '@gravity-ui/uikit/virtualizer';
import {type CSSProperties} from 'react';

const containerStyle: CSSProperties = {
    width: 200,
    border: '2px dashed gray',
    textAlign: 'center',
};

const shortOptions = Array.from({length: 1000}, (_, index) => ({
    value: String(index),
    content: `Value ${index}`,
}));

const longOptions = Array.from({length: 1000}, (_, index) => ({
    value: String(index),
    content: `Loooooooooooooooooooong Value ${index}`,
}));

export default function () {
    return (
        <>
            <div style={containerStyle}>
                <h4>Default</h4>
                <Box marginBlock="spacing-3">
                    <ListVirtualizer>
                        <Select placeholder="Short value" options={shortOptions} />
                    </ListVirtualizer>
                </Box>
                <Box marginBlock="spacing-3">
                    <ListVirtualizer>
                        <Select placeholder="Long value" options={longOptions} />
                    </ListVirtualizer>
                </Box>
            </div>
            <div style={containerStyle}>
                <h4>In pixels</h4>
                <Box marginBlock="spacing-3">
                    <ListVirtualizer>
                        <Select placeholder="Short value" popupWidth={80} options={shortOptions} />
                    </ListVirtualizer>
                </Box>
                <Box marginBlock="spacing-3">
                    <ListVirtualizer>
                        <Select placeholder="Long value" popupWidth={80} options={longOptions} />
                    </ListVirtualizer>
                </Box>
            </div>
        </>
    );
}
SANDBOX-->

## Accessible name

The trigger needs a name: `label`, `aria-label`, `aria-labelledby` or a `<label htmlFor>` pointing at the `id` of the `Select`. `label` names the trigger and stays out of its value; a placeholder is not a name. With `renderControl` the label is not drawn, so name the custom control yourself. The list of options is named the same way as the trigger.

## Mobile sheet

On mobile the options open in a [`Sheet`](../Sheet/README.md) titled with `label` and named like the trigger. The sheet hides the trigger and takes the focus: without a filter it focuses the active option, so a screen reader announces it right away and a hardware keyboard can change the selection; with a filter it focuses itself rather than the input, so the on-screen keyboard stays closed until the user moves to the filter.

Only the list of options scrolls: the title and the filter stay in place. With a custom [renderPopup](#rendering-options-list) the sheet scrolls the whole popup, the title included, as before. To keep a part of it in place, make that part sticky:

```tsx
<Select
  label="Projects"
  filterable
  options={options}
  renderPopup={({renderFilter, renderList}) => (
    <React.Fragment>
      <div className="projects-popup__header">
        {renderFilter()}
        <Text color="secondary">Recent projects first</Text>
      </div>
      {renderList()}
    </React.Fragment>
  )}
/>
```

```css
.projects-popup__header {
  position: sticky;
  inset-block-start: 0;
  z-index: 1;
  background-color: var(--g-sheet-background-color, var(--g-color-base-float));
}
```

## Opening and closing

Like the value, the open state of the popup is either uncontrolled or [controlled](https://react.dev/learn/sharing-state-between-components#controlled-and-uncontrolled-components).

Without `open` the state is uncontrolled: the `Select` keeps it and opens and closes the popup by itself. `defaultOpen` sets the initial state, and `onOpenChange` reports every change.

```tsx
<Select defaultOpen options={options} onOpenChange={(open) => console.log(open)} />
```

With `open` the state is controlled: the popup shows what `open` says. The actions of the user do not change it: they call `onOpenChange` with the requested state, and the popup follows once you update `open`. Pass `open` for the whole life of the component, not only sometimes.

```tsx
function ControlledSelect({options}: {options: SelectOptions}) {
  const [open, setOpen] = React.useState(false);

  return <Select open={open} onOpenChange={setOpen} options={options} />;
}
```

`onOpenChange(open, event?, reason?)` has the signature of [`Popup`](../Popup/README.md#properties): besides the state it gets the event and the reason of the change, typed `SelectOpenChangeReason`:

| Reason            | When                                                                                                              |
| :---------------- | :---------------------------------------------------------------------------------------------------------------- |
| `click`           | A click on the control, or `Enter` or `Space` on it                                                               |
| `list-navigation` | `ArrowDown` or `ArrowUp` on the closed control                                                                    |
| `option-action`   | An option is clicked or applied with `Enter`, the selected one too; only a single `Select` requests closing on it |
| `escape-key`      | `Escape`                                                                                                          |
| `outside-press`   | A press outside the popup or on the backdrop of the mobile sheet                                                  |
| `focus-out`       | The focus leaves the `Select`; not on mobile                                                                      |
| `swipe`           | The mobile sheet is swiped down                                                                                   |
| `navigation`      | The page location changes while the mobile sheet is open, for example on Back                                     |

The visually hidden dismiss controls of the mobile sheet request closing without a reason.

A controlled `Select` can decide on each request by its reason. For example, the popup below stays open after an option is picked and closes on everything else:

```tsx
function KeepOpenSelect({options}: {options: SelectOptions}) {
  const [open, setOpen] = React.useState(false);

  return (
    <Select
      open={open}
      onOpenChange={(nextOpen, _event, reason) => {
        if (reason !== 'option-action') {
          setOpen(nextOpen);
        }
      }}
      options={options}
    />
  );
}
```

## Advanced usage

There are many ways to customize your `Select`.

### Rendering custom control

To render a custom control, use the `renderControl` property.

Hand `ref` to your element and spread `triggerProps` onto it: they open and close the popup, carry the keyboard of the list and the ARIA of the combobox (`role`, `aria-expanded`, `aria-controls`, `aria-activedescendant`). A control that keeps them to itself neither opens nor navigates. `triggerProps` also contains `disabled`. Cast the generic `ref` to a button ref when using `Button`.

<!--SANDBOX
import {Button, Select} from '@gravity-ui/uikit';
import type {Ref} from 'react';

export default function () {
    return (
        <Select
            renderControl={({ref, triggerProps}) => (
                <Button ref={ref as Ref<HTMLButtonElement>} {...triggerProps}>
                    Custom control
                </Button>
            )}
        >
            <Select.Option value="val_1">Value 1</Select.Option>
            <Select.Option value="val_2">Value 2</Select.Option>
            <Select.Option value="val_3">Value 3</Select.Option>
            <Select.Option value="val_4">Value 4</Select.Option>
        </Select>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
import {Button, type SelectProps} from '@gravity-ui/uikit';
import type {Ref} from 'react';

const MyComponent = () => {
  const renderControl: SelectProps['renderControl'] = ({ref, triggerProps}) => {
    // `triggerProps` opens and closes the popup and carries the keyboard of the list along with
    // the ARIA of the combobox — it has to reach the element itself.
    return (
      <Button ref={ref as Ref<HTMLButtonElement>} {...triggerProps}>
        Your control
      </Button>
    );
  };

  return <Select renderControl={renderControl}>/* Your options here */</Select>;
};
```

<!--/GITHUB_BLOCK-->

### Rendering custom filter section

To render a custom filter section, use the `renderFilter` property and set the `filterable` property to `true`.

`inputProps` carries everything the input of a combobox needs: the value, the handlers, the placeholder and the ARIA wiring — `role`, `aria-label`, `aria-controls`, `aria-activedescendant`, `aria-expanded`, `aria-autocomplete`. It also carries `size: 1`, a width hint rather than ARIA: it lets the input shrink to the popup instead of keeping the twenty characters an `input` asks for by default. Without them the filter has no accessible name and names no active option for a screen reader. Spread it onto a plain `input` together with `ref`. A component with an API of its own — `TextInput`, say — takes the props it owns (`value`, `placeholder`, `onChange`, `onKeyDown`) and hands the rest to the element through `controlProps`, which one line of destructuring does; `onKeyDown` must be among them, it carries the whole keyboard of the list.

<!--SANDBOX
import type {SelectProps} from '@gravity-ui/uikit';
import {Button, Flex, Select, TextInput} from '@gravity-ui/uikit';

const renderFilter: SelectProps['renderFilter'] = ({ref, style, inputProps}) => {
    // `TextInput` owns the value, the placeholder and the handlers; everything else belongs to the
    // input element itself and goes through `controlProps` as it is
    const {value, placeholder, onChange, onKeyDown, ...controlProps} = inputProps;

    return (
        <Flex direction="column" gap="spacing-1" style={style}>
            <TextInput
                controlRef={ref}
                controlProps={controlProps}
                value={value}
                placeholder={placeholder}
                onChange={onChange}
                onKeyDown={onKeyDown}
            />
            <Button size="xs">Do smth</Button>
        </Flex>
    );
};

export default function () {
    return (
        <Select placeholder="Custom filter" filterable renderFilter={renderFilter}>
            <Select.Option value="val_1">Value 1</Select.Option>
            <Select.Option value="val_2">Value 2</Select.Option>
            <Select.Option value="val_3">Value 3</Select.Option>
            <Select.Option value="val_4">Value 4</Select.Option>
        </Select>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
import {Button} from '@gravity-ui/uikit';
import type {SelectProps} from '@gravity-ui/uikit';

const MyComponent = () => {
  const renderFilter: SelectProps['renderFilter'] = (props) => {
    // `inputProps` carries the value, the handlers and the combobox wiring of the input
    const {ref, inputProps} = props;

    return (
      <div>
        <input ref={ref} {...inputProps} />
        <Button>Do smth</Button>
      </div>
    );
  };

  return (
    <Select filterable={true} renderFilter={renderFilter}>
      /* Your options here */
    </Select>
  );
};
```

<!--/GITHUB_BLOCK-->

### Rendering custom options

To render custom options, use the `renderOption` property. It is called with the option and with the
state of its row: `isItemActive`, whether the row is the active one (the one `Enter` applies);
`selected`, whether the option is selected; and `itemHeight`, the height the row comes out as — the
one [getOptionHeight](#rendering-options-with-different-heights) returned or the minimum of the
[size](#size). The row itself shows the selection beside whatever this renders: a
check mark in a [multiple](#selecting-multiple-options) `Select` and a highlight in a single one.
An option that draws its own indication — a `Radio` or a `Checkbox` from `selected` — turns that
off with `selectionStyle="none"`; without one of its own the selection becomes invisible. Such a
control is decoration — the row selects the option, and an interactive element is not allowed
inside it: wrap the control in an element with `inert` (`inert=""` before React 19) and keep the
text of the option outside it.

`renderOptionGroup` is the same for the header of a group: the group and `{isItemActive, itemHeight}`.

<!--SANDBOX
import type {SelectProps} from '@gravity-ui/uikit';
import {Select} from '@gravity-ui/uikit';

const renderOption: SelectProps['renderOption'] = (option) => {
    return <div style={{color: option.data.color}}>{option.children}</div>;
};

export default function () {
    return (
        <Select placeholder="Custom options" renderOption={renderOption}>
            <Select.Option value="val_1" data={{color: '#8FE1A1'}}>
                Value 1
            </Select.Option>
            <Select.Option value="val_2" data={{color: '#38C0A8'}}>
                Value 2
            </Select.Option>
            <Select.Option value="val_3" data={{color: '#3A7AC3'}}>
                Value 3
            </Select.Option>
            <Select.Option value="val_4" data={{color: '#534581'}}>
                Value 4
            </Select.Option>
        </Select>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
import type {SelectProps} from '@gravity-ui/uikit';

const MyComponent = () => {
  const renderOption: SelectProps['renderOption'] = (option) => {
    return <div style={{color: option.data.color}}>{option.children}</div>;
  };

  return (
    <Select renderOption={renderOption}>
      <Select.Option value="val_1" data={{color: '#8FE1A1'}}>
        Value 1
      </Select.Option>
      <Select.Option value="val_2" data={{color: '#38C0A8'}}>
        Value 2
      </Select.Option>
      <Select.Option value="val_3" data={{color: '#3A7AC3'}}>
        Value 3
      </Select.Option>
      <Select.Option value="val_4" data={{color: '#534581'}}>
        Value 4
      </Select.Option>
    </Select>
  );
};
```

<!--/GITHUB_BLOCK-->

### Rendering custom selected options

To render the selection in the control, use the `renderSelectedOptions` property. It is called with
all the selected options in the order of `value` — an array of one in a single select — and only
when there is a value. A value without an option comes as `{value}`, without `content`. Give the
returned elements keys when they hold state. The label, placeholder, counter and clear button stay
with the `Select`. Without the property the control shows the texts of the options joined with `, `.

<!--SANDBOX
import type {SelectProps} from '@gravity-ui/uikit';
import {Select} from '@gravity-ui/uikit';

const options = [
    {value: 'bug', content: 'Bug'},
    {value: 'task', content: 'Task'},
    {value: 'epic', content: 'Epic'},
];

const renderSelectedOptions: SelectProps['renderSelectedOptions'] = (selected) =>
    selected.length === options.length
        ? 'All ticket types'
        : selected.map((option) => option.content ?? option.value).join(' and ');

export default function () {
    return (
        <Select
            multiple
            placeholder="Ticket types"
            options={options}
            renderSelectedOptions={renderSelectedOptions}
        />
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
import type {SelectProps} from '@gravity-ui/uikit';

const options = [
  {value: 'bug', content: 'Bug'},
  {value: 'task', content: 'Task'},
  {value: 'epic', content: 'Epic'},
];

const renderSelectedOptions: SelectProps['renderSelectedOptions'] = (selected) =>
  selected.length === options.length
    ? 'All ticket types'
    : selected.map((option) => option.content ?? option.value).join(' and ');

<Select multiple options={options} renderSelectedOptions={renderSelectedOptions} />;
```

<!--/GITHUB_BLOCK-->

### Rendering options with different heights

A row is as tall as its content, and no shorter than the minimum of its `size` (24, 28, 36 and 44 pixels, as the control of the same size; on mobile every row takes the 44 of `xl`) — unless you set the height yourself. If you need to render options with different heights, you can use the `option.data` property. It will store information about what height you need to set for the options, as well as the `getOptionHeight` property to set this value: the number it returns becomes the height of the row and the estimate the [virtualizer](#virtualized-list) positions the rows with.

<!--SANDBOX
import type {SelectProps} from '@gravity-ui/uikit';
import {Select} from '@gravity-ui/uikit';

const getOptionHeight: SelectProps['getOptionHeight'] = (option) => option.data.height;

export default function () {
    return (
        <Select placeholder="Different heights" getOptionHeight={getOptionHeight}>
            <Select.Option value="val_1" data={{height: 20}}>
                Value 1
            </Select.Option>
            <Select.Option value="val_2" data={{height: 40}}>
                Value 2
            </Select.Option>
            <Select.Option value="val_3" data={{height: 60}}>
                Value 3
            </Select.Option>
            <Select.Option value="val_4" data={{height: 80}}>
                Value 4
            </Select.Option>
        </Select>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
import type {SelectProps} from '@gravity-ui/uikit';

const MyComponent = () => {
  const getOptionHeight: SelectProps['getOptionHeight'] = (option) => option.data.height;

  return (
    <Select getOptionHeight={getOptionHeight}>
      <Select.Option value="val_1" data={{height: 20}}>
        Value 1
      </Select.Option>
      <Select.Option value="val_2" data={{height: 40}}>
        Value 2
      </Select.Option>
      <Select.Option value="val_3" data={{height: 60}}>
        Value 3
      </Select.Option>
      <Select.Option value="val_4" data={{height: 80}}>
        Value 4
      </Select.Option>
    </Select>
  );
};
```

<!--/GITHUB_BLOCK-->

### Rendering custom counter

To render a custom counter, use the `renderCounter` property. The counter is only displayed when multiple selection is enabled (`multiple={true}`) and `hasCounter={true}`.

<!--SANDBOX
import type {SelectProps} from '@gravity-ui/uikit';
import {Select} from '@gravity-ui/uikit';

const renderCounter: SelectProps['renderCounter'] = (_, {count, disabled}) => {
    if (count === 0) {
        return null;
    }

    if (count >= 2) {
        return (
            <div
                style={{
                    padding: '0 8px',
                    color: disabled ? '#999' : '#027bf3',
                    fontWeight: 'bold',
                }}
            >
                +{count}
            </div>
        );
    }

    return count;
};

export default function () {
    return (
        <Select multiple hasCounter renderCounter={renderCounter}>
            <Select.Option value="val_1">Value 1</Select.Option>
            <Select.Option value="val_2">Value 2</Select.Option>
            <Select.Option value="val_3">Value 3</Select.Option>
            <Select.Option value="val_4">Value 4</Select.Option>
        </Select>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
import type {SelectProps} from '@gravity-ui/uikit';

const MyComponent = () => {
  const renderCounter: SelectProps['renderCounter'] = (_, {count, disabled}) => {
    if (count === 0) {
      return null;
    }
    if (count >= 2) {
      return (
        <div
          style={{
            padding: '0 8px',
            color: disabled ? '#999' : '#027bf3',
            fontWeight: 'bold',
          }}
        >
          +{count}
        </div>
      );
    }
    return count;
  };

  return (
    <Select multiple={true} hasCounter={true} renderCounter={renderCounter}>
      <Select.Option value="val_1">Value 1</Select.Option>
      <Select.Option value="val_2">Value 2</Select.Option>
      <Select.Option value="val_3">Value 3</Select.Option>
      <Select.Option value="val_4">Value 4</Select.Option>
    </Select>
  );
};
```

<!--/GITHUB_BLOCK-->

### Rendering options list

The `renderPopup` property allows you to control the content of the options list: change the order of standard elements (filter, list), hide them, or add custom elements between, before, or after them.

<!--SANDBOX
import type {SelectProps} from '@gravity-ui/uikit';
import {Select} from '@gravity-ui/uikit';

const renderPopup: SelectProps['renderPopup'] = ({renderList, renderFilter}) => {
    return (
        <>
            {renderFilter()}
            <div style={{width: '100%', height: 20, backgroundColor: 'tomato'}} />
            {renderList()}
        </>
    );
};

export default function () {
    return (
        <Select filterable placeholder="Custom popup" renderPopup={renderPopup}>
            <Select.Option value="val_1" data={{color: '#8FE1A1'}}>
                Value 1
            </Select.Option>
            <Select.Option value="val_2" data={{color: '#38C0A8'}}>
                Value 2
            </Select.Option>
            <Select.Option value="val_3" data={{color: '#3A7AC3'}}>
                Value 3
            </Select.Option>
            <Select.Option value="val_4" data={{color: '#534581'}}>
                Value 4
            </Select.Option>
        </Select>
    );
}
SANDBOX-->

<!--GITHUB_BLOCK-->

```tsx
import type {SelectProps} from '@gravity-ui/uikit';

const renderPopup: SelectProps['renderPopup'] = ({renderList, renderFilter}) => {
  return (
    <React.Fragment>
      {renderFilter()}
      <div className="CustomElement" />
      {renderList()}
    </React.Fragment>
  );
};

const MyComponent = () => {
  return (
    <Select filterable renderPopup={renderPopup}>
      <Select.Option value="val_1" data={{color: '#8FE1A1'}}>
        Value 1
      </Select.Option>
      <Select.Option value="val_2" data={{color: '#38C0A8'}}>
        Value 2
      </Select.Option>
      <Select.Option value="val_3" data={{color: '#3A7AC3'}}>
        Value 3
      </Select.Option>
      <Select.Option value="val_4" data={{color: '#534581'}}>
        Value 4
      </Select.Option>
    </Select>
  );
};
```

<!--/GITHUB_BLOCK-->

### Error

This `Select` state is for incorrect user input. To change the `Select` appearance, use the `validationState` property with the `"invalid"` value. Optionally, you can provide an error message through the `errorMessage` property. By default, the message text is rendered outside the component.
You can change this with the `errorPlacement` property.

<!--SANDBOX
import {Select} from '@gravity-ui/uikit';

export default function () {
    return (
        <>
            <Select placeholder="Placeholder" errorMessage="Error message" validationState="invalid">
                <Select.Option value="val_1">Value 1</Select.Option>
                <Select.Option value="val_2">Value 2</Select.Option>
                <Select.Option value="val_3">Value 3</Select.Option>
                <Select.Option value="val_4">Value 4</Select.Option>
            </Select>
            <Select
                placeholder="Placeholder"
                errorPlacement="inside"
                errorMessage="Error message"
                validationState="invalid"
            >
                <Select.Option value="val_1">Value 1</Select.Option>
                <Select.Option value="val_2">Value 2</Select.Option>
                <Select.Option value="val_3">Value 3</Select.Option>
                <Select.Option value="val_4">Value 4</Select.Option>
            </Select>
        </>
    );
}
SANDBOX-->

## Properties

| Name                                                         | Description                                                                                                                      | Type                                     | Default                                                  |
| :----------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------- | :------------------------------------------------------- |
| className                                                    | Control className                                                                                                                | `string`                                 |                                                          |
| defaultOpen                                                  | Initial open state of the popup in case of using an uncontrolled state                                                           | `boolean`                                | `false`                                                  |
| defaultValue                                                 | Default values that represent selected options in case of using an uncontrolled state                                            | `V[]`                                    |                                                          |
| disabled                                                     | Shows that the user cannot work with the control                                                                                 | `boolean`                                | `false`                                                  |
| [filterable](#filtering-options)                             | Shows that select popup has a filter section                                                                                     | `boolean`                                | `false`                                                  |
| filterOption                                                 | Used to compare option with filter                                                                                               | `function`                               |                                                          |
| filterPlaceholder                                            | Default filter input placeholder text                                                                                            | `string`                                 |                                                          |
| [getOptionText](#the-text-of-an-option)                      | The text of an option: the trigger, the filter and the search by the first letters use it                                        | `function`                               | string content, otherwise the value                      |
| [getValueKey](#non-string-values)                            | The string key of a value: the id of its row, the form field, the equality of values                                             | `(value: V) => string`                   | the string itself, `String()` for another primitive      |
| [getOptionHeight](#rendering-options-with-different-heights) | Used to set height of customized user options                                                                                    | `function`                               |                                                          |
| getOptionGroupHeight                                         | Used to set height of customized user option group                                                                               | `function`                               |                                                          |
| hasClear                                                     | Enables displaying icon for clearing selected options                                                                            | `boolean`                                | `false`                                                  |
| id                                                           | `id` HTML attribute                                                                                                              | `string`                                 |                                                          |
| label                                                        | Control label; on mobile also the title of the sheet                                                                             | `string`                                 |                                                          |
| loading                                                      | Adds the loading item to the end of the option list. Works like a persistent loading indicator while the options list is empty.  | `boolean`                                |                                                          |
| [multiple](#selecting-multiple-options)                      | Shows whether multiple options can be selected in the list                                                                       | `boolean`                                | `false`                                                  |
| name                                                         | Name of the control                                                                                                              | `string`                                 |                                                          |
| onBlur                                                       | Handler that is called when the element loses focus.                                                                             | `function`                               |                                                          |
| filter                                                       | Controlled filter value                                                                                                          | `string`                                 | `''`                                                     |
| onFilterChange                                               | Fires every time after changing the filter                                                                                       | `function`                               |                                                          |
| onFocus                                                      | Handler that is called when the element gets focus                                                                               | `function`                               |                                                          |
| onLoadMore                                                   | Fires when the loading indicator gets visible                                                                                    | `function`                               |                                                          |
| [onOpenChange](#opening-and-closing)                         | Fires when the popup opens or closes, with the event and the reason                                                              | `function`                               |                                                          |
| onUpdate                                                     | Fires when an alteration to the `Select` value is committed by the user                                                          | `function`                               |                                                          |
| [open](#opening-and-closing)                                 | Controlled open state of the popup                                                                                               | `boolean`                                |                                                          |
| [options](#options)                                          | Options to select                                                                                                                | `SelectOptions`                          |                                                          |
| pin                                                          | Control border view                                                                                                              | `string`                                 | `'round-round'`                                          |
| placeholder                                                  | Placeholder text                                                                                                                 | `string`                                 |                                                          |
| popupClassName                                               | Popup with the option list `className`                                                                                           | `string`                                 |                                                          |
| popupPlacement                                               | Popup placement                                                                                                                  | `PopupPlacement` `Array<PopupPlacement>` | `['bottom-start', 'bottom-end', 'top-start', 'top-end']` |
| [popupWidth](#popup-width)                                   | Popup width                                                                                                                      | `number \| 'fit'`                        |                                                          |
| sheetClassName                                               | Sheet's `className`                                                                                                              | `string`                                 |                                                          |
| qa                                                           | Test id attribute (`data-qa`)                                                                                                    | `string`                                 |                                                          |
| [renderControl](#rendering-custom-control)                   | Used to render user control                                                                                                      | `function`                               |                                                          |
| [renderCounter](#rendering-custom-counter)                   | Used to render user counter. Works only with [hasCounter](#counter).                                                             | `function`                               |                                                          |
| renderEmptyOptions                                           | Used to render a node for an empty option list                                                                                   | `function`                               |                                                          |
| [renderFilter](#rendering-custom-filter-section)             | Used to render user filter section                                                                                               | `function`                               |                                                          |
| [renderOption](#rendering-custom-options)                    | Used to render user options                                                                                                      | `function`                               |                                                          |
| renderOptionGroup                                            | Used to render user option groups                                                                                                | `function`                               |                                                          |
| [renderSelectedOptions](#rendering-custom-selected-options)  | Used to render the selection in the control                                                                                      | `function`                               |                                                          |
| [renderPopup](#rendering-options-list)                       | Used to render options list content                                                                                              | `function`                               |                                                          |
| [selectionStyle](#rendering-custom-options)                  | How a row shows that its option is selected: the check mark or highlight (`auto`) or nothing (`none`)                            | `'auto' \| 'none'`                       | `'auto'`                                                 |
| [size](#size)                                                | Control / options size                                                                                                           | `string`                                 | `'m'`                                                    |
| value                                                        | Values that represent selected options                                                                                           | `V[]`                                    |                                                          |
| view                                                         | Control view                                                                                                                     | `string`                                 | `'normal'`                                               |
| [width](#control-width)                                      | Control width                                                                                                                    | `string \| number`                       | `undefined`                                              |
| errorMessage                                                 | Error text                                                                                                                       | `string`                                 |                                                          |
| errorPlacement                                               | Error position                                                                                                                   | `outside` `inside`                       | `outside`                                                |
| validationState                                              | Validation state                                                                                                                 | `"invalid"`                              |                                                          |
| [hasCounter](#counter)                                       | Shows the selected option count. The counter appears only when the [multiple](#selecting-multiple-options) selection is enabled. | `boolean`                                |                                                          |

## CSS API

The class names of the markup are not a public contract — the rows of the popup are rendered by the
list and its row view, and their markup changes with the kit. What is supported:

- the variables below;
- the look of a row, through the `--g-list-item-view-*` variables of the
  [row view](../ListItemView/README.md#css-api): its colours, and its height, padding and radius,
  which otherwise follow the [size](#size) of the `Select`. Set them on `popupClassName` or
  `sheetClassName` — for example `--g-list-item-view-min-height: 48px` for taller rows on mobile.
  The estimate of the [virtualizer](#virtualized-list) and the `itemHeight` of `renderOption` still
  come from the size: when the exact number matters, use `getOptionHeight`;
- the content of a row, through `renderOption`, `renderOptionGroup` and `renderSelectedOptions`.

| Name                             | Description                                   |
| :------------------------------- | :-------------------------------------------- |
| `--g-select-focus-outline-color` | Outline color if focused (missing by default) |
