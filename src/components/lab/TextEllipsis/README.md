<!--GITHUB_BLOCK-->

# unstable_TextEllipsis

<!--/GITHUB_BLOCK-->

`TextEllipsis` shows a string on one line and replaces what does not fit with an ellipsis at the
start, in the center or at the end of the string.

```tsx
import {unstable_TextEllipsis as TextEllipsis} from '@gravity-ui/uikit/unstable';
```

The visible string is computed in JavaScript, the ellipsis included, so it sits flush with the edge
it is aligned to, in left-to-right and right-to-left text alike, and a grapheme cluster — an emoji,
a letter with combining marks — is never split. Anything the component does not cover, such as
keeping the extension of a file name, is built with the [`useTextEllipsis`](#usetextellipsis) hook.

- [Basic usage](#basic-usage)
- [Position](#position)
- [Alignment](#alignment)
- [Right-to-left text](#right-to-left-text)
- [useTextEllipsis](#usetextellipsis)
  - [Properties](#properties)
  - [Result](#result)
- [Accessibility and selection](#accessibility-and-selection)
- [Performance](#performance)
- [Properties](#properties-1)

## Basic usage

```tsx
import {unstable_TextEllipsis as TextEllipsis} from '@gravity-ui/uikit/unstable';

<TextEllipsis>path/to/some/deeply/nested/folder/file-name.tsx</TextEllipsis>;
```

<TextEllipsisExample />

The text is a string, and it stays on one line. The element is as wide as the text and never wider
than its container: a text that fits is shown as it is, a longer one is truncated. In a flex row
the element shrinks to the space that is left, with no `min-width: 0` needed. The font and the
color come from the parent, for example from a `Text`.

The string is recomputed when the element is resized, when the width of the text changes (for
example, a parent's `font-weight` or `letter-spacing` changes on hover), when the text or the
position changes, and when web fonts finish loading. Before the first measurement — in HTML rendered
on the server, or in an element mounted inside a `display: none` subtree — the full text is shown,
truncated by CSS `text-overflow: ellipsis`.

> [!NOTE]
> For a truncation at the end of a text aligned to the start, [`Text` with `ellipsis`](../../Text/README.md#ellipsis)
> is enough: it is CSS alone, with nothing computed in JavaScript. The `Text` needs a width limit,
> for example `max-width: 100%` or `display: block`: it is an inline block as wide as its text, and
> without a limit it overflows its container instead of truncating.

## Position

`position` sets where the ellipsis replaces the text: at its `start`, in its `center` or at its
`end` (the default). With `center`, the two sides keep the same number of characters, the start one
more when the number is odd.

```tsx
const path = 'path/to/some/deeply/nested/folder/file-name.tsx';

<>
  <TextEllipsis position="start">{path}</TextEllipsis>
  <TextEllipsis position="center">{path}</TextEllipsis>
  <TextEllipsis position="end">{path}</TextEllipsis>
</>;
```

<TextEllipsisPositions />

## Alignment

The visible string, the ellipsis included, is one piece of text aligned by the `text-align` of the
parent: it sits flush with the aligned edge, and the space that is left — less than one character —
is on the other side.

```tsx
<div style={{textAlign: 'end'}}>
  <TextEllipsis position="center">{path}</TextEllipsis>
</div>
```

<TextEllipsisAlignment />

CSS `text-overflow` hides whole characters and puts the ellipsis right after the text that is left,
so a gap of up to one character stays between the ellipsis and the edge of the box: in a column
aligned to that edge, a truncated line does not line up with the others.

## Right-to-left text

`start` and `end` are the logical start and end of the string, whatever the direction of the page.
The direction of the string comes from its first strong character, as in a `<bdi>`: a Latin path in
a right-to-left interface keeps its first folders with `end` and its file name with `start`, and
sits flush with the aligned edge — the right one, unless `text-align` says otherwise. CSS
`text-overflow` in a right-to-left box cuts such a path at its logical start.

```tsx
<div dir="rtl">
  <TextEllipsis position="start">{path}</TextEllipsis>
</div>
```

<TextEllipsisRtl />

## useTextEllipsis

`TextEllipsis` is built on the `useTextEllipsis` hook, exported as `unstable_useTextEllipsis`. The
hook covers what the component does not: keeping a part of the start or of the end of the text,
showing the full text when it is truncated, rendering markup of your own. It computes the string and
returns, along with `truncated` and `visibleText`, the props of three elements: the root, and inside
it, in this order, the element of the full text and the element of the visible string.

`keepStart` and `keepEnd` are the lengths of the start and of the end of the text that are removed
last, in UTF-16 code units, as in `String.prototype.slice`; a length that ends inside a grapheme
cluster keeps the whole cluster. `position` places the ellipsis in the part between them. When the
kept parts and the ellipsis do not fit together, the kept parts are cut too, from the ellipsis
outwards and as evenly on both sides as their lengths allow; when nothing fits, the string is `…`.

The example keeps the extension of a file name and shows the full name in a `title` only when it is
truncated:

```tsx
import {unstable_useTextEllipsis as useTextEllipsis} from '@gravity-ui/uikit/unstable';

function FileName({name}: {name: string}) {
  const dot = name.lastIndexOf('.');
  const {getFullTextProps, getRootProps, getVisibleTextProps, truncated} = useTextEllipsis({
    keepEnd: dot > 0 ? name.length - dot : 0,
    text: name,
  });

  return (
    <span {...getRootProps({title: truncated ? name : undefined})}>
      <span {...getFullTextProps()} />
      <span {...getVisibleTextProps()} />
    </span>
  );
}
```

<TextEllipsisHook />

### Properties

| Name      | Description                                                         |              Type              | Default |
| :-------- | :------------------------------------------------------------------ | :----------------------------: | :-----: |
| keepEnd   | The length of the end that is removed last, in UTF-16 code units    |            `number`            |   `0`   |
| keepStart | The length of the start that is removed last, in UTF-16 code units  |            `number`            |   `0`   |
| position  | Where the ellipsis replaces the text between the kept start and end | `'start' \| 'center' \| 'end'` | `'end'` |
| text      | The full text                                                       |            `string`            |         |

### Result

| Name                | Description                                                                                                                         |                        Type                        |
| :------------------ | :---------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------: |
| getFullTextProps    | The props of the element of the full text: transparent, it gives the root its width and is the text that is measured and selected   |           `() => {children; className}`            |
| getRootProps        | The props of the root: `className` is merged with the class of the hook, `ref` with the ref of the hook, the rest is passed through |       `(props?) => props & {className; ref}`       |
| getVisibleTextProps | The props of the element of the visible string, drawn over the full text and hidden with `aria-hidden`                              | `() => {'aria-hidden': true; children; className}` |
| truncated           | Whether a part of the text is replaced by the ellipsis                                                                              |                     `boolean`                      |
| visibleText         | The visible string; the full text until it is measured                                                                              |                      `string`                      |

`getFullTextProps()` and `getVisibleTextProps()` take no arguments: spread them on two `span`s as
they are. The options and the result are typed as `unstable_UseTextEllipsisOptions` and
`unstable_UseTextEllipsisResult`.

## Accessibility and selection

The full text stays in the element as transparent text, and the visible string drawn over it is
`aria-hidden`: the accessible text of the element is the full text. A selection that covers the
element contains the full text, without the ellipsis.

The component has no tooltip: to show the full text on hover, take `truncated` from
[`useTextEllipsis`](#usetextellipsis), as in its example.

## Performance

The string is computed in JavaScript, which costs more than CSS. Measuring only reads the layout:
the full text stays laid out, the widths of its parts come from a `Range`, and nothing is written to
the DOM while measuring. One `ResizeObserver` serves every instance, and the strings of one resize
are committed in one render, before the frame is painted. The cost grows linearly with the number of
instances. Measured in headless Chrome on an Apple M3 Pro laptop, with `position="center"`: a
resize, the browser's layout included, takes about 4 ms for 100 instances and 40 ms for 1000 (CSS
`text-overflow`: about 0.7 and 4 ms), and mounting takes about 11 ms for 100 instances and 120 ms
for 1000. From about 400 instances a resize takes longer than one frame: in a long list, render only
the rows in view.

## Properties

| Name      | Description                                     |              Type              | Default |
| :-------- | :---------------------------------------------- | :----------------------------: | :-----: |
| children  | The text                                        |            `string`            |         |
| className | The CSS class of the root element               |            `string`            |         |
| id        | The id of the root element                      |            `string`            |         |
| position  | Where the ellipsis replaces the text            | `'start' \| 'center' \| 'end'` | `'end'` |
| qa        | The `data-qa` attribute of the root (for tests) |            `string`            |         |
| ref       | The ref of the root element                     |  `React.Ref<HTMLSpanElement>`  |         |
| style     | The inline style of the root element            |     `React.CSSProperties`      |         |

The props are typed as `unstable_TextEllipsisProps` and the position as
`unstable_TextEllipsisPosition`.
