<!--GITHUB_BLOCK-->

# Sheet

<!--/GITHUB_BLOCK-->

`Sheet` is a component designed for using in the mobile context as an information or interactive element. You can place content of any size in it, since the internal scrolling and dynamic resizing are supported.

```tsx
import {Sheet} from '@gravity-ui/uikit';
```

On mobile devices, you can move a `Sheet` by pulling its main part or the swipe area. To close it, swipe down, tap the area outside the `Sheet` or press `Escape`.

## Usage

```tsx
import React from 'react';
import {Button, Sheet} from '@gravity-ui/uikit';

const SheetExample = () => {
  const [open, setOpen] = React.useState(false);

  return (
    <React.Fragment>
      <Button onClick={() => setOpen(true)}>Open Sheet</Button>
      <Sheet open={open} onOpenChange={setOpen} title="Content Sheet">
        Content
      </Sheet>
    </React.Fragment>
  );
};
```

## Keep part of the content in place

The sheet scrolls its content as a whole. To keep the title and the controls above a long list in
place while the list scrolls, lay the content out as a flex column with `contentClassName` and give
the list a scroll of its own. Everything above the list stays visible, and a swipe down on it moves
the sheet. A swipe down on a scrolled list scrolls it back to the top first, and only then moves
the sheet.

```tsx
<Sheet open={open} onOpenChange={setOpen} title="Projects" contentClassName="projects-sheet">
  <TextInput placeholder="Search" />
  <div className="projects-sheet__list">{/* A long list */}</div>
</Sheet>
```

```css
.projects-sheet {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.projects-sheet__list {
  min-height: 0;
  overflow: auto;
}
```

The height of the sheet follows the content: a short list makes the sheet shorter. An element
with `overflow` other than `visible` can shrink in this layout as the list does; give it
`flex-shrink: 0` to keep its size.

To scroll the whole content instead, make the part that stays `position: sticky`. The title
scrolls away, and that part stays at the top edge of the sheet:

```tsx
<Sheet open={open} onOpenChange={setOpen} title="Projects">
  <div className="projects-sheet__header">
    <TextInput placeholder="Search" />
  </div>
  {/* A long list */}
</Sheet>
```

```css
.projects-sheet__header {
  position: sticky;
  inset-block-start: 0;
  z-index: 1;
  background-color: var(--g-sheet-background-color, var(--g-color-base-float));
}
```

## Focus and keyboard access

By default, opening a sheet focuses the sheet itself, keeps keyboard focus inside the sheet, and
hides the background from assistive technology. Focusing the sheet rather than its first control
keeps a text field from opening the on-screen keyboard. Focus returns to the element that opened
the sheet after it closes.

Use `initialFocus` to focus a control instead and `returnFocus` to customize or disable focus
restoration.

Screen readers can activate visually hidden dismiss buttons. Tab skips these buttons. Activating
one calls `onOpenChange(false, event)` without a reason. A controlled sheet stays open until the
parent updates `open`. Use `disableVisuallyHiddenDismiss` to remove the hidden buttons when you
provide your own accessible close button.

If you set `disableOutsideClick` or the sheet can cover the entire viewport
(`maxContentHeightCoefficient={1}`), include a visible close button in the sheet so users can
close it with a single tap or click. If you set `disableEscapeKeyDown`, make sure users can
reach that button with Tab.

Name the sheet with `title`, `aria-label` or `aria-labelledby`: a screen reader announces the name when
the sheet takes focus, and without it only the role is announced.

Sheets can be nested or opened one after another. Escape closes only the topmost sheet, and focus
returns to the element that opened it. A sheet rendered inside a `Modal` or another floating
element handles Escape first, so the next Escape closes its parent.

## Properties

