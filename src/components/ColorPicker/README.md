# ColorPicker

The `ColorPicker` component allows users to select colors using an interactive color picker interface with HEX/RGB/HSB input modes and optional alpha channel support.

The picker displays a color swatch that opens a popup with:

- Saturation and brightness selector
- Hue slider
- Alpha slider (when enabled)
- Color input fields (HEX, RGB, or HSB modes)

## Basic usage

```jsx
import {ColorPicker} from '@gravity-ui/uikit';

function BasicColorPicker() {
  const [color, setColor] = React.useState('#ff0000');

  return <ColorPicker value={color} onUpdate={(newColor) => setColor(newColor)} />;
}
```

## With alpha channel

The ColorPicker supports alpha transparency when `withAlpha` is enabled. This adds a transparency slider and switches to HEXA/RGBA/HSBA color formats:

```jsx
import {ColorPicker} from '@gravity-ui/uikit';

function ColorPickerWithAlpha() {
  const [color, setColor] = React.useState('#ff0000ff');

  return <ColorPicker value={color} onUpdate={(newColor) => setColor(newColor)} withAlpha={true} />;
}
```

## Compact mode

For space-constrained layouts, you can render only the color swatch without displaying the color value text:

```jsx
import {ColorPicker} from '@gravity-ui/uikit';

function CompactColorPicker() {
  return (
    <ColorPicker
      defaultValue="#00ff00"
      compact={true}
      onUpdate={(newColor) => console.log('New color:', newColor)}
    />
  );
}
```

## Controlled and uncontrolled states

The ColorPicker supports both controlled and uncontrolled usage patterns:

```jsx
// Uncontrolled
<ColorPicker
  defaultValue="#ffbe5c"
  onUpdate={(color) => console.log('Color changed:', color)}
/>

// Controlled
<ColorPicker
  value={color}
  onUpdate={setColor}
/>
```

You can also control the open state of the picker popup:

```jsx
// Controlled open state
<ColorPicker value={color} open={isOpen} onOpenChange={setIsOpen} onUpdate={setColor} />
```

## Properties

| Name            | Description                                                                    |           Type            |                                      Default                                       |
| :-------------- | :----------------------------------------------------------------------------- | :-----------------------: | :--------------------------------------------------------------------------------: |
| size            | The `ColorPicker` size                                                         | `"s"` `"m"` `"l"` `"xl"`  |                                       `"m"`                                        |
| value           | Color value for controlled state (HEX or HEXA string)                          |         `string`          |                                                                                    |
| defaultValue    | Default color value for uncontrolled state                                     |         `string`          |                                    `"#000000"`                                     |
| onUpdate        | Callback when user updates the color. Receives a HEX(A) string.                | `(value: string) => void` |                                                                                    |
| popupPlacement  | Placement of the popup                                                         |     `PopupPlacement`      | `['bottom-start', 'bottom-end', 'left-start', 'left-end', 'top-start', 'top-end']` |
| open            | Controlled state for popup open/close                                          |         `boolean`         |                                                                                    |
| defaultOpen     | Default state for popup open/close                                             |         `boolean`         |                                      `false`                                       |
| onOpenChange    | Callback for popup open/close state change                                     | `(open: boolean) => void` |                                                                                    |
| withAlpha       | Enables alpha channel support for HEXA/RGBA/HSBA modes and transparency slider |         `boolean`         |                                      `false`                                       |
| compact         | Renders only the picker button without displaying the color value text         |         `boolean`         |                                      `false`                                       |
| className       | CSS class name of the main control's root element                              |         `string`          |                                                                                    |
| style           | Inline styles of the main control's root element                               |   `React.CSSProperties`   |                                                                                    |
| qa              | Test identifier (`data-qa`) of the main control's root element                 |         `string`          |                                                                                    |
| aria-label      | Accessible name of the swatch button that opens the popup                      |         `string`          |                              Localized “Choose color”                              |
| aria-labelledby | IDs of elements that label the swatch button that opens the popup              |         `string`          |                                                                                    |

## Color formats

The ColorPicker always returns color values in HEX format:

- When `withAlpha={false}`: Returns 6-digit HEX (e.g., `#ff0000`)
- When `withAlpha={true}`: Returns 8-digit HEXA (e.g., `#ff0000ff`)

Inside the picker popup, users can switch between HEX, RGB, and HSB input modes to enter colors in their preferred format.

RGB and HSB channels use [NumberInput](../NumberInput/README.md): RGB values range from 0 to 255, H from 0 to 360 degrees, and S/B/A from 0 to 100%. The up/down arrow keys change values by 1, or by 10 with Shift.

The popup width stays the same when switching formats with the same `withAlpha` setting.
