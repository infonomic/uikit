# Behaviour-layer independence fixes for `@infonomic/uikit`

Date: 2026-11-30
Status: Revised after two reviews. The first group (§3, §5.2, §6.1, §6.2, §8.1, §8.6, §8.7) is implemented and reviewed, on `fix/behaviour-layer-patch`, for release in 7.1.0; §12 records the checks. The ripple export (§7.3) is implemented and reviewed on the same branch, for the same release; §13 records its checks. The remaining items are open, each with the correction it needs before work starts.
Applies to: `packages/uikit` (stylesheets, contracts, class helpers, README), `fixtures/effect-ui`
Builds on: `specs/2026-11-30-framework-neutral-core-spec.md` (in force, released in 7.0.0)
Sibling plan: none. The work so far was small enough to record here.

7.0.0 made the kit's styling usable from any framework. The first outside host to
use it in earnest, an example site built on Effect UI, styled 20 components with
the `classes/*` entries and found that some stylesheets still assume Base UI's
timing, Base UI's DOM, or React. This spec lists every gap the host reported, the
evidence, the change, and how to check it.

Two reviews of the first draft checked each item against the kit source, Base UI
1.9 and the installed Effect UI snapshot. Most items held. Several proposed
changes did not, and each item below now says which.

## 1. Background

