# UIKit &middot; [![npm package](https://img.shields.io/npm/v/@gravity-ui/uikit?logo=npm)](https://www.npmjs.com/package/@gravity-ui/uikit) [![npm downloads](https://img.shields.io/npm/dm/@gravity-ui/uikit?logo=npm)](https://www.npmjs.com/package/@gravity-ui/uikit) [![CI](https://img.shields.io/github/actions/workflow/status/gravity-ui/uikit/.github/workflows/ci.yml?branch=main&label=CI&logo=github)](https://github.com/gravity-ui/uikit/actions/workflows/ci.yml?query=branch:main) [![storybook tests](https://img.shields.io/github/actions/workflow/status/gravity-ui/uikit/.github/workflows/test-storybook.yml?label=Storybook%20Tests&logo=github)](https://github.com/gravity-ui/uikit/actions/workflows/test-storybook.yml) [![storybook](https://img.shields.io/badge/Storybook-deployed-ff4685?logo=storybook)](https://preview.gravity-ui.com/uikit/)

[English](README.md) | [Русский](README-ru.md)

A set of flexible, highly practical, and efficient React components for creating rich web applications. Part of the [Gravity UI](https://gravity-ui.com) design system.

<!--GITHUB_BLOCK-->

![Cover image](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/uikit_cover.png)

### ![Globe Logo Light](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/globe_light.svg#gh-light-mode-only) ![Globe Logo Dark](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/globe_dark.svg#gh-dark-mode-only) [Website](https://gravity-ui.com) &nbsp;&nbsp; ![Documentation Logo Light](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/book-open_light.svg#gh-light-mode-only) ![Documentation Logo Dark](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/book-open_dark.svg#gh-dark-mode-only) [Documentation](https://gravity-ui.com/components/uikit/alert) &nbsp;&nbsp; ![Figma Logo Light](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/figma_light.svg#gh-light-mode-only) ![Figma Logo Dark](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/figma_dark.svg#gh-dark-mode-only) [Figma](<https://www.figma.com/community/file/1271150067798118027/Gravity-UI-Design-System-(Beta)>) &nbsp;&nbsp; ![Themer Logo Light](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/bucket-paint_light.svg#gh-light-mode-only) ![Themer Logo Dark](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/bucket-paint_dark.svg#gh-dark-mode-only) [Themer](https://gravity-ui.com/themer) &nbsp;&nbsp; ![Storybook Logo Light](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/storybook_light.svg#gh-light-mode-only) ![Storybook Logo Dark](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/storybook_dark.svg#gh-dark-mode-only) [Storybook](https://preview.gravity-ui.com/uikit/) &nbsp;&nbsp; ![Community Logo Light](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/telegram_light.svg#gh-light-mode-only) ![Community Logo Dark](https://raw.githubusercontent.com/gravity-ui/uikit/main/docs/assets/telegram_dark.svg#gh-dark-mode-only) [Community](https://t.me/gravity_ui)

<!--/GITHUB_BLOCK-->

## About

UIKit is the foundational package of the [Gravity UI](https://gravity-ui.com) design system — a battle-tested set of 70+ React components built for production web applications. It handles the hard parts: theming, accessibility, RTL layout, server-side rendering, and internationalization, so you can focus on building your product.

Key features:

- **70+ components** — inputs, overlays, data display, layout primitives, feedback, and more
- **Built-in theming** — light, dark, and high-contrast variants with a live [Themer](https://gravity-ui.com/themer) tool to customize tokens
- **RTL support** — full right-to-left layout direction

Browse the full component catalog in [Storybook](https://preview.gravity-ui.com/uikit/) or the [documentation](https://gravity-ui.com/components/uikit/alert).

## Getting Started

### Prerequisites

React 18 or 19 must be installed in your project.

### Installation

```shell
npm install @gravity-ui/uikit
```

## Usage

Import components directly from the package:

```jsx
import {Button} from '@gravity-ui/uikit';

const SubmitButton = (
  <Button view="action" size="l">
    Submit
  </Button>
);
```

### Styles

Include the base styles and fonts once at the top of your app entry point:

```js
// index.js
import '@gravity-ui/uikit/styles/fonts.css';
import '@gravity-ui/uikit/styles/styles.css';
```

A SCSS [mixins](styles/mixins.scss) file with useful helpers is also available for use in your own stylesheets.

### Guides

Read more:

- [Migration to v8](docs/migration-to-v8.md) — the breaking changes of v8 and the way through each of them
- [Layout components and spacings](docs/layout.md) — compose responsive pages with the shared grid
  and spacing scale
- [Theming](docs/theming.md) — enable light, dark, and high-contrast themes
- [Typography](docs/typography.md) — use and customize the shared text scale
- [Server-side rendering](docs/server-side-rendering.md) — generate the root CSS class on the server
- [Internationalization](docs/i18n.md) — set the built-in component language

### Entry points

| Entry point                           | What is there                                               | When to use                                                                         |
| :------------------------------------ | :---------------------------------------------------------- | :---------------------------------------------------------------------------------- |
| `@gravity-ui/uikit`                   | Components, hooks and utilities                             | Always — this is the package                                                        |
| `@gravity-ui/uikit/styles/*`          | The global CSS and the SCSS mixins                          | Once at the entry point of the app, see [Styles](#styles)                           |
| `@gravity-ui/uikit/i18n`              | `addLanguageKeysets`, `addComponentKeysets`                 | Adding or overriding the built-in component strings                                 |
| `@gravity-ui/uikit/server`            | `getRootClassName`                                          | Generating the root class on the server, see [SSR](docs/server-side-rendering.md)   |
| `@gravity-ui/uikit/toaster-singleton` | A ready-made `Toaster` instance                             | Showing toasts outside of the React tree                                            |
| `@gravity-ui/uikit/virtualizer`       | `Virtualizer`, `ListVirtualizer`                            | Rendering only the visible window of a long list                                    |
| `@gravity-ui/uikit/hello-pangea-dnd`  | `ListHelloPangeaDnd`, `useListHelloPangeaDnd`               | Reordering the rows of a list with `@hello-pangea/dnd`                              |
| `@gravity-ui/uikit/unstable`          | Components whose API is still moving                        | At your own risk — these break outside of major releases                            |
| `@gravity-ui/uikit/legacy`            | `DropdownMenu`, `List`, `Menu`, `Table`, `TableColumnSetup` | Only while migrating away from them, see [Migration to v8](docs/migration-to-v8.md) |

Some entry points need packages of their own, declared as optional peer dependencies: install them
next to `@gravity-ui/uikit` when you import from there. Everything else comes with the package
itself.

| Entry point                          | What to install                                                     |
| :----------------------------------- | :------------------------------------------------------------------ |
| `@gravity-ui/uikit/virtualizer`      | `@tanstack/react-virtual`                                           |
| `@gravity-ui/uikit/hello-pangea-dnd` | `@hello-pangea/dnd`                                                 |
| `@gravity-ui/uikit/legacy`           | `@hello-pangea/dnd`, `react-window`, `react-virtualized-auto-sizer` |

## Development

Use Node.js 24 or newer and npm 11 or newer for development.

```shell
git clone git@github.com:gravity-ui/uikit.git
cd uikit
npm ci
npm run start   # launches Storybook at http://localhost:7007
```

Other useful commands:

```shell
npm test              # run unit tests
npm run lint          # lint JS, SCSS, and Markdown
npm run typecheck     # TypeScript type-check
npm run playwright    # run visual regression tests
```

## Maintainers

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/amje">
        <img src="https://github.com/amje.png?size=100" width="100" alt="amje" /><br />
        <sub><b>@amje</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/ValeraS">
        <img src="https://github.com/ValeraS.png?size=100" width="100" alt="ValeraS" /><br />
        <sub><b>@ValeraS</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/korvin89">
        <img src="https://github.com/korvin89.png?size=100" width="100" alt="korvin89" /><br />
        <sub><b>@korvin89</b></sub>
      </a>
    </td>
    <td align="center">
      <a href="https://github.com/kseniya57">
        <img src="https://github.com/kseniya57.png?size=100" width="100" alt="kseniya57" /><br />
        <sub><b>@kseniya57</b></sub>
      </a>
    </td>
  </tr>
</table>

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a pull request. For detailed PR guidelines see [contribute/pull-request.md](contribute/pull-request.md).

We have [![contributors](https://img.shields.io/github/contributors/gravity-ui/uikit?label=contributors)](https://github.com/gravity-ui/uikit/graphs/contributors) contributors and counting — join us!

Join the community on [Telegram](https://t.me/gravity_ui) for questions and discussion.

## License

Distributed under the MIT License. See [LICENSE](LICENSE) for details.

## For AI agents

The base React component and design-token library for Gravity UI apps — controls, inputs, overlays, layout, and theming that every other @gravity-ui package builds on.

### When to use

- Standard application UI: buttons, form controls, modals and popups, menus, tabs, labels, typography, and layout primitives.
- Selectable, navigable lists (`List`) and select controls (`Select`).
- The theming foundation of a Gravity UI app: `Provider`, design tokens, and CSS variables the rest of the `@gravity-ui/*` ecosystem expects to be present.

### When not to use

- Tables and data grids (selection, sorting, virtualization, column resizing, grouping, reordering) — use [`@gravity-ui/table`](https://github.com/gravity-ui/table), a separate headless package. The `Table` component of uikit lives in `@gravity-ui/uikit/legacy` since v8 and is kept only for existing code.
- Charts and data visualization — use [`@gravity-ui/charts`](https://github.com/gravity-ui/charts) (`@gravity-ui/chartkit` is the legacy wrapper).
- Application navigation shells (aside header, footer, logo) — use [`@gravity-ui/navigation`](https://github.com/gravity-ui/navigation).
- Date pickers, calendars, and range controls — use [`@gravity-ui/date-components`](https://github.com/gravity-ui/date-components).
- The SVG icon set itself — use [`@gravity-ui/icons`](https://github.com/gravity-ui/icons); uikit only ships the `Icon` renderer.

### Common pitfalls

- `Button` styling prop is `view`, not `variant` or `color`
- **Components render unstyled without setup.** Wrap the app in `Provider` **and** import `@gravity-ui/uikit/styles/styles.css` (plus `fonts.css`) once at the entry point — both are required.
- **`Icon` has no `name` prop.** Pass an imported icon component through `data`: `import {Gear} from '@gravity-ui/icons'; <Icon data={Gear} size={16} />`.
- **`theme` values are `light | dark | light-hc | dark-hc | system`.** `system` (the default) follows the OS preference and resolves to `light` or `dark`. There is no `theme="default"`.
- **`List` in v8 is a new component.** The v7 `List` lives in `@gravity-ui/uikit/legacy`; see the [List migration guide](./docs/migration-from-legacy-list.md).

### Useful docs

- [Layout components and spacings](./docs/layout.md)
- [Theming, Colors & Branding](./docs/theming.md)
- [Typography](./docs/typography.md)
- [Migration to v8](./docs/migration-to-v8.md)

## Documentation for AI agents

Agent-readable documentation for the installed version is located in `node_modules/@gravity-ui/uikit/build/docs/INDEX.md`.

## Star History

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=gravity-ui/uikit&type=Timeline&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=gravity-ui/uikit&type=Timeline" />
    <img alt="Star History Chart" width="600" src="https://star-history.dera.page/svg?repos=gravity-ui/uikit&type=Timeline" />
  </picture>
</div>

---

If you find UIKit useful, please consider giving it a ⭐ on [GitHub](https://github.com/gravity-ui/uikit) — it helps others discover the project.
