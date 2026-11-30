# Behaviour-layer independence fixes for `@infonomic/uikit`

Date: 2026-11-30
Status: Revised after two reviews. The first group (§3, §5.2, §6.1, §6.2, §8.1, §8.6, §8.7) is implemented and reviewed, on `fix/behaviour-layer-patch`, for release in 7.1.0; §12 records the checks. The remaining items are open, each with the correction it needs before work starts.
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

### 7.3 The button ripple is wired only into the React Button. Open, design first

- **Evidence:** `src/lib/ripple.ts` has no React in it, and the build emits
  `dist/lib/ripple.js`, but `exports` has no entry for it. The Astro button has
  the ripple commented out. The ripple also writes `position` and `overflow`
  inline on the button, removes its circle on a 500ms timer, and runs under
  `prefers-reduced-motion: reduce`.
- **Change:** a framework-neutral entry, such as `@infonomic/uikit/ripple`, with
  the `Ripple` class and `attachRipple(root)`: one `pointerdown` listener that
  ripples the nearest `.infonomic-button`. Light for filled and gradient, dark
  otherwise. It skips disabled buttons, non-main pointer buttons,
  `data-ripple="false"` and reduced motion, and removes the circle when its
  animation finishes. The Astro button uses it. The entry joins the React-free
  import guard.
- **To settle before implementing:**
  - **One ripple per press.** The React Button has its own `onMouseDown`
    ripple. On a page with both (an Astro page with a React island), a
    delegated listener would add a second. The design must rule that out.
  - **`position` and `overflow` stay in the script.** The draft moved them to
    `.infonomic-button` in the stylesheet. There, `position: relative` would
    override a host rule in the `components` layer that positions a kit
    button, and `overflow: hidden` would clip anything a host hangs outside
    one. Set them only on a button that ripples, as now.
  - **`Ripple.create` takes the element.** It reads `event.currentTarget`,
    which is the document under a delegated listener.
- **Verify:** exactly one ripple per press, including after a component
  remounts and on a mixed React and Astro page; none for `ripple={false}`,
  `data-ripple="false"`, a disabled button, or reduced motion; no `span` left
  behind after a burst of presses; the React ripple looks as before.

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
- **Later, each after its correction above:** §4.1, §4.2, §4.3, §6.3, §6.4,
  §7.1, §7.3, §8.2 to §8.5 (a minor), and §5.1 (needs an upgrade note).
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