- **Host:** `hello-effect`, a Vite site using `@effect/ui` and `@effect/ui-kit`
  snapshot `1b89db4` with `@infonomic/uikit@7.0.0` from npm. Its `/kit` page draws
  Button, Tabs, Accordion, Input, Text area, Checkbox, Radio group, Select, Modal,
  Drawer, Dropdown (the Effect kit's Menu), Tooltip, Toast, Badge, Chip, Avatar,
  Alert, Loaders, Scroll area and Table with the kit's helpers. No React is
  bundled.
- **How the host checked its findings:** in Chrome 158, by reading attributes,
  computed styles and element sizes on every animation frame across an
  interaction. Items marked *reported, not re-checked* come from the adapter
  authors' notes.
- **Where each check runs.** There are two Effect projects, and a check must name
  the one it uses:
  - `fixtures/effect-ui` in this repo pins the older snapshot `2f268dc` and
    draws only Button and Modal.
  - `hello-effect` uses `1b89db4` and draws all 20 components. Checks of
    anything but Button and Modal run there, in a scratch copy with the new
    kit build swapped in and the matching workaround removed.
- **Host workarounds:** §10 lists them, so they can be removed as each fix ships.

## 2. Principle

The stylesheets should depend only on what the contract says a behaviour layer
provides: the parts, their state attributes, and the CSS variables listed as
adapter-supplied. In particular, a stylesheet should not depend on:

1. **When** the behaviour layer removes or hides an element after an exit. An
   end state must hold on its own.
2. **Which element** the behaviour layer uses for a part, beyond what the
   contract states. A positioner may be a plain `<div>` (Base UI) or a manual
   popover in the top layer (Effect UI), which brings browser default styles.
3. **React** for anything visual.
4. **Global element selectors** that reach outside the kit's own markup.

Two rules for the contract follow from how the guards work:

- A contract lists a state or a supplied variable only when the stylesheet reads
  it. `anatomy-contract` compares the two in both directions, so listing
  something the CSS does not consume fails the guard.
- Accessibility attributes that no selector reads (such as `aria-pressed`) are
  described in the part's prose, not in `states`.

## 3. Timing: end states that do not hold

### 3.1 Tabs: the outgoing panel stays visible while it exits. Done

- **Evidence:** the stylesheet hid a panel only under `[data-hidden]`. The Effect
  kit keeps the outgoing panel mounted with `data-ending-style` until its
  animations finish, so for one frame both panels showed. Base UI's `Tabs.Panel`
  carries the same attribute.
- **Change made:** `&[data-ending-style] { display: none; }` on the content part,
  and `data-ending-style` added to its `states`. The kit has no tab exit
  animation, so nothing is lost.

### 3.2 Accordion: the close does not hold, and in React never played. Done

- **Evidence, Effect:** the panel closed with a keyframe animation and the
  default fill mode, so it returned to full height for the frame before the
  Effect kit removed it.
- **Evidence, React (found while checking):** with the keyframe rule, the React
  accordion's close did not animate at all. Sampled per frame in Storybook, the
  panel stayed at 48px for three frames and was then removed, and
  `data-ending-style` was never seen on it. This was so before any change, so
  `animation-fill-mode: forwards` alone would not have fixed React.
- **Change made:** the transition pattern that Base UI's and the Effect kit's
  documentation both describe:
  `height: var(--accordion-panel-height); transition: height 300ms cubic-bezier(0.87, 0, 0.13, 1)`
  on the content, and `height: 0` under `[data-starting-style]` and
  `[data-ending-style]`. The content part's `states` are now
  `data-starting-style` and `data-ending-style` (no longer `data-open`).
- **Keyframes kept:** no rule uses `accordionSlideDown` or `accordionSlideUp`
  any more, but 7.0.0 published both names as keys of the class map, and those
  keys are covered by semver. Both `@keyframes` stay in the stylesheet, and a
  build check asserts that each is still a key of the map and of its
  declarations, and names a `@keyframes` rule in the shipped CSS.
- **Release note:** React accordions now animate closed. That is a visible
  change, and a fix.

## 4. DOM assumptions

### 4.1 Modal: the dialog role is on the full-viewport wrapper. Open

- **Evidence:** `modalContract` puts the dialog role on the full-viewport
  wrapper (Base UI `Dialog.Popup`). A behaviour layer treats a press outside the
  popup as an outside press, so a click beside the visible box never closes the
  modal. The React Modal works around this in code by comparing the event
  target with the popup. The Effect host fixed it by drawing the wrapper as the
  `viewport` part and the container as the `popup`.
- **Change:** describe the wrapper as the positioning layer (Base UI
  `Dialog.Viewport`, which 1.9 has) and the container as the popup, and move
  the React Modal to match.
- **What the first draft missed:** both libraries wait for the *popup's own*
  transitions before closing. The kit's 200ms fade is on the wrapper and the
  backdrop, and the container has none. With the container as the popup, the
  dialog can close before the fade finishes. The change must give the popup an
  exit of its own, or otherwise make the wait cover the fade. Checking that the
  viewport receives `data-ending-style` is not enough.
- **Verify, in React and in `hello-effect`:**
  - One element has the dialog role and an accessible name.
  - The exit fade plays to the end before the dialog is removed.
  - Escape closes it and focus returns to the trigger.
  - A click beside the box closes it; a click inside does not.
  - React only: `closeOnOverlayClick` still defaults to `false`, `true` still
    opts in, and a drag that starts inside the box and ends outside does not
    close it.
- **Host:** the host's wrapper-to-viewport mapping is its adapter, not a
  workaround. It stays after release.

### 4.2 Positioners drawn as popovers keep the browser's popover styles. Open

- **Evidence:** the Effect kit draws the Select, Tooltip and Menu positioners,
  and the Toast viewport, as manual popovers. The browser's `[popover]` styles
  then apply: `inset: 0`, `margin: auto`, `border`, `padding`, `background`,
  `overflow: auto` and `color`. The kit's select positioner sets only
  `z-index`; the tooltip and dropdown have no positioner part.
- **To re-check first:** the draft says a bottom-right toast viewport "stretches
  to the full viewport height". A popover with `inset: 0`, `margin: auto` and a
  fit-content height would be centred, not stretched. Record what the viewport
  actually does before writing the fix.
- **Change:**
  - A popover reset on positioner parts:
    `inset: auto; margin: 0; border: 0; padding: 0; background: none; overflow: visible; color: inherit;`.
    Apply it to the select positioner, and add `positioner` parts to the tooltip
    and dropdown contracts (`infonomic-tooltip-positioner`,
    `infonomic-dropdown-positioner`). The React components emit the new hooks.
  - The same reset on the toast viewport, with every edge set for each corner.
- **Verify:** in `hello-effect`, the popups and the toast stack have no extra
  border, padding, background or scrollbar. React is unchanged.

### 4.3 Select popup ignores the anchor's size variables. Open

- **Evidence:** Base UI and the Effect kit both set `--anchor-width` and
  `--available-height`, and `select.module.css` reads neither. *Reported, not
  re-checked.*
- **Correction:** the draft put `max-height` and `overflow-y: auto` on the
  popup. Both libraries scroll the *list* when there is one (the React Select
  renders `Select.List`), and the scroll arrows and keyboard navigation watch
  that element. Put the maximum height and the overflow on the list, and
  `min-width: var(--anchor-width)` on the popup. List each variable under
  `suppliedVariables` on the part that reads it.
- **Verify, in both select modes (item-aligned and popper), with enough items to
  scroll:** the popup is at least as wide as its trigger, the list scrolls
  inside the viewport, the arrow keys bring the last item into view, and the
  scroll arrows respond.

### 4.4 Tooltip arrow position. Dropped

The stylesheet does not set `position` on the arrow, but neither library needs
it to: Base UI sets `position: absolute` inline, and the Effect kit's
`Positioning.arrowStyle` writes it too. The host's own rule is a duplicate and
can be removed now.

## 5. Global leaks

### 5.1 `typography.css` styles every `<article>` on the page. Open, not a patch

- **Evidence:** `src/styles/typography/prose.css` gives a bare `article`
  `font-size: 1.25rem; line-height: 1.6` (1.125rem at another width), and also
  `overflow-wrap: anywhere`. Any host `<article>` gets both.
- **Corrections:**
  - The draft's selector `.prose article` does not match the kit's own Article
    story, which is `<article class="prose">`.
  - The change must say what happens to `overflow-wrap` as well as the size.
  - Any host with a bare `<article>` changes appearance, so this is not patch
    material. It needs the owner's decision on the selector and an "Upgrading"
    note.
- **Verify:** the Article story looks the same. An `<article>` outside the chosen
  selector inherits its parent's font size.

### 5.2 External-link icons use absolute URLs. Done

- **Evidence:** `.external-link::after`, in `styles/theme/defaults.css` and
  `styles/utils/utility-classes.css`, used `url("/external-link-light.svg")` and
  the dark twin, so each host had to serve the files from its root.
- **Change made:** both icons are inlined as `data:` URIs with the same path and
  colours. Hosts no longer need the files; the demo apps' copies in `public/`
  are now unused and can be removed separately.

## 6. Missing state styles and ARIA

### 6.1 Checkbox has no indeterminate style. Done

- **Evidence:** nothing styled `[data-indeterminate]`, which Base UI and the
  Effect kit both set on the root and the indicator.
- **Change made:** the root is filled and ringed as when checked. The indicator
  draws a dash with `::before`, so no second icon is needed in the markup, and
  the check mark stays hidden. `data-indeterminate` is in the `states` of the
  root and the indicator. The indicator must stay mounted while indeterminate;
  the contract says so.
- **New prop:** `indeterminate?: boolean` on the React `CheckboxProps`. The
  component already passed it through to Base UI, but the type did not declare
  it, so a TypeScript caller got TS2322.

### 6.2 Dropdown items have no disabled style. Done

- **Change made:** `[data-disabled] { opacity: 0.5; pointer-events: none; }` on
  the item, and `data-disabled` in its `states`.
- **Departure from the draft:** the draft also removed the highlight from a
  disabled item. It is kept, dimmed. Where a behaviour layer lets keyboard
  focus reach a disabled item, removing it would leave focus invisible.

### 6.3 Select has no label, value or icon parts. Open

- **Evidence:** `selectContract` has none of the three. Placeholder colour and
  chevron rotation are left to each host, and a select label sits 0px from its
  trigger against 4px for an input label.
- **Change:** add `value` and `icon` parts. The value reads `[data-placeholder]`.
  The icon rotates under its *own* `[data-popup-open]`, which both libraries set
  on the icon, so no ancestor selector is needed.
- **Label:** the React Select has no visible label today, only `ariaLabel`. A
  `label` part means a new prop, and the rendered label must name the trigger
  (checked in the accessibility tree), with the same spacing as an input label.

### 6.4 Chip sets `aria-selected` on a button. Open

- **Evidence:** `chip.tsx` sets `aria-pressed` and `aria-selected` on a
  selectable chip. `aria-selected` is not allowed on the button role.
- **Change:** emit `aria-selected` only when the chip's `role` allows it (the
  component accepts a `role` prop, and `option` is a valid one), and
  `aria-pressed` otherwise. Describe the pressed state in the contract's prose.
  Do not add `aria-pressed` or `data-pressed` to `states` unless a selector
  reads it.

