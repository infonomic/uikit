# Framework-neutral core for `@infonomic/uikit`

Date: 2026-11-30
Status: In force. Released in `@infonomic/uikit@7.0.0` (M0 to M4). M5, the Byline port, is separate work.
Applies to: `packages/uikit`, `apps/html`, `apps/astro`, `apps/tanstack`, and a new private Effect UI fixture outside the pnpm workspace
Sibling plan: [`2026-11-30-framework-neutral-core-plan.md`](2026-11-30-framework-neutral-core-plan.md), kept as the record of the work: tests, browser checks and review decisions.

This spec defines how the kit's styling becomes usable from any framework without
forking the CSS and without breaking existing React and Astro consumers. It is for
the agent implementing the work and the reviewer checking it. Effect UI
(`@effect/ui-kit`, pre-release) is the first outside consumer and is treated as an
experiment: it shapes the exports but does not gate releases.

## 1. Background

Findings from the audit of 6.9.1 and from a test app built against Effect UI snapshot
`2f268dc` and Base UI 1.9.0:

- The kit has 44 CSS Modules. None use `composes`, `@value` or import another module.
  Every module opens with the full layer statement and puts its rules in
  `@layer infonomic-components`, so layering travels with each file.
- Intent, variant and size reach the CSS as separate classes composed in each
  component. Intent classes set CSS variables that variant classes consume. State is
  mostly styled through Base UI's data attributes and CSS variables, but not always:
  some components turn a state prop into a class (`Chip` picks its filled or outlined
  module class from `selected`). A recipe must preserve such mappings.
- The build already emits, per component, a compiled stylesheet (`button_module.css`)
  and a plain ES class map (`button.module.js`). Neither is exported.
- Most rules carry a plain-class selector beside the module selector
  (`.button, :global(.infonomic-button)`). 27 modules are fully covered; 17 have rules
  with no plain-class selector. Example: `modal.module.css` gives
  `.infonomic-modal-backdrop` its layout and colour but not its
  `[data-starting-style]` / `[data-ending-style]` opacity rules.
- `./components.css` is built by a script that concatenates 14 hand-listed compiled
  modules.
- On the five components rendered in both libraries (Switch, Dialog, Menu, Select,
  Tabs), every public state attribute and CSS variable name Base UI emitted was also
  emitted by Effect UI on the same part. The probe recorded names, not variable
  values or transition timing. The other twelve Base UI components the kit uses were
  compared in source only.
- Two separate things were shown in the Effect test app, and neither is the final
  design: rendered Effect components were styled from raw `.module.css` files, and
  the precompiled class maps were shown to bundle but were not applied to rendered
  Effect components.

## 2. Decisions

1. Keep CSS Modules, the layer contract, the OKLCH scales, and intent and variant as
   separate concepts.
2. **Classes carry what the author chooses** (intent, variant, size, and other
   presentational options). **Data attributes carry what the behaviour layer
   reports** (open, checked, highlighted, disabled, side). Intent and variant do not
   move to data-attribute selectors.
3. Base UI's part anatomy and its state attributes and CSS variables are the kit's
   behaviour blueprint. The kit does not write its own headless behaviour. A
   behaviour library that uses a different attribute vocabulary needs a mapping in
   its adapter, not a change to the CSS.
4. Plain-class styling of hand-written markup is a supported feature. The
   `:global(.infonomic-*)` selectors stay.
5. The `./components.css` export stays and is generated from every component module.
6. The export approach is precompiled per-component CSS with a typed class map, plus
   a class recipe where a component composes choices.
7. General kit improvement comes first. The Effect UI fixture consumes the result.

## 3. Goals and non-goals

Goals:

- One packed artifact styles the same component from React, Astro, hand-written
  HTML and Effect UI, with the layer contract intact in each.
- Per-component loading for consumers that want it, and one stylesheet for those
  that do not.
- A stated compatibility promise (§5) that other adapters can rely on.
- Agent and maintainer guidance in this repo for the layer contract and for porting
  between this kit and `@byline/ui`.

Non-goals:

- Broadening the base scales (spacing, radius, padding). Opportunities found on the
  way are noted in the plan, not acted on.