| Name                         | Description                                                                                                                                                                                                                                                                                                                                                                                                                    |                           Type                           |     Default     |
| :--------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------: | :-------------: |
| allowHideOnContentScroll     | Enables the behavior of closing the sheet window by swiping down on the content if it has no scroll or is scrolled to its top: the sheet itself and every scrolling element between the sheet and the finger.                                                                                                                                                                                                                  |                        `boolean`                         |     `true`      |
| alwaysFullHeight             | `Sheet` height will always have the maximum value                                                                                                                                                                                                                                                                                                                                                                              |                        `boolean`                         |   `undefined`   |
| aria-describedby             | `aria-describedby` for the `Sheet` dialog                                                                                                                                                                                                                                                                                                                                                                                      |                         `string`                         |                 |
| aria-details                 | `aria-details` for the `Sheet` dialog                                                                                                                                                                                                                                                                                                                                                                                          |                         `string`                         |                 |
| aria-label                   | Accessible name of the `Sheet` dialog. Defaults to `title`                                                                                                                                                                                                                                                                                                                                                                     |                         `string`                         |                 |
| aria-labelledby              | ID of the element that names the `Sheet` dialog                                                                                                                                                                                                                                                                                                                                                                                |                         `string`                         |                 |
| className                    | `class` HTML attribute                                                                                                                                                                                                                                                                                                                                                                                                         |                         `string`                         |   `undefined`   |
| container                    | DOM element to which component is mounted via `Portal`                                                                                                                                                                                                                                                                                                                                                                         |                      `HTMLElement`                       | `document.body` |
| contentClassName             | `class` HTML attribute for the sheet content.                                                                                                                                                                                                                                                                                                                                                                                  |                         `string`                         |   `undefined`   |
| defaultOpen                  | Opens the sheet on mount when `open` is not passed. To reopen a closed sheet, control it with `open`.                                                                                                                                                                                                                                                                                                                          |                        `boolean`                         |     `false`     |
| disableEscapeKeyDown         | Disables closing the sheet on Escape.                                                                                                                                                                                                                                                                                                                                                                                          |                        `boolean`                         |     `false`     |
| disableOutsideClick          | Disables closing the sheet by clicking the veil.                                                                                                                                                                                                                                                                                                                                                                               |                        `boolean`                         |     `false`     |
| disablePortal                | Disables using `Portal`                                                                                                                                                                                                                                                                                                                                                                                                        |                        `boolean`                         |     `false`     |
| disableVisuallyHiddenDismiss | Removes the visually hidden dismiss buttons.                                                                                                                                                                                                                                                                                                                                                                                   |                        `boolean`                         |     `false`     |
| hideTopBar                   | Hides the top bar with the resize handle.                                                                                                                                                                                                                                                                                                                                                                                      |                        `boolean`                         |                 |
| id                           | Sheet ID used as hash in a URL. Make sure to specify multiple `id` values if there can be more than one sheet on a page.                                                                                                                                                                                                                                                                                                       |                         `string`                         |     `sheet`     |
| initialFocus                 | Index of the tabbable element or ref to focus on open. The sheet itself by default.                                                                                                                                                                                                                                                                                                                                            | `number \| React.MutableRefObject<HTMLElement \| null>`  |                 |
| keepMounted                  | `Sheet` will not be removed from the DOM upon hiding                                                                                                                                                                                                                                                                                                                                                                           |                        `boolean`                         |     `false`     |
| maxContentHeightCoefficient  | Coefficient that determines the maximum height of the `Sheet` relative to the height of the viewport (range 0-1)                                                                                                                                                                                                                                                                                                               |                         `number`                         |      `0.9`      |
| onOpenChange                 | Callback `(open: boolean, event?: Event, reason?: SheetOpenChangeReason) => void`, as in [`Popup.onOpenChange`](../Popup/README.md#properties).<br>Dismissal requests `open=false` with reason `escape-key`, `outside-press`, `swipe`, or `navigation`; the visually hidden dismiss controls request it without a reason. A controlled sheet closes once the parent sets `open` to `false`; an uncontrolled one closes itself. |                        `function`                        |   `undefined`   |
| onTransitionIn               | Called when the opening transition starts.                                                                                                                                                                                                                                                                                                                                                                                     |                       `() => void`                       |   `undefined`   |
| onTransitionInComplete       | Called when the opening transition completes.                                                                                                                                                                                                                                                                                                                                                                                  |                       `() => void`                       |   `undefined`   |
| onTransitionOut              | Called when the closing transition starts.                                                                                                                                                                                                                                                                                                                                                                                     |                       `() => void`                       |   `undefined`   |
| onTransitionOutComplete      | Called when the closing transition completes, including immediate dismissal after a full-height swipe.                                                                                                                                                                                                                                                                                                                         |                       `() => void`                       |   `undefined`   |
| open                         | Controlled open state. Without it the sheet closes itself on dismissal and `onOpenChange` only reports the change.                                                                                                                                                                                                                                                                                                             |                        `boolean`                         |   `undefined`   |
| returnFocus                  | Element to return focus to, or `false` to disable it.                                                                                                                                                                                                                                                                                                                                                                          | `boolean \| React.MutableRefObject<HTMLElement \| null>` |     `true`      |
| swipeAreaClassName           | `class` HTML attribute for the swipe area.                                                                                                                                                                                                                                                                                                                                                                                     |                         `string`                         |   `undefined`   |
| title                        | Sheet window title.                                                                                                                                                                                                                                                                                                                                                                                                            |                         `string`                         |   `undefined`   |

A touch that starts on a drag handle — an element with `draggable="true"` or a handle of `@hello-pangea/dnd` — is left to the drag and does not swipe the sheet.

## CSS API

| Name                         | Description                                                                                                                                                            |
| :--------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--g-sheet-content-padding`  | Content padding. The default value automatically includes `env(safe-area-inset-bottom)` for the bottom and `max(10px, env(safe-area-inset-left/right))` for the sides. |
| `--g-sheet-background-color` | Background color                                                                                                                                                       |