### 6.5 Buttons have no pressed state in CSS. Deferred by the owner

`:active` only sets the focus ring colour, so a button without the ripple shows
no press. Left for later. If taken up:

- It changes how every button looks, so it is a minor, not a patch.
- Prefer a background token per variant, beside the existing hover tokens. A
  `translateY` would shift one half of a combo button or one member of a button
  group against its neighbours.
- `:active` covers Space but not Enter.

## 7. React-only visuals and behaviour

### 7.1 Status and close icons ship only as React components. Open

- **Evidence:** Alert and Toast use `InfoIcon`, `SuccessIcon`, `WarningIcon`,
  `DangerIcon` and `CloseIcon`, coloured by `icons.module.css`. Neither the
  paths nor the colours reach a non-React host.
- **Change:** a framework-neutral icon entry, such as `@infonomic/uikit/icons`,
  holding the SVG markup or path data for the status and close icons, with
  `infonomic-icon-<intent>` colour classes and their dark variants. Build the
  React icons from it. Document which icon each intent uses (Alert maps
  `primary` to the warning icon and `secondary` to info). The entry joins the
  React-free import guard.

### 7.2 Style-string helper. Dropped

Effect's `style()` takes an object, and
`h.div.style(loaderRingVariables({ size: 32, color: 'red' }))` type-checks
against the host's installed dependencies. The host can delete its `styleOf`
serialiser today. No new export is needed.