- A published Effect UI adapter. The fixture is private.
- Reimplementing behaviour (pagination logic, clipboard state, theme provider) for
  other frameworks.
- Changes in the Byline repository. Porting is separate work needing the owner's
  go-ahead.
- A committed browser test suite (§8).

## 4. Architecture

Three layers:

1. **Tokens and global styles**: `reset.css`, `styles.css`, `typography.css`,
   `css-layers`. Unchanged.
2. **Core, per component, framework-neutral**:
   - the CSS Module;
   - a typed class map (local name to generated class name), for consumers that
     need the raw names;
   - a class recipe where the component composes author choices, for example
     `buttonClasses({ intent, variant, size, fullWidth })`. A component that only has
     parts (Modal) ships a typed part helper and no recipe;
   - an anatomy contract: its parts, the plain class for each, and the state
     attributes and CSS variables an adapter must supply on each part.

   **Public hooks are an adapter requirement.** Every element an adapter renders
   for a documented part carries that part's plain class (`infonomic-modal-backdrop`)
   as well as the generated one, so a host rule targeting the plain class reaches
   it in every framework. To make this the default rather than a convention, recipes
   and part helpers return the full class string, plain hook included. An adapter
   that builds classes from the raw map alone does not meet the contract.
3. **Adapters**: `./react` (Base UI) and `./astro` consume the core. The Effect UI
   wrappers live in the fixture app.

Each adapter preserves every public hook and selected module key it emits today,
and adds any documented `infonomic-*` hook it is missing. React `Button` emits
`infonomic-button`, `infonomic-button-filled` and so on beside the module classes;
Astro `Button` emits bare `button`, `filled`, `md`, `primary` and no `infonomic-*`
hooks. After this work Astro `Button` emits both: its existing bare hooks, so host
selectors that use them keep working, and the documented `infonomic-*` hooks from
the shared recipe, so `.infonomic-button` works for Astro hosts as promised. The
bare hooks are adapter-specific legacy and are kept by the Astro adapter, not by
the recipe.

## 5. Compatibility promise

Covered by semver from the release that ships the new exports:

- the plain class names (`infonomic-button`, `infonomic-button-filled`, ...);
- the keys of each typed class map;
- each component's part anatomy;
- the state attributes each part's styles consume, and the CSS variables an adapter
  or behaviour library must supply (for example `--anchor-width`,
  `--accordion-panel-height`), together with the documented theming variables.

Not covered:

- generated class-name hashes. They may change between releases because each map
  ships with its matching stylesheet. Consumers must not hard-code them;
- custom properties a module uses internally (for example the ring loader's
  `--_size`).

## 6. Public exports

Existing exports (`./react`, `./astro`, `./reset.css`, `./styles.css`,
`./typography.css`, `./components.css`, `./css-layers`) keep their paths and
behaviour, except that `./components.css` grows to cover every module.

New, additive exports (final subpath names are settled in the first milestone):

- per-component class map, recipe or part helper, typed, importing its own compiled
  CSS;
- per-component CSS-only subpaths for consumers that load stylesheets without JS
  imports. These ship; M1 only settles their names.

`./components.css` is generated from the module list on disk, not a hand-kept list.
A module is excluded only by an explicit, commented entry.

React-free use, as two separate requirements:

- **Bundle (required).** The Effect fixture builds without importing React, and its
  production bundle contains no React or Base UI code. Checked by inspecting the
  bundle.
- **Install (recorded, not required).** `react` and `react-dom` are required peers,
  and the kit depends directly on `@base-ui/react` and `react-day-picker`, which
  declare their own React peers. Making the kit's peers optional would not by itself
  give a React-free install. M1 records what the package manager installs and warns
  about for an Effect-only consumer. Any dependency or peer change is decided on
  that evidence and is not assumed by this spec.

## 7. Plain-class support

- Every rule that styles a part through a module class also matches the documented
  plain class, including state rules (`[data-starting-style]`, `[data-checked]`,
  `:disabled` and the like) and dark-theme rules.
