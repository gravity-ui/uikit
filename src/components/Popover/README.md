<!--GITHUB_BLOCK-->

# Popover

<!--/GITHUB_BLOCK-->

`Popover` shows floating, optionally interactive content (text, links, or buttons) anchored to a child element and opened on hover or click. It wraps [`Popup`](../Popup/README.md) and handles interactions with the trigger element.

```tsx
import {Popover} from '@gravity-ui/uikit';
```

Migrating from the legacy `Popover`? See the [migration guide](https://github.com/gravity-ui/uikit/blob/main/docs/migration-from-legacy-popover.md).

## Usage

Wrap an HTML element or a component that accepts a ref, DOM event handlers and ARIA attributes, such as `Button`, in `Popover`. Pass the floating content to the `content` prop.

```jsx
import {Button, Popover} from '@gravity-ui/uikit';

<Popover content="Content">
  <Button>Click or hover me</Button>
</Popover>;
```

## Properties

| Name                         | Description                                                                                                   |                                Type                                 |     Default     |
| :--------------------------- | :------------------------------------------------------------------------------------------------------------ | :-----------------------------------------------------------------: | :-------------: |
| children                     | Trigger element or a render function that receives the trigger props and ref and returns the element          |                  `React.ReactElement` or function                   |                 |
| className                    | HTML `class` attribute for root node                                                                          |                              `string`                               |                 |
| closeDelay                   | Delay in milliseconds before closing when the pointer leaves                                                  |                              `number`                               |      `250`      |
| container                    | DOM element to which component is mounted via `Portal`                                                        |                            `HTMLElement`                            | `document.body` |
| content                      | Any content to render inside the `Popover`                                                                    |                          `React.ReactNode`                          |                 |
| disablePortal                | Disables using `Portal`                                                                                       |                              `boolean`                              |     `false`     |
| disableVisuallyHiddenDismiss | Disables the visually hidden dismiss buttons for screen reader users                                          |                              `boolean`                              |    `!modal`     |
| disabled                     | Do not open on any event                                                                                      |                              `boolean`                              |     `false`     |
| enableSafePolygon            | Use dynamic polygon area when moving the pointer from trigger to `Popover` content to prevent it from closing |                              `boolean`                              |     `false`     |
| hasArrow                     | Render an arrow pointing to the trigger                                                                       |                              `boolean`                              |     `false`     |
| initialFocus                 | Element to focus when the popover opens, or its index in the tab order                                        |                  `number` `React.Ref<HTMLElement>`                  |                 |
| keepMounted                  | `Popover` will not be removed from the DOM upon hiding                                                        |                              `boolean`                              |     `false`     |
| modal                        | Enables focus trapping behaviour                                                                              |                              `boolean`                              |     `false`     |
| offset                       | `Floating UI` offset value                                                                                    |                            `PopupOffset`                            |       `4`       |
| onOpenChange                 | Function that is called when the `open` state changes                                                         |                             `Function`                              |                 |
| open                         | Manually control the `open` state                                                                             |                              `boolean`                              |                 |
| openDelay                    | Delay in milliseconds before opening on hover                                                                 |                              `number`                               |      `500`      |
| placement                    | `Floating UI` placement                                                                                       | `Placement` `Array<Placement>` `"auto"` `"auto-start"` `"auto-end"` |                 |
| qa                           | Test attribute (`data-qa`)                                                                                    |                              `string`                               |                 |
| rest                         | How long the pointer must remain still before the popover opens, in milliseconds                              |                              `number`                               |       `0`       |
| returnFocus                  | Whether to restore focus when the popover closes, or a ref to the element to focus                            |                 `boolean` `React.Ref<HTMLElement>`                  |     `true`      |
| strategy                     | `Floating UI` positioning strategy                                                                            |                       `"absolute"` `"fixed"`                        |  `"absolute"`   |
| style                        | Inline styles for the root element                                                                            |                        `React.CSSProperties`                        |                 |
| toggle                       | Whether to toggle the `open` state with repeated clicks                                                       |                              `boolean`                              |     `true`      |
| trigger                      | Which event should open the `Popover`. Default `all` value refers to both `hover` and `click`                 |                          `"all"` `"click"`                          |     `"all"`     |
| zIndex                       | CSS `z-index` of the floating element                                                                         |                              `number`                               |     `1000`      |