### 7.3 The button ripple is wired only into the React Button. Done

- **Evidence:** `src/lib/ripple.ts` had no React in it, and the build emitted
  `dist/lib/ripple.js`, but `exports` had no entry for it. The Astro button had
  the ripple commented out. The ripple also overwrote `position` inline on the
  button, removed its circle on a 500ms timer, and ran under
  `prefers-reduced-motion: reduce`.
- **Change made:**
  - **Entry:** `@infonomic/uikit/ripple` exports the `Ripple` class and
    `attachRipple(root)`. It imports nothing, and a build check holds it to
    that.
  - **`attachRipple(root)`:** one `pointerdown` listener on `root` ripples the
    nearest `.infonomic-button`: light on filled and gradient, dark on the
    others. It returns a function that detaches. Attaching to the same root
    twice still draws one ripple, and the listener stays until every caller
    has detached.
  - **Skips:** a disabled button (`disabled`, `data-disabled`,
    `aria-disabled="true"`), any mouse button but the main one, reduced
    motion, and `data-ripple="false"` on the button or an ancestor. The rules
    are one exported function, `canRipple`, which `Ripple.create` calls, so
    the React Button's own ripple follows them too.
  - **One answer per press across roots:** a press that reaches two attached
    roots (a container inside an attached document, as on an Astro page)
    draws one ripple. Each attachment still detaches on its own.
  - **Other windows:** the code takes the document, `getComputedStyle` and
    `matchMedia` from the element it is given, and does not use
    `instanceof Element`, so an iframe's document can be attached from its
    parent.
  - **One ripple per press:** the React Button keeps its own ripple and renders
    `data-ripple="self"`, which the shared listener skips. With
    `ripple={false}` it renders `data-ripple="false"`.
  - **`Ripple.create(event, color, target?)`:** takes the element to draw in,
    since `currentTarget` is the root under a delegated listener. The React
    call is unchanged.
  - **Inline styles stay in the script,** set only on a button that ripples.
    `position: relative` is now set only when the button is not already
    positioned, so an absolutely placed button no longer jumps on its first
    press.
  - **Cleanup:** the circle is removed when its animation finishes or is
    cancelled.
  - **Astro:** the Button attaches the listener to the document from a script,
    and `ripple={false}` renders `data-ripple="false"`.
  - **README:** a "Button ripple" section under "Using the kit with other
    frameworks".