- Close the gaps in the 17 partially covered modules.
- Stated exceptions, documented in the README: `calendar` (its classes map onto
  react-day-picker's DOM) and `icons` (React SVG components). Others only with a
  reason recorded in the guard's allowlist.
- `apps/html` stays as the demo and fixture for this feature. It loads only the
  public stylesheets and uses only documented plain classes and state attributes.
- The legacy global sheets in `src/styles/components/` (`hamburger.css`,
  `fade-in-lift.css`, and the unimported `loaders.css`) predate the modules. The plan
  checks for remaining users of the `.component--*` classes and either removes each
  sheet or records why it stays. Removal of a sheet that ships in `styles.css` is a
  breaking change and is batched accordingly.

## 8. Verification

Kept lean. No browser suite is committed, consistent with this repo's existing
practice of running browser checks from uncommitted tooling.

Committed guards (node tests, PostCSS-based, beside `tests/css-layers.test.mjs`):

1. **Plain-class coverage.** For every module rule with a module-class selector,
   a selector for the corresponding plain class exists with the same state and
   context. Fails on the Modal backdrop case in §1. Allowlist for the §7 exceptions.
2. **Public class output.** For each component given a recipe, and a matrix of
   props: (a) each adapter still emits every public hook and selects every module
   key it did before the change (including state-derived ones such as Chip's);
   (b) each adapter emits the documented `infonomic-*` hooks for the part; and
   (c) every generated class it emits exists in the stylesheet shipped with it.
   Additions under (b) are expected for Astro and are not failures. Hash values
   are not compared: Astro compiles raw modules in the host today, and moving it to
   the packaged map may change them.
3. **Anatomy contract.** The state attributes in each module's selectors, and the
   variables it reads that an adapter must supply, match its written contract. The
   contract lists adapter-supplied and theming variables explicitly; internal
   custom properties are ignored.
4. **Generated stylesheet.** `./components.css` contains every module not on the
   exclusion list, and its first-appearance layer order is the contract's (extends
   the existing build check).

Milestone checks, run by hand with uncommitted tooling and recorded in the plan:

- All four consumers install the same packed tarball in isolation. The demo apps
  resolve the kit through `workspace:*`, so the checks run against copies of them
  outside the workspace with the tarball installed, not against the workspace link.
- Computed styles for Button and Modal in each consumer (§9, M1 lists what each
  renders), in light and dark, development and production builds, including the
  Modal open and close transition.
- In each consumer, a host rule in `@layer overrides` that targets a documented
  plain hook (`.infonomic-modal-backdrop`, `.infonomic-button`) and changes one
  property; confirm the computed value. Then apply a utility for the same property
  directly on that element and confirm the utility wins. In Astro the target is the
  native kit `Button`, so the hand-written Modal markup cannot mask a missing hook.
- For Effect UI: public TypeScript types resolve, the bundle check in §6 passes,
  the install result is recorded, and server rendering through a bundler works or
  its failure is recorded.

## 9. Milestones

**M0. Docs and agent guidance.** No behaviour change.
- `AGENTS.md` at the repo root with a `CLAUDE.md` pointer: the layer contract and
  where its canonical text lives (the package README), the classes-versus-attributes
  rule, plain-class support, the guard commands, and Byline porting.
- Byline porting guidance: the intended rule is that both the `@layer` names and the
  public class hooks take the kit's own prefix (`infonomic-*` here, `byline-*`
  there), and that Byline's rules sit in its `byline-components.primitives` / `.cms`
  sublayers. Byline currently has leftovers that break this rule (its `Alert` still
  styles `.infonomic-alert`); the owner has confirmed these are omissions to be
  fixed in Byline, not a convention. Until they are, a port checks the hooks on both
  sides for the component involved rather than assuming a clean prefix swap.
- Agent commands and skills under `.claude/` and `.agents/`, adapted from
  `bylinecms.dev` where they fit this repo, alongside the existing release command.
  The plan lists each file.
- Correct the README's porting sentence, which says the `.infonomic-*` hooks are not
  renamed. Remove
  `specs/2026-11-20-css-layer-contract-plan.md`, which is marked temporary.

