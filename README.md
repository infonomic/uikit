# Infonomic UI Kit

A UI kit that relies on CSS Modules for component styling, while playing nicely with all front-end frameworks that use CSS or [Tailwind CSS](https://tailwindcss.com/).

![image](https://github.com/user-attachments/assets/5f6ec314-7467-4c33-926d-0c382d9d2831)

We created this project because while we appreciate Tailwind CSS for front-end development of PoC and smaller applications, we don't feel it belongs in a component library. Tailwind CSS as a ['programmatic' atomic CSS system](https://css-tricks.com/lets-define-exactly-atomic-css/#aa-programmatic) - is brilliant at what it does in preventing CSS rot and gradual CSS bloat - as well as making it clear how a layout or front-end component has been styled. It's also the ultimate expression of what [Thierry Koblentz](https://www.smashingmagazine.com/author/thierry-koblentz/) was talking about in his 2013 article, [Challenging CSS Best Practices](https://www.smashingmagazine.com/2013/10/challenging-css-best-practices-atomic-approach/).

It just doesn't belong in UI kits and libraries.

## Rationale

In addition to our thoughts above, this kit is built around the philosophy of adopting or 'folding in' best-in-class components, like the ones in well-known 'à la carte' headless component libraries such as [Base UI](https://base-ui.com/) and [React Aria](https://react-spectrum.adobe.com/react-aria/index.html), as well as other well-known individual components such as [React Day Picker](https://github.com/gpbl/react-day-picker) and more.

Many of the current components are built on [Base UI](https://base-ui.com/) - which is an excellent project. The great thing about wrapping these components in a client-consumable interface and library is that, in theory at least, the consumer of our kit's components won't have to worry about implementation details or migration from one underlying component library to another. The 'contract' and core styling semantics will never change.

## Design Goals

We built this with the following design goals in mind:

1. We'd like a structure and style system that will work with any component framework - [Astro](https://astro.build/), [React](https://react.dev/), [Vue.js](https://vuejs.org/), [Solid](https://www.solidjs.com/), [Svelte](https://svelte.dev/) etc.
2. We'd like to be able to easily target various front-end meta frameworks, from [Astro](https://astro.build/), to [Next.js](https://nextjs.org/) to [React Router v7](https://reactrouter.com/) (formerly Remix) - and even plain old HTML/CSS.
3. We'd like a good developer experience (DX), allowing us to develop our components in the 'kit' via tests and Storybook, as well as in a monorepo with example front-end meta-frameworks (more to do here).

4. We'd like our components' styles to be easily overridable - whether via 'style' attributes, Tailwind, regular CSS classnames and stylesheets, or any other style system being used by the front-end. We'd especially like to be able to override a component's styles without having to use CSS !important.

5. We have a very opinionated definition of variants and intents. Variants in our kit refer to overall style variations - meaning they may differ in terms of shape, form, borders, etc. For example, `outlined`, `gradient`, or `filled` buttons, or `outlined`, `filled`, and `underlined` text input components. Our intents system, as the name suggests, signals semantic intent and is composed of `primary`, `secondary`, `noeffect`, `info`, `warning`, `success` and `danger`. Many of our components support both variant and intent properties.

### Other key points:

We use CSS [Cascade layers](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Cascade_layers) via the `@layer` statement at-rule for named layers. All kit CSS lives in `infonomic-*` layers, in a fixed order shared with the host application and Tailwind, so that a host can restyle a kit component from its own `overrides` layer, and a Tailwind utility applied to an element has the final say, without `!important` and without raising selector specificity. The order and the rules for hosts are set out in [CSS cascade layers](#css-cascade-layers).

For components - this means the full layer order appears at the top of each CSS module. It acts as a sort of 'preamble' - and it means that a component's CSS behaves correctly whichever stylesheet the browser happens to load first.

Styling follows one rule: **classes carry what the author chooses, and data attributes carry what the behaviour layer reports.** Intent, variant and size are classes. Open, checked, highlighted, disabled and similar states are styled through the data attributes and CSS variables that [Base UI](https://base-ui.com/) sets on each part. Base UI's part anatomy is our blueprint for component structure, which is what lets the same stylesheet serve another behaviour library that follows it.

Every documented part of a component has a stable, readable class beside its generated CSS Module class - `infonomic-button`, `infonomic-button-outlined`, `infonomic-modal-backdrop` and so on. The kit's stylesheets style these names for every component except the calendar and icons, and the React and Astro components put each one on the element it belongs to (see [Plain HTML and class hooks](#plain-html-and-class-hooks)). The hooks serve two purposes. A host can target them from its `overrides` layer to restyle a kit component. And they work on their own: hand-written markup such as `<a class="infonomic-button infonomic-button-filled infonomic-button-primary infonomic-button-md">` is styled like the kit's `Button`, with no component and no framework. See [Plain HTML and class hooks](#plain-html-and-class-hooks).

We also highly value the option to 'tell' components to ignore or override a top-level theme decision of light or dark. There is an intentionally duplicated `.not-dark` class selector in our functional tokens file. Being able to use `.not-dark` means that we can override components that need to be in 'dark mode' on an otherwise 'light theme', or that need to be in `.not-dark` mode on an otherwise 'dark theme'.

The styling is also being made available independently of React, as class helpers and per-component stylesheets that any framework can use. See [Using the kit with other frameworks](#using-the-kit-with-other-frameworks).

## Design System Architecture

Our CSS is organised into three layers. The directory names matter and are worth calling out because "theme" is a misleading name for what it now does:

- `src/styles/base/` — primitive tokens (color palette scales, spacing, breakpoints, shadows, typography scales). No semantic meaning, no mode switching.
- `src/styles/functional/` — **the semantic source of truth**. This is where intent-based tokens live (`--fill-primary-strong`, `--text-on-danger-weak`, `--stroke-warning-disabled`, etc.), along with generic role tokens (`--focus-ring`, `--field-border-invalid`, `--surface-subtle`, `--text-subtle`). Every component should read from this layer, not from base primitives. Light / dark / `.not-dark` switching happens here.
- `src/styles/theme/` — document-level defaults and browser behaviour (autofill colours, scrollbars, element resets). Despite the name, this is not where semantic tokens live.

The intent token taxonomy follows `element-intent-emphasis-state`:

- **element**: `fill` (backgrounds), `text-on` (foreground on a fill), `text` (foreground with no fill context), `stroke` (borders), `ring` (focus rings), `gradient`
- **intent**: `primary`, `secondary`, `noeffect`, `success`, `info`, `warning`, `danger`
- **emphasis** (optional): `strong`, `weak`, `outlined`, `text`
- **state** (optional): `hover`, `disabled`

Example: `--text-on-primary-strong-disabled`. Components that need a role without an intent (e.g. a focus ring on a form field) should use the generic tokens: `--focus-ring`, `--field-border`, `--field-border-invalid`, `--surface-subtle`, `--text-subtle`.

## Getting Started

Install packages

`npm install @infonomic/uikit`

or...

`pnpm add @infonomic/uikit`

And then in your application in a global.css or other root CSS file...

```css
/**
 * Optional reset and core styles including var system for
 * breakpoints, colors, scales, utils  etc., which can be
 * integrated with Tailwind (colors, breakpoints etc.) via
 * Tailwind theme configuration.
 */
@import "@infonomic/uikit/reset.css";
@import "@infonomic/uikit/styles.css";

/**
 * Optional uikit typography including prose and fonts
 */
@import "@infonomic/uikit/typography.css";

/**
 * Tailwind (optional) - should come after the above.
 */
@import "./tailwind.css";

/**
 * Application styles
 */
@import "./app.css";
```

Followed by the below in any of your components or routes where you'd like to import a component...

```ts
import { Button, Card, Container, Section } from '@infonomic/uikit/react'
```

### Astro

A subset of components is available as Astro components:

```astro
---
import { Button, Card, Container, Section } from '@infonomic/uikit/astro'
---
```

An Astro host needs two things in `astro.config.mjs`. The kit ships `.astro` files and CSS imports, so Vite has to bundle it rather than leave it to Node; without `noExternal`, pages fail with `Unknown file extension ".astro"`. And like any host it needs the layer order established first (see [Host integration](#host-integration)):

```js
import { infonomicLayerOrder } from '@infonomic/uikit/css-layers'
import { defineConfig } from 'astro/config'

export default defineConfig({
  vite: {
    resolve: { noExternal: ['@infonomic/uikit'] },
    css: { postcss: { plugins: [infonomicLayerOrder()] } },
  },
})
```

```astro
---
import { INFONOMIC_LAYER_ORDER } from '@infonomic/uikit/css-layers'
---
<head>
  <style is:inline set:html={INFONOMIC_LAYER_ORDER}></style>
  ...
</head>
```

### Plain HTML and class hooks

The kit's classes work on hand-written markup, with no component and no framework. Load the global stylesheets as above, then the component styles, and use the `infonomic-*` classes:

```css
@import "@infonomic/uikit/reset.css";
@import "@infonomic/uikit/styles.css";

/* Every component in one file (about 110 kB minified)... */
@import "@infonomic/uikit/components.css";

/* ...or one component at a time. */
@import "@infonomic/uikit/css/button.css";
@import "@infonomic/uikit/css/modal.css";
```

```html
<button type="button" class="infonomic-button infonomic-button-filled infonomic-button-primary infonomic-button-md">
  Save
</button>
```

The class vocabulary follows the component props: `infonomic-<component>` for the part, then `infonomic-<component>-<value>` for each of intent, variant and size.

State is the author's job: a kit component's behaviour library sets attributes such as `data-open` or `data-starting-style`, and hand-written markup that wants those styles has to set them itself. The demo in `apps/html` does this for a modal in a few lines of script.

Some components build on another's classes, as the kit's own components do. The contract lists this under `composes`, and a host loading stylesheets one at a time needs both stylesheets.

- A text area is an input with a few adjustments, so it carries both sets: `infonomic-input infonomic-input-filled infonomic-input-primary infonomic-text-area infonomic-text-area-filled`. It needs `css/input.css` as well as `css/text-area.css`.
- An input's label is a Label, its help text a HelpText, and a checkbox's error message an ErrorText. Each carries the shared class, which styles it, and the parent's own class, which is a hook for hosts: `infonomic-label infonomic-input-label`, `infonomic-help-text infonomic-input-help-text`, `infonomic-error-text infonomic-checkbox-error-text`.

A label, help text or error text takes the size of its field with a size class: `infonomic-label-sm` beside a small input, for example. Without one a label inherits its font size.

Disabled styles match the native `disabled` attribute and, for an element that has none, `data-disabled`.

The file name under `css/` is the component's module name; [the full list](#covered-components) is below. Three things the React entry exports are not covered, because their markup or styling is React's: the calendar (its classes map onto the DOM that `react-day-picker` renders), the icons, and `FadeInLift` (an animation wrapper styled by a global stylesheet). Each component's parts, classes and states are listed in its contract, `src/**/<name>.contract.ts`.

## CSS cascade layers

A Tailwind utility applied directly to an element overrides ordinary
component, typography and theme declarations for the same property on that
element. This is a cascade-order contract, not a matter of selector
specificity.

Limits:

- Per element and per property. A utility on a parent does not beat a rule
  on its children.
- Two conflicting utilities follow Tailwind's generated order, not their order
  in `className`.
- `@apply` keeps the precedence of the layer it is written in. `@utility` is
  emitted into Tailwind's `utilities` layer.
- `!important`, inline styles, animations and transitions are outside the
  contract. Important declarations reverse layer order, so `!important` is not
  a fix for a rule in the wrong layer. Do not make Tailwind `important`
  globally, and do not raise selector specificity as a substitute for layering.

Every kit stylesheet reserves this order, lowest to highest precedence:

```css
@layer base,
  infonomic-base,
  theme,
  infonomic-theme,
  infonomic-functional,
  infonomic-typography,
  components,
  infonomic-components,
  overrides,
  infonomic-utilities,
  utilities;
```

| Layer                                      | Owner    | Holds                                                                  |
| ------------------------------------------ | -------- | ---------------------------------------------------------------------- |
| `base`, `theme`, `components`, `utilities` | Tailwind | Tailwind's output                                                      |
| `infonomic-*`                              | uikit    | Reset, tokens, functional rules, typography, components, kit utilities |
| `components`                               | Host     | The host's own component CSS, including CSS modules                    |
| `overrides`                                | Host     | Brand tokens, area themes, restyles of kit components                  |
| `utilities`                                | Tailwind | The final say                                                          |

Avoid ordinary unlayered rules in a host: they outrank every named layer,
including Tailwind utilities. CSS modules rename classes; they do not create
a layer, so wrap module rules in `@layer components` too. A packaged
application built on the kit may add its own layers between these (for
example a package theme layer directly above `infonomic-theme`), provided its
full statement keeps the same relative order for every name above and reaches
the browser first.

### Host integration

Import the kit CSS as shown in [Getting Started](#getting-started), then
establish the order with both of the helpers exported from the React-free
`@infonomic/uikit/css-layers` entry. The PostCSS plugin needs PostCSS 8, which
Vite already uses; add `postcss` as a development dependency if your host does
not already have it.

```ts
// vite.config.ts
import { infonomicLayerOrder } from '@infonomic/uikit/css-layers'
import { defineConfig } from 'vite'

export default defineConfig({
  css: { postcss: { plugins: [infonomicLayerOrder()] } },
})
```

```tsx
// root document
import { INFONOMIC_LAYER_ORDER } from '@infonomic/uikit/css-layers'

;<head>
  <style>{INFONOMIC_LAYER_ORDER}</style>
  <HeadContent />
</head>
```

Keep both. The head statement covers CSS injected in development. React can
hoist production stylesheet links above that `<style>`, so the plugin puts the
statement at the top of every stylesheet before the bundler hashes it.
Repeating the order is harmless, but a layer name's position is fixed where it
first appears, and a partial order cannot be repaired afterwards. In a host
that does not use PostCSS (for example Vite's `lightningcss` transformer),
import `@infonomic/uikit/reset.css` or `styles.css` first: each kit stylesheet
opens with the full statement. Check the first appearance of layer names in
your production CSS; minifiers may fold statements into layer blocks without
changing their order.

In a Tailwind entry, open with the full statement rather than Tailwind's
default `@layer theme, base, components, utilities;` (see
[Tailwind CSS Integration](#tailwind-css-integration)).

### Themed areas

To theme part of a site (a public front end, say) without reaching another
area that should keep the kit defaults, set an attribute on `<html>` during
rendering, including SSR, and scope overrides to it. Putting it on `<html>`
keeps portalled dialogs, drawers and toasts in the right theme.

```css
@layer overrides {
  @scope (:root[data-theme-context="public"]) {
    :scope {
      --theme-base: oklch(0.55 0.084 144.28);
    }
    :scope.dark {
      --prose-body: var(--gray-100);
    }
    .infonomic-button {
      border-radius: 0;
    }
  }
}
```

Inside `@scope (:root[…])`, a rule written as `:root { … }`, `html { … }` or
`.dark .x { … }` never matches, and nothing reports it. Write `:scope { … }`,
`:scope.dark .x { … }` or `.x:is(.dark *)`. Set tokens on the root itself
(`:scope`), not on a descendant wrapper: Tailwind's colour aliases resolve
tokens on the root before inheritance. The attribute and context names are a
host convention.

Tailwind theme variables are global. Add new names in a top-level `@theme`
freely, but change shared values (an existing colour or font) on the scoped
root instead.

### Upgrading existing hosts

This order changes observable behaviour:

- Kit utilities (`infonomic-utilities`, for example `.sr-only` and the
  `.text-*`, `.font-*` and `.primary-strong` helpers) now rank above kit theme,
  typography and components. Before, they ranked below all three.
- `infonomic-theme` now ranks below `infonomic-functional`.
- Kit typography tokens now rank above Tailwind's `theme` layer. If you
  import `typography.css` and set `--font-sans`, `--font-serif`,
  `--font-display` or `--font-mono` in Tailwind `@theme`, the kit values now
  win. Set those tokens in `@layer overrides` instead. No other kit token
  shares a name with a Tailwind theme variable.
- Unlayered host rules are unchanged: they beat all kit CSS and Tailwind
  utilities, whatever their specificity. A global `button` or `a` rule can
  change kit controls, so the contract only holds once host CSS is layered.

Before upgrading, move ordinary host CSS (including CSS modules and global
element rules) into named layers: site components in `components`, kit
restyles and brand tokens in `overrides`. Add both integrations above, then
compare representative pages, dialogs and forms in light and dark against a
visual baseline taken before the upgrade.

### Verification

`pnpm --filter @infonomic/uikit test` runs the source guard
(`packages/uikit/tests/css-layers.test.mjs`): every kit stylesheet opens with
the full order, no declaration is unlayered or `!important`, `@scope` rules do
not select the scope root by `:root`, `html` or `.dark`, and the TanStack demo
keeps both integrations. After `pnpm build`, `test:css-build` also checks the
published helper and the first-appearance order of every emitted stylesheet.

The layer prefix is `infonomic-`. The Byline CMS kit (`@byline/ui`) uses the
same order with the `byline-` prefix, and its own `.byline-*` class hooks in
place of `.infonomic-*`. When porting a change between the kits, rename both
the `@layer` names and the class hooks, and check the hooks on both sides for
the component involved: Byline places component rules in
`byline-components.primitives` / `.cms` sublayers, and a few of its
stylesheets still carry `.infonomic-*` names that are due to be renamed.

## Using the kit with other frameworks

The kit's styling is separate from its React components, so that another framework, or a behaviour library other than Base UI, can use the same stylesheets. Each of the 42 component modules listed under [Covered components](#covered-components) has a contract, a stylesheet entry and class helpers. The calendar, the icons and `FadeInLift` have none and stay React-only. The date picker's helpers cover the parts around the calendar (field, popup, time picker, actions); the calendar grid and date selection are React-specific.

Each component has a framework-neutral entry with no React in it, named after its module as the `css/` entries are (`classes/combo-button`, `classes/text-area`, `classes/radio-group`):

```ts
import { buttonClasses, buttonContract, buttonStyles } from '@infonomic/uikit/classes/button'
import { modalClasses } from '@infonomic/uikit/classes/modal'

buttonClasses({ intent: 'danger', variant: 'outlined' })
// 'infonomic-button infonomic-button-danger infonomic-button-outlined infonomic-button-md <generated classes>'

modalClasses.backdrop
// 'infonomic-modal-backdrop <generated class>'
```

```ts
import { selectClasses } from '@infonomic/uikit/classes/select'
import { loaderRingClasses, loaderRingVariables } from '@infonomic/uikit/classes/ring'

selectClasses.list // a part with no choices is a string
selectClasses.popup({ size: 'sm' }) // a part that takes choices is a function

loaderRingClasses.root
loaderRingVariables({ size: 24, color: 'red' })
// { '--loader-ring-size': '24px', '--loader-ring-color': 'red' }, to set as inline style
```

- `<name>Classes` returns the complete class attribute for the component or one of its parts: the plain `infonomic-*` hook followed by the generated CSS Module classes. It takes one of three shapes. A component with a single part is a function of its options (`buttonClasses`, `badgeClasses`, `textAreaClasses`). A component with several parts is a map, in which a part is a string, or a function where it takes options (`modalClasses.backdrop`, `selectClasses.popup({ size })`). Options are the component's public values, with its defaults; the CSS Module keys behind them stay inside the helper.
- `<name>Variables`, where a component is sized or coloured through CSS variables, returns them as a plain object for inline style: the three loaders and the combo button have one.
- `<name>Styles` is the raw class map, with exact keys.
- `<name>Contract` describes the anatomy: each part and what it is, its plain class and module class, the classes for each option, the parts of other components it is used with (`composes`), and the state attributes and CSS variables the stylesheet expects the behaviour layer to set. A state the stylesheet reads on an element inside a part, with `:has()`, is listed under `descendantStates` with the part that carries it.

Where a part is another component, use both helpers, as the kit's own components do. A select's trigger and a copy button are Buttons, so they take `buttonClasses(...)`; an input's label is a Label, so it takes `labelClasses.root({ size })` and `inputClasses.label`. A text area is the exception: `textAreaClasses` already includes the Input classes it needs, and importing `classes/text-area` loads the Input stylesheet as well as its own.

### Button ripple

The React Button draws a Material-style ripple on press. The same effect is available to any framework from `@infonomic/uikit/ripple`, which uses the DOM only:

```ts
import { attachRipple } from '@infonomic/uikit/ripple'

const detach = attachRipple(document)
```

One call in your entry module covers every element with the `infonomic-button` class on the page, including buttons drawn later, so an adapter needs no wiring per button. The ripple is light on filled and gradient buttons and dark on the others. The Astro Button makes this call itself.

No ripple is drawn for a disabled button, for a press with any mouse button but the main one, or for a user who has asked for reduced motion. To turn it off, put `data-ripple="false"` on a button or on an element around it. A React Button carries `data-ripple="self"` and draws its own ripple, so a page that mixes React buttons with others still gets one ripple per press. The same rules apply to it: they live in one function, `canRipple`, which the entry also exports.

A press draws one ripple however many roots it passes through, so attaching to a container inside an attached document is harmless, and each attachment is removed on its own. The root may be another window's document, such as an iframe's.

A button that ripples gets `overflow: hidden` inline, and `position: relative` if it was not already positioned, so the circle is clipped to it. For a ripple on something that is not a kit button, the entry also exports the `Ripple` class: `new Ripple().create(event, 'dark', element)`.

### Covered components

These are the names to use in `@infonomic/uikit/classes/<name>` and `@infonomic/uikit/css/<name>.css`. A name is a stylesheet module, so one can hold several React components: `control-buttons` is `PlayButton`, `StopButton` and `DirectionalButton`, and `ellipses`, `ring` and `spinner` are the three loaders.

`accordion`, `alert`, `autocomplete`, `avatar`, `badge`, `button`, `button-group`, `card`, `checkbox`, `checkbox-group`, `chip`, `combo-button`, `container`, `control-buttons`, `copy-button`, `datepicker`, `drawer`, `dropdown`, `ellipses`, `error-text`, `hamburger`, `help-text`, `input`, `input-adornment`, `input-password`, `label`, `modal`, `pagination`, `radio-group`, `ring`, `scroll-area`, `scroll-to-top`, `section`, `select`, `shimmer`, `spinner`, `table`, `tabs`, `text-area`, `timeline`, `toast`, `tooltip`.

`IconButton` uses `button`. Not covered, and React-only: the calendar, the icons and `FadeInLift`.

Importing an entry loads that component's stylesheet through your bundler. The stylesheet alone is at `@infonomic/uikit/css/<name>.css`.

**Writing an adapter.** Render each part the contract lists, put the helper's class string on it, and let your behaviour library set the state attributes. Use the helper's output as it is, rather than building classes from the raw map: the plain hook has to be on every part, or a host's `.infonomic-modal-backdrop { ... }` in `overrides` will not reach your component. Focus management, dismissal and keyboard interaction stay with the behaviour library. The contract's vocabulary is Base UI's, so a library that uses different attribute names needs a mapping in the adapter.

**What is stable.** The plain class names, the keys of each class map, each component's parts, and the state attributes and adapter-supplied variables its styles read are covered by semver. Generated class names are not: they can change in any release, and each map ships with the stylesheet it matches, so never hard-code them.

**What gets installed and what gets bundled.** `@infonomic/uikit` is one package, so installing it also installs its React-side dependencies: React, Base UI, `react-day-picker`, `motion` and others. That affects install size only. A bundler includes a module only when something in your app imports it, and the `classes/*` and `css/*` entries import nothing but their own class map and stylesheet. An app that imports only those entries (and `css-layers`, which runs at build time) ships no React or Base UI code. Importing anything from `@infonomic/uikit/react` brings the React components and their dependencies into the bundle. The entries import CSS, so on the server they need a bundler such as Vite's SSR; plain Node cannot load them. A test runner needs the same: Vitest fails with `Unknown file extension ".css"` until the package is inlined, with `test.server.deps.inline: ['@infonomic/uikit']`.

The first adapter is an experiment with [Effect UI](https://github.com/Effect-TS/ui), in [`fixtures/effect-ui`](https://github.com/infonomic/uikit/tree/main/fixtures/effect-ui): `@effect/ui-kit`'s Button and Dialog styled by the entries above, installed from a packed tarball, with no React in its production bundle. Effect UI is pre-release, so that fixture sits outside the workspace and is not part of any release.

## Upgrading to 7.0

7.0 adds the framework-neutral entries above and makes every documented `infonomic-*` class work on hand-written markup. Nothing was removed from the React or Astro entries and no existing prop changed, but class names and a few default sizes did, so compare forms, tables and any hand-written kit markup against a baseline taken before the upgrade.

**New**

- `@infonomic/uikit/classes/<name>` and `@infonomic/uikit/css/<name>.css` for the 42 modules listed under [Covered components](#covered-components).
- `./components.css` now holds every component's stylesheet (42, where it held 14), and is about 110 kB minified, up from 30 kB. A host that wants less should import the `css/` entries it uses.
- React and Astro components emit every documented `infonomic-*` hook. Astro components keep the bare class names they emitted before (`button`, `input`, `checkbox`, the option values) and add the documented ones.
- `Label` takes a `size` (`sm`, `md`, `lg`), and Astro `HelpText` and `ErrorText` do too.
- Disabled styles also match `[data-disabled]`, and `Chip` and the Astro `Checkbox` set it.

**Changed appearance**

- A label follows the size of its field. Beside a small `Input` or `Autocomplete` it is 14px, where it was 16px; medium and large stay at 16px.
- `Checkbox` labels are 14px, 16px and 16px for `sm`, `md` and `lg`, where they were 13.6px, 14px and 16px. The default checkbox label is therefore larger.
- In Astro, help and error text under a small or large field take that size (13.6px or 14.4px, where they were 14px).
- `Table.Footer` now has the stylesheet's footer rule. Its Tailwind classes are still there and still win where Tailwind is loaded; a host without Tailwind sees the footer styled for the first time.
- The arrow of a `DirectionalButton` is white, as its stylesheet always said. The rule did not reach the icon before.
- `Alert` no longer throws for `intent="noeffect"`; it renders without a status icon.

**Changed class names, for hand-written markup and host CSS**

- `infonomic-dropdown-error-text` is now `infonomic-checkbox-error-text`, and `infonomic-text-area--underlined` is now `infonomic-text-area-underlined`.
- `infonomic-input-label` and `infonomic-input-help-text` no longer set a font size, and `infonomic-checkbox-error-text` no longer sets a colour. Use each beside the shared class that styles the element: `infonomic-label`, `infonomic-help-text`, `infonomic-error-text` (see "Plain HTML and class hooks").
- A few selectors that could only match the kit's generated class names now use documented classes: a toast viewport's corner is `infonomic-toast-top-right` (and the other three), a pagination variant is `infonomic-pagination-default`, `-classic` or `-dashboard`, and an underlined input's size and adornment classes are the ordinary `infonomic-input-*` ones.
- `infonomic-chip-text` now takes its colours from the chip's intent. The React `Chip` never used that class and is unchanged.

**Astro hosts** installing the kit from npm must bundle it (`vite.resolve.noExternal: ['@infonomic/uikit']`) and need both halves of the layer-order integration; see "Astro" under Getting Started.

## Documentation

At the moment, self-documented component examples are all based on [Storybook](https://storybook.js.org/). For now at least, in order to view our Storybook stories you'll need to clone this repo, install all dependencies, then change into the packages/uikit directory and start Storybook with `pnpm storybook` or `npm run storybook`.

## Tailwind CSS Integration

Here's an example Tailwind CSS integration. Note that we have our own reset, and optional typography system and so the order of our imports is a little different from the usual 'Tailwind first' approach. The example below does NOT use the Tailwind CSS reset.

```css
@layer base, infonomic-base, theme, infonomic-theme, infonomic-functional,
  infonomic-typography, components, infonomic-components, overrides,
  infonomic-utilities, utilities;
@import "tailwindcss/theme.css" layer(theme);
/* @import "tailwindcss/preflight.css" layer(base); */
@import "tailwindcss/utilities.css" layer(utilities);

@custom-variant dark (&:is(.dark *));

@theme {
  --breakpoint-*: initial;
  /* 480px */
  --breakpoint-xs: 30rem;
  /* 640px */
  --breakpoint-sm: 40rem;
  /* 768px */
  --breakpoint-md: 48rem;
  /* 1056px */
  --breakpoint-lg: 66rem;
  /* our container component will set max width to common screen size */
  /* 1232px */
  --breakpoint-xl: 77rem;
  /* 1504px */
  --breakpoint-2xl: 94rem;

  --font-*: initial;
  --font-sans:
    'Inter', ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji',
    'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';
  --font-serif: Merriweather, Georgia, Cambria, 'Times New Roman', Times, serif;
  --font-display:
    Roboto, ui-sans-serif, system-ui, sans-serif, Apple Color Emoji,
    Segoe UI Emoji, Segoe UI Symbol, Noto Color Emoji;
  --font-mono:
    'Source Code Pro', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas,
    'Liberation Mono', 'Courier New', monospace;

  /* Brand palette access. If you plan to opt into the ShadCN compatibility
     layer (see below), keep these under the brand-* namespace so the short
     semantic names (primary, secondary, accent, muted, destructive) stay
     free for ShadCN-style utilities. If you are not using the compat layer,
     you can drop the brand- prefix and expose --color-primary etc. directly. */
  --color-brand-primary: var(--primary);
  --color-brand-secondary: var(--secondary);
  --color-brand-accent: var(--accent);
  --color-brand-noeffect: var(--noeffect);
  --color-success: var(--success);
  --color-info: var(--info);
  --color-warning: var(--warning);
  --color-danger: var(--danger);

  --color-theme-25: var(--theme-25);
  --color-theme-50: var(--theme-50);
  --color-theme-100: var(--theme-100);
  --color-theme-200: var(--theme-200);
  --color-theme-300: var(--theme-300);
  --color-theme-400: var(--theme-400);
  --color-theme-500: var(--theme-500);
  --color-theme-600: var(--theme-600);
  --color-theme-700: var(--theme-700);
  --color-theme-800: var(--theme-800);
  --color-theme-900: var(--theme-900);
  --color-theme-950: var(--theme-950);
  --color-primary-25: var(--primary-25);
  --color-primary-50: var(--primary-50);
  --color-primary-100: var(--primary-100);
  --color-primary-200: var(--primary-200);
  --color-primary-300: var(--primary-300);
  --color-primary-400: var(--primary-400);
  --color-primary-500: var(--primary-500);
  --color-primary-600: var(--primary-600);
  --color-primary-700: var(--primary-700);
  --color-primary-800: var(--primary-800);
  --color-primary-900: var(--primary-900);
  --color-primary-950: var(--primary-950);
  --color-secondary-25: var(--secondary-25);
  --color-secondary-50: var(--secondary-50);
  --color-secondary-100: var(--secondary-100);
  --color-secondary-200: var(--secondary-200);
  --color-secondary-300: var(--secondary-300);
  --color-secondary-400: var(--secondary-400);
  --color-secondary-500: var(--secondary-500);
  --color-secondary-600: var(--secondary-600);
  --color-secondary-700: var(--secondary-700);
  --color-secondary-800: var(--secondary-800);
  --color-secondary-900: var(--secondary-900);
  --color-secondary-950: var(--secondary-950);
  --color-accent-25: var(--accent-25);
  --color-accent-50: var(--accent-50);
  --color-accent-100: var(--accent-100);
  --color-accent-200: var(--accent-200);
  --color-accent-300: var(--accent-300);
  --color-accent-400: var(--accent-400);
  --color-accent-500: var(--accent-500);
  --color-accent-600: var(--accent-600);
  --color-accent-700: var(--accent-700);
  --color-accent-800: var(--accent-800);
  --color-accent-900: var(--accent-900);
  --color-accent-950: var(--accent-950);
  --color-gray-25: var(--gray-25);
  --color-gray-50: var(--gray-50);
  --color-gray-100: var(--gray-100);
  --color-gray-200: var(--gray-200);
  --color-gray-300: var(--gray-300);
  --color-gray-400: var(--gray-400);
  --color-gray-500: var(--gray-500);
  --color-gray-600: var(--gray-600);
  --color-gray-700: var(--gray-700);
  --color-gray-800: var(--gray-800);
  --color-gray-900: var(--gray-900);
  --color-gray-950: var(--gray-950);
  --color-canvas-25: var(--canvas-25);
  --color-canvas-50: var(--canvas-50);
  --color-canvas-100: var(--canvas-100);
  --color-canvas-200: var(--canvas-200);
  --color-canvas-300: var(--canvas-300);
  --color-canvas-400: var(--canvas-400);
  --color-canvas-500: var(--canvas-500);
  --color-canvas-600: var(--canvas-600);
  --color-canvas-700: var(--canvas-700);
  --color-canvas-800: var(--canvas-800);
  --color-canvas-900: var(--canvas-900);
  --color-canvas-950: var(--canvas-950);
  --color-background: var(--background);
  --color-foreground: var(--foreground);

  --grid-template-columns-auto-fit-240: repeat(auto-fit, minmax(240px, 1fr));
  --grid-template-columns-auto-fit-280: repeat(auto-fit, minmax(280px, 1fr));
  --grid-template-columns-auto-fit-320: repeat(auto-fit, minmax(320px, 1fr));
  --grid-template-columns-auto-fit-480: repeat(auto-fit, minmax(480px, 1fr));

  --shadow-slider: 0 0 0 5px rgba(0, 0, 0, 0.3);
}
```

## Optional ShadCN Compatibility Layer

The uikit ships an **opt-in** compatibility layer that exposes ShadCN-style semantic token names as aliases over our existing semantic tokens. This is useful if you're dropping AI-generated UI snippets (which typically reach for `bg-card`, `text-muted-foreground`, `border-border`, `ring-ring`, `bg-destructive`, etc.) into a Tailwind-consumer app.

The compatibility layer is additive. It does **not** change any existing uikit component or semantic token — it only adds a parallel `--shadcn-*` namespace that maps onto our tokens. In particular:

- `--shadcn-accent` maps to a subtle interactive surface (our `--surface-subtle-hover`), not our brand `--accent` palette. This matches ShadCN's convention.
- `--shadcn-muted` is a subdued surface (our `--surface-subtle-hover`), not our `--muted` text token.
- `--shadcn-primary` / `--shadcn-destructive` are high-emphasis action surfaces mapped to `--fill-primary-strong` / `--fill-danger-strong`.

The `--shadcn-*` aliases are defined inside `@infonomic/uikit/styles.css` and are always present — they're cheap. To make them resolvable through Tailwind utilities (`bg-card`, `text-primary-foreground`, etc.), add a second Tailwind `@theme` block in your consumer app after the main brand palette block:

```css
@theme {
  --color-background: var(--shadcn-background);
  --color-foreground: var(--shadcn-foreground);

  --color-card: var(--shadcn-card);
  --color-card-foreground: var(--shadcn-card-foreground);

  --color-popover: var(--shadcn-popover);
  --color-popover-foreground: var(--shadcn-popover-foreground);

  --color-primary: var(--shadcn-primary);
  --color-primary-foreground: var(--shadcn-primary-foreground);

  --color-secondary: var(--shadcn-secondary);
  --color-secondary-foreground: var(--shadcn-secondary-foreground);

  --color-muted: var(--shadcn-muted);
  --color-muted-foreground: var(--shadcn-muted-foreground);

  --color-accent: var(--shadcn-accent);
  --color-accent-foreground: var(--shadcn-accent-foreground);

  --color-destructive: var(--shadcn-destructive);
  --color-destructive-foreground: var(--shadcn-destructive-foreground);

  --color-border: var(--shadcn-border);
  --color-input: var(--shadcn-input);
  --color-ring: var(--shadcn-ring);

  --radius: var(--shadcn-radius);
}
```

Because this block registers `--color-primary`, `--color-secondary`, `--color-accent`, and `--color-muted` as Tailwind semantic utilities, make sure your brand palette uses the `--color-brand-*` names shown in the Tailwind example above so the two vocabularies don't collide.

Our TanStack example app in `apps/tanstack` demonstrates this pattern: the brand palette and core Tailwind theme registrations live in `tailwind.css`, and the opt-in ShadCN registrations live in a separate `tailwind-shadcn.css` that is imported after it.

## Questions or Comments?

Feel free to get in touch by reaching out to us at https://infonomic.io, or by posting questions, issues, or PRs to our github repo at https://github.com/infonomic/uikit

## License

Infonomic UI Kit is free software licensed under the MIT license.
For full details, please refer to the [LICENSE](LICENSE) and [COPYRIGHT](COPYRIGHT) files in this repository.

Copyright © 2025 Anthony Bouch and contributors.

### Major Contributors

- Anthony Bouch https://www.linkedin.com/in/anthonybouch/ anthony@infonomic.io
- David Lipsky https://www.linkedin.com/in/david-lipsky-4391862a8/ david@infonomic.io