- **Changed for React:** no ripple under reduced motion, and positioned buttons
  keep their position. Every React Button now carries a `data-ripple`
  attribute.

## 8. Contract and documentation gaps

1. **Drawer side. Done (documented).** The wrapper's description now says the
   drawer slides from the right edge, the only side the stylesheet supports.
   Side modifiers remain a possible feature.
2. **Toast intent. Open.** The toast has no intent hooks; intent reaches only
   the close button. Adding `infonomic-toast-<intent>` classes needs a design
   for what they show (an accent border, the icon colour of §7.1).
3. **Avatar size. Open.** The root is `width: 100%; height: 100%`, so it needs a
   sized wrapper. A `size` option or an `--avatar-size` variable would remove
   the need; which one is the owner's choice.
4. **Scroll area. Open, corrected.** The root takes its height from the host;
   say so in the contract. The draft asked to list `--scroll-area-thumb-height`
   and `--scroll-area-thumb-width` as `suppliedVariables`, but the stylesheet
   reads neither (Base UI sets the thumb size inline), so the guard would fail.
   Either the stylesheet reads them, or they are described in prose only.
5. **Radio indicator exit. Open, corrected.** The dot animates out under
   `[data-unchecked]`. That plays when the indicator stays mounted, or when the
   behaviour layer delays removal until animations finish, as Base UI does.
   The contract should say the indicator must outlive its exit, not that
   `keepMounted` is required.
6. **Checkbox label order. Done.** The label's description now says it must be
   a later sibling of the box, not a `<label>` wrapped around it.
7. **Testing hosts. Done.** The README now says a test runner needs the package
   inlined, with the Vitest setting.

## 9. Out of scope

- Swipe to dismiss toasts in the Effect kit, which has no swipe support in
  snapshot `1b89db4`.
- A masonry layout or any page-level styles of the host.
- Raising Effect UI's one-frame removal delay with Effect UI.

## 10. Host workarounds

In `hello-effect` (outside this repo), for whoever upgrades it.

**Remove now, with no kit change:**

| Item | Workaround | Where |
|---|---|---|
| 4.4 | `position: absolute` on the tooltip arrow | `src/pages/kit/demos/tooltip-demo.css` |
| 7.2 | Local `styleOf` serialiser; pass the object to `style()` | `src/pages/kit/demos/loaders-demo.ts` |

**Remove once the first group is released:**

| Item | Workaround | Where |
|---|---|---|
| 3.1 | `.infonomic-tabs-content[data-ending-style] { display: none }` | `src/style.css`, `@layer overrides` |
| 3.2 | `animation-fill-mode: forwards` on the closing accordion panel | `src/style.css`, `@layer overrides` |
| 6.1 | Indeterminate fill and icon rules; the dash icon in `check-icon.ts` is then unused | `src/pages/kit/demos/checkbox-demo.css` |
| 6.2 | `[data-disabled]` dropdown item style | `src/pages/kit/demos/dropdown-demo.css` |
| 8.7 | None to remove: `test.server.deps.inline` stays, and is now documented | `vite.config.ts` |

**Add once the ripple is released:** `attachRipple(document)`, imported from
`@infonomic/uikit/ripple`, in `src/main.ts`. One call covers every kit button
on the site.

**Still needed, until the open items ship:**