**M1. Pattern proof on Button and Modal.** Settles the export design before any
kit-wide work.
- Recipe and typed map for Button; typed part helper for Modal; anatomy contracts
  for both; plain-class gaps closed in both; new exports, including the CSS-only
  subpaths, for these two only.
- What each consumer renders:

  | Consumer | Button | Modal |
  |---|---|---|
  | React (`apps/tanstack`) | kit `Button` | kit `Modal` |
  | Astro (`apps/astro`) | kit `Button` | hand-written Modal markup with documented plain classes and state attributes (the Astro entry has no Modal) |
  | HTML (`apps/html`) | hand-written markup | hand-written markup, as above |
  | Effect UI (fixture) | `@effect/ui-kit` `Button` with the recipe | `@effect/ui-kit` `Dialog` with the part helper |

- The HTML and Astro Modal markup loads Modal's CSS-only subpath in M1, because
  `./components.css` does not include Modal until M2. M2 repeats the HTML check
  against the aggregate stylesheet.
- All four pass the §8 milestone checks from one packed tarball.
- The Effect UI fixture lives outside the pnpm workspace (for example
  `fixtures/effect-ui/`, which `pnpm-workspace.yaml`'s `packages/**` and `apps/**`
  do not match), with its own lockfile, installing the kit from the tarball and
  Effect UI from a pinned snapshot SHA. Release CI runs a workspace-wide
  `pnpm install`; a fixture inside `apps/` could block publication if the snapshot
  became unavailable.
- Output: confirmed subpath names, the recorded install result and any dependency
  decision it leads to, and a per-component checklist the rollout follows.

**M2. Plain-class delivery.** Generated `./components.css` from all modules, the
coverage guard, gaps closed in the remaining modules, README section for the
feature and its exceptions.

**M3. Core rollout.** Remaining components in order: portable as-is, then those
needing small changes (combo-button, loaders, shimmer, drawer, tooltip,
control-buttons, where the recipe also returns style variables or the adapter keeps
some markup). Add `[data-disabled]` beside `:disabled` where a module styles disabled
state. Calendar, datepicker, icons and fade-in-lift are decided individually and may
stay React-only.

**M4. Release.** Exports for all covered components, changeset, README and upgrade
notes. Additive work ships as a minor. Anything breaking found on the way (legacy
sheet removal, a hook that cannot be preserved) is collected into one major rather
than released piecemeal.

**M5. Byline port.** Out of scope here; listed so the rollout is shaped as
mechanical per-component steps. Renaming Byline's leftover `.infonomic-*` hooks to
`.byline-*` belongs with that work and is a breaking change for Byline hosts that
target the old names.

## 10. Risks and open questions

- **Effect UI is pre-release.** Part names, the class builder and the top-layer
  overlay model can change. Only the fixture's wrappers should break. The fixture is
  pinned, outside the workspace and out of the release install path; re-running the attribute comparison
  against a newer snapshot is a manual step.
- **Parity is partly unverified.** Five components were rendered; variable values
  and transition timing were not compared; Field-state attributes appear only on
  Effect's `Field` parts in source.
- **Anatomy differences that can affect selectors.** Effect UI renders overlays in
  the top layer in place rather than through a body portal, adds a presentational
  first child inside portals and positioners, and has no focus-guard spans. Kit
  rules must not depend on `:first-child` or sibling position in those parts.
- **Astro hosts.** A host that installs the kit from npm must list it in
  `vite.resolve.noExternal`, and needs both halves of the layer-order integration.
  Found in M1; the README must say so.
- **Server rendering.** The map modules import CSS, which plain Node cannot load
  without a bundler.
- **Plain-class state on hand-written markup** only works if the author also writes
  the state attributes. The README must say so.
- **Settled in M1:** the subpaths are `@infonomic/uikit/classes/<name>` and
  `@infonomic/uikit/css/<name>.css`.
- **Open:** whether to reduce what an Effect-only consumer installs. M1 recorded
  that the kit's dependencies bring in React, Base UI and others, with no peer
  warnings and none of it in the bundle (see the plan's results); fate of each
  legacy global sheet (M2).