| Item | Workaround | Where |
|---|---|---|
| 4.2 | Popover resets on select, tooltip, menu positioners and toast viewport | `src/pages/kit/demos/{select,tooltip,dropdown,toast}-demo.css` |
| 4.3 | Anchor width and available height on the select | `src/pages/kit/demos/select-demo.css` |
| 6.3 | Select label margin, placeholder and chevron classes | `src/pages/kit/demos/select-demo.{ts,css}` |
| 7.1 | Copied icon paths and fill colours | `src/components/ui/intent-icon.ts`, `src/style.css` |
| 8.3 | `.demo-avatar` sized wrapper | `src/pages/kit/demos/avatar-demo.css` |

**Not a workaround:** the Modal adapter's wrapper-to-viewport, container-to-popup
mapping in `src/components/ui/modal.ts` stays (§4.1).

## 11. Release outline

- **First group (implemented):** §3.1, §3.2, §5.2, §6.1, §6.2, §8.1, §8.6, §8.7.
  CSS, contract text and docs, with no change to class names, and one added
  prop: `indeterminate` on the React Checkbox (§6.1). Under
  "Changed appearance": React accordions now animate closed, an indeterminate
  checkbox shows a dash, and a disabled dropdown item is dimmed. The reviewer
  recommends 7.1.0, since the release adds a public prop; the contract's
  `states` also changed for four parts.
- **Ripple (implemented and reviewed):** §7.3. A new export,
  `@infonomic/uikit/ripple`, so it belongs in the same 7.1.0.
- **Later, each after its correction above:** §4.1, §4.2, §4.3, §6.3, §6.4,
  §7.1, §8.2 to §8.5 (a minor), and §5.1 (needs an upgrade note).
- **Dropped:** §4.4, §7.2. **Deferred:** §6.5.

## 12. Results for the first group

Recorded 2026-11-30, on `fix/behaviour-layer-patch`.

**Automated.** Kit build, `typecheck` and `lint` pass. 272 tests pass with the
build checks (270 before):

- In `anatomy-contract`, the accordion expectations follow the new states, and
  the "variable read in `@keyframes`" case now runs on an inline stylesheet,
  since no accordion rule runs its keyframes any more.
- In `class-output`, a new build check covers the two accordion keyframe names
  (§3.2).

**Types.** The Indeterminate story's usage, written against the built React
entry (`dist/react.js`), type-checks under `nodenext` with `strict`. The same
file with an unknown prop fails with TS2322, so the check does reject
undeclared props. Stories are excluded from the kit's own `typecheck`, which
is how the missing prop went unnoticed at first.

**React** (Storybook, Chrome through Playwright, sampled on every animation
frame):

- **Tabs:** exactly one panel has a non-`none` display on every frame across a
  tab change.
- **Accordion:** closing runs 48px down to 0 over about 300ms with
  `data-ending-style` present, then the panel is removed. Opening runs 0 to
  48px. Before the change, closing showed 48px for three frames and then
  removal, with no animation.
- **Checkbox** (new Indeterminate story): with one of three ticked, the parent
  has `data-indeterminate`, `aria-checked="mixed"`, the checked fill and a
  10px by 2px dash, and the check mark is hidden. With all ticked it shows the
  check and no dash; with none, neither. Outlined and filled variants.
- **Dropdown** (story now has a disabled item): the disabled item has opacity
  0.5 and `pointer-events: none`; the others are unchanged.
- **External link:** the `::after` background is a `data:` SVG that decodes, and
  no request is made for an `external-link` file. Checked in the dark theme
  only, which is Storybook's default here.

**Effect** (`hello-effect` at `1b89db4`, in a scratch copy with this build
swapped in and the §3.1, §3.2, §6.1 and §6.2 workarounds removed):

- **Tabs:** one visible panel on every frame, including the three frames where
  the outgoing panel carries `data-ending-style`.
- **Accordion:** closing runs 66px down to 0 and holds at 0 for four frames
  until the panel is removed, with no return to full height. Opening starts
  from 0 under `data-starting-style`.
- **Checkbox:** "All toppings" has `data-indeterminate` on root and indicator,
  the checked fill and the dash.
- **Dropdown:** the disabled item is dimmed with `pointer-events: none`.

**Covered by the reviewer's pass**, not by the runs above: the external-link
icon decodes in the light theme; keyboard focus visibly highlights the dimmed
disabled dropdown item, so the dimmed highlight stays; an accordion close that
is interrupted reopens fully, in React and in Effect.

## 13. Results for the ripple (§7.3)

Recorded 2026-11-30, on `fix/behaviour-layer-patch`.

**Automated.** Kit build, `typecheck` and `lint` pass. 274 tests pass with the
build checks. Two are new: the `./ripple` entry is exported, built and imports
nothing; and the React Button's marker matches the one the shared listener
skips.

**Browser** (Chrome through Playwright; ripples counted as `span.ripple`
elements added per press, with the element under the pointer confirmed first):

- **React alone** (Storybook): a filled button gives one light ripple, an
  outlined one gives one dark ripple.
- **React with the shared listener attached twice to the document:** still one
  ripple per press on a React button. A React button with `ripple={false}`
  gives none, with the listener attached or not.
- **Plain buttons on the same page:** filled and gradient give one light ripple;
  outlined gives one dark; a press on a `<span>` inside a text link button
  ripples the button. None for: a `data-disabled` button, `data-ripple="false"`
  on the button, the same on an ancestor, the right mouse button, and an
  element that is not a kit button. A natively disabled button takes no
  pointer at all.
- **Position:** an absolutely positioned button ripples and stays
  `position: absolute`. A static one gets `position: relative; overflow: hidden`
  inline, and one that never ripples gets no inline style.
- **Cleanup:** no `span.ripple` is left 800ms after a burst of eight presses.
- **Detach:** with one of two attachments removed, one ripple; with both
  removed, none on plain buttons, and React buttons still ripple on their own.
- **Reduced motion:** no ripple on a React button or a plain one.
- **Effect** (scratch copy of `hello-effect` at `1b89db4`, with
  `attachRipple(document)` added to `src/main.ts`): filled gives a light
  ripple, outlined and text give dark, and nothing is left after a burst.
- **Astro** (demo app, `/components`): each of the four Astro buttons pressed
  gives exactly one ripple, light on filled and dark on outlined, so the
  component's script attaches once for the page.

**Review fixes.** A review of the first version reproduced three faults in
Chrome, all in event handling. Each is fixed and covered:

- **React bypassed the skip rules.** The React Button called `Ripple.create`
  directly, past the checks in the shared listener. The checks moved into
  `canRipple`, which `create` calls. In Chrome after the fix, a React Button
  draws 0 ripples for the right mouse button, with `aria-disabled="true"`, and
  inside `data-ripple="false"`, and 1 for an ordinary press.
- **Overlapping roots drew two ripples.** Each press is now answered once. In
  Chrome: with the document and a container both attached, 1 ripple; after
  detaching the container, 1; after detaching both, 0, while a React Button
  still draws its own.
- **An iframe's document did nothing.** In Chrome: attached from the parent,
  a button in the iframe draws 1 ripple, one with `data-ripple="false"` draws
  0, and after detaching, 0.

`tests/ripple.test.mjs` is the regression test: 22 cases against a small
stand-in for the DOM that defines no globals, so every element in it is
foreign in the way an iframe's is. It runs each skip rule down both paths (the
shared listener and a button that makes its own ripple), overlapping and
repeated attachments with independent detach, a second window with different
settings, positioning and cleanup. Removing the once-per-press check fails the
overlap case, and moving the rules back out of `create` fails the React cases.
The suite is now 296 tests.

Also checked in Chrome: an emulated touch tap on a plain kit button draws one
ripple.

**Reviewer's pass.** The reviewer rebuilt the kit, reran the 296 tests and
repeated the three cases in Chrome with the same results. An emulated pen
drew one ripple each on a plain button and a React button.

**Follow-up:** a hydrated React island inside an Astro page has not been
checked. The mixed case passes in Storybook, where React buttons and the
shared listener share a page.
