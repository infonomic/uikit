# Framework-neutral core — implementation plan

Spec: [`2026-11-30-framework-neutral-core-spec.md`](2026-11-30-framework-neutral-core-spec.md).
Section references (§) are to the spec.
Status: Complete for M0 to M4, released in `@infonomic/uikit@7.0.0`. Kept as the record of the work. M5 is not started.

Working rules for every milestone:

- Branch from `develop`. One milestone per branch; conventional commits matching
  history (`feat(scope): …`, `docs: …`, `chore(release): …`).
- Before calling a milestone done: `pnpm --filter @infonomic/uikit build`, `test`,
  `test:css-build`, `typecheck`, `lint`.
- Existing exports and component props do not change. New exports are additive.
- Browser checks use uncommitted tooling in the session scratchpad (Playwright
  driving the system Chrome, as for the layer contract work). Record results in the
  "Results" section at the end of this file.

## M0. Docs and agent guidance

No behaviour change. Can merge on its own.

1. `AGENTS.md` at the repo root. Short, with links rather than copies:
   - layout (packages/uikit, apps, specs convention `-spec.md` / `-plan.md`) and
     the build, test and release commands;
   - the layer contract: the order, "every sheet opens with the full statement",
     "no unlayered or `!important` declarations", the `@scope` root-selector rule.
     Canonical text is `packages/uikit/README.md` "CSS cascade layers";
   - classes for author choices, data attributes for behaviour state (§2.2);
   - plain-class support is a feature: a rule added for a module class also gets
     its `:global(.infonomic-*)` selector, state rules included (§7);
   - adapters attach the plain hook for every documented part (§4);
   - Byline porting (§9 M0 wording): own prefix for layers and hooks on each side,
     Byline's `primitives` / `cms` sublayers, known leftovers, check hooks on both
     sides.
2. `CLAUDE.md` at the repo root: `@AGENTS.md`, then a short "Claude Code
   workflows" list of the commands and skills below, as Byline's does. `AGENTS.md`
   carries the guidance.
3. README: correct the porting sentence at the end of "Verification" in both
   `README.md` files (root is a synced copy of the package README).
4. Delete `specs/2026-11-20-css-layer-contract-plan.md`.
5. Agent tooling, brought over from `bylinecms.dev` and adapted. Nothing is copied
   verbatim: each file is rewritten for this repo's names, commands and
   conventions.

   | File | Source | Adaptation |
   |---|---|---|
   | `.claude/commands/release.md` | already here | Kept as is |
   | `.claude/rules/conventional-commits.md` | Byline | Examples from this repo's history; `specs:` type kept; DCO section removed (this repo has no sign-off check and no signed-off commits); trailer policy per the owner's answer |
   | `.claude/skills/git-commit/SKILL.md` + `.claude/commands/commit.md` | Byline | No `-s`; follows the rule file |
   | `.claude/skills/github-pr/SKILL.md` + `.claude/commands/create-pr.md` | Byline | `infonomic/uikit`, base `develop`; Byline's DCO and issue conventions removed |
   | `.claude/commands/push.md` | Byline | As is |
   | `.claude/commands/typecheck.md`, `lint-fix.md` | Byline | As is (same root scripts) |
   | `.claude/commands/test.md` | Byline | Rewritten: `pnpm test`; one file with `node --test`; `test:css-build` after a build |
   | `.agents/skills/commit`, `push`, `source-command-typecheck`, `source-command-lint-fix` (with `agents/openai.yaml` where Byline has one) | Byline | Same adaptations as their `.claude` counterparts |
   | `.agents/skills/release` | this repo's `.claude/commands/release.md` | New: the same single-package release flow written as a skill. Byline's lockstep multi-package release is not used |

   Not brought over: `/document` and the `writing-docs` skill (they encode
   Byline's `docs/` structure and `pnpm docs:check`; this repo's documentation is
   the README), `.claude/launch.json` (Byline's database and webapp launchers), and
   `.claude/settings.json` (not requested; a shared permission allowlist can be
   added separately).

## M1. Pattern proof: Button and Modal

### 1a. Baseline

Before touching components, record for Button and Modal, per adapter and for a
prop matrix (every intent × variant × size, `fullWidth`, plus the Modal parts): the
public hooks emitted and the module keys selected. Store as a fixture the 1d guard
reads. For React, render with `react-dom/server`; for Astro, derive from the
`class:list` in the `.astro` source (no Astro renderer in the test).

### 1b. Core files

- `src/components/button/button.classes.ts`: `buttonClasses({ intent, variant,
  size, fullWidth })` returns the full class string: `infonomic-button`,
  `infonomic-button-${intent|variant|size}`, and the module classes. Imports
  `./button.module.css` and the existing `@types/button`. No React import.
- `src/widgets/modal/modal.classes.ts`: `modalClasses.backdrop`, `.wrapper`,
  `.container`, `.header`, `.content`, `.actions`, each the plain hook plus the
  module class. No recipe function.
- Each file also re-exports the raw map as `styles`.
- Anatomy contracts as data beside them (`button.contract.ts`,
  `modal.contract.ts`): parts, plain class per part, state attributes consumed,
  adapter-supplied variables, theming variables. Typed by one shared
  `ComponentContract` type. The 1d guard and the docs read these.
- Check d.ts output: `tsconfig.build.json` includes only `react.ts`,
  `declarations.d.ts` and `css-layers.ts`. The new files need declarations emitted
  whether or not `react.ts` reaches them; add them (or a glob) to `include`.

### 1c. Adapters and CSS

- React `Button` and the Modal parts call the new helpers. Output unchanged.
- Astro `Button` and `IconButton`: keep the bare `button`, variant, size, intent
  hooks in the component, and add the recipe's output (§4).
- `modal.module.css`: add plain-class selectors for the two rules that lack them
  (backdrop and wrapper `[data-starting-style]` / `[data-ending-style]`). Check
  `button.module.css` needs none (audit: 38 of 38 covered).
- Do not add `[data-disabled]` yet; that is M3.

### 1d. Guards

Add to `packages/uikit/tests/`, run by the existing `test` script:

- `plain-class-coverage.test.mjs` (§8.1), scoped in M1 to button and modal through
  an explicit module list that M2 replaces with "all, minus allowlist".
- `class-output.test.mjs` (§8.2 a, b, c) against the 1a fixture.
- `anatomy-contract.test.mjs` (§8.3) for the two contracts.

### 1e. Exports

- Proposed names, to confirm here and then freeze:
  - `@infonomic/uikit/classes/button` → `dist/components/button/button.classes.js`
    with `types`;
  - `@infonomic/uikit/css/button.css` → the compiled `button_module.css`.
  Because components live under `components/`, `widgets/` and `loaders/`, a single
  wildcard cannot map both. Generate the `exports` entries from the files on disk
  in a small build script rather than hand-listing them, and fail the build if two
  components share a name.
- Confirm `sideEffects: ["**/*.css"]` still keeps the CSS when only the classes
  entry is imported.
- `pnpm pack` and inspect the tarball contents.

### 1f. Effect UI fixture

- `fixtures/effect-ui/`: own `package.json`, lockfile and `.npmrc` if needed; not
  matched by `pnpm-workspace.yaml`. Vite, `effect`, `@effect/ui` and
  `@effect/ui-kit` from one pinned pkg.pr.new SHA, the kit from the packed tarball
  (path dependency on the `.tgz`; document the two commands in its README).
- Thin wrappers: `Button` (kit `Button` + `buttonClasses`), `Modal` (kit `Dialog`
  + `modalClasses`; backdrop, popup as the full-viewport wrapper, container inside,
  as in the React component).
- `tsconfig` with `strict` and `exactOptionalPropertyTypes`; `tsc --noEmit` must
  pass against the kit's published types.
- Confirm biome and turbo ignore the directory.

### 1g. Milestone checks (hand-run, recorded below)

Per §8 and the §9 M1 table. In order:

1. Build, pack. Copy `apps/tanstack`, `apps/astro`, `apps/html` to the scratchpad,
   replace `workspace:*` with the tarball, install each in isolation.
2. Add to each copy, and to the fixture: a page with Button and Modal (per the
   table), a host rule in `@layer overrides` on `.infonomic-button` and
   `.infonomic-modal-backdrop`, and a Tailwind utility for the same property on the
   same element (the fixture needs Tailwind added for this, or a hand-written
   rule in `@layer utilities`; say which was used).
3. For each consumer, dev and production, light and dark: computed styles for the
   Button (background, colour, min-height, radius) and Modal (backdrop position
   and colour, wrapper layout, container surface), the backdrop opacity during
   open and close, the override value, then the utility value. The four consumers
   must agree with each other.
4. Fixture only: grep the production bundle for React and Base UI; record what
   `pnpm install` installed and warned about; try `HtmlServer.renderToHtml` through
   Vite SSR and record the outcome.

### 1h. Output

Frozen subpath names; the install record and any dependency decision; a
per-component checklist for M3 distilled from what 1b to 1d actually needed.
Update the spec's open questions accordingly.

## M2. Plain-class delivery

1. Replace `scripts/task-merge-vanilla-components-css.js` with a generator that
   takes every compiled module in `dist`, minus a commented exclusion list
   (`calendar`, `icons` to start), in a stable order. Output path and the
   `./components.css` export are unchanged.
2. Close coverage gaps, module by module, largest first: control-buttons, select,
   spinner, drawer, pagination, tooltip, autocomplete, ellipses, ring,
   combo-button, text-area, then the single-rule cases. For each, decide the plain
   name for any part that has none and add it to the component so hosts get the
   hook too.
3. Widen the coverage guard to all modules minus the allowlist. Extend the
   existing build check to assert the aggregate contains every non-excluded module.
4. Legacy sheets in `src/styles/components/`: search this repo, Byline and the
   known host sites for `.component--hamburger` and `.component--fade-in-lift`.
   Remove a sheet only if unused; otherwise leave it and note the user. Removal is
   breaking, so if any goes it is parked for the major (M4). Delete the unimported
   `loaders.css` and commented imports regardless.
5. `apps/html`: extend the page to cover the newly supported components it can
   show statically, including a Modal with state attributes written by hand.
   Repeat the M1 HTML check against the aggregate stylesheet.
6. README: a "Plain HTML and class hooks" section: how to load, the class
   vocabulary, that state needs the state attributes written by the author, the
   exceptions.

## M3. Core rollout

Apply the M1 checklist per component, one commit each, guards extended as each
lands. Order:

1. No composition, part helper only: accordion, avatar, container, section, table,
   tabs, dropdown, select, autocomplete, radio-group, checkbox-group, label,
   help-text, error-text, input-adornment, input-password, toast, pagination,
   scroll-area, scroll-to-top, hamburger, timeline, button-group, copy-button.
2. Recipe: badge, card, chip (keep the `selected` mapping), checkbox, input,
   text-area, alert.
3. Recipe that also returns style variables, or adapter keeps markup: combo-button,
   ring, ellipses, spinner, shimmer, drawer, tooltip, control-buttons.
4. Decide individually, default React-only with the reason in the README:
   calendar, datepicker, icons, fade-in-lift.

Alongside: where a module styles `:disabled`, add `[data-disabled]` to the same
rule (and its plain-class selector). Astro components move to the helpers as their
React counterparts do, keeping their existing bare hooks.

Scale-broadening opportunities noticed on the way go in a list at the end of this
file, not into the code.

## M4. Release

1. Changeset. Minor if everything is additive. If M2 step 4 or anything else
   produced a breaking change, hold those commits for a separate major.
2. README: "Using the kit from another framework" (classes entry, CSS-only entry,
   the adapter requirement, the anatomy contracts, the compatibility promise in
   §5), with the Effect fixture named as an experiment.
3. Release through the existing flow (`/release`).
4. Set the spec's status to "In force". This plan is kept beside the spec as the
   record of the work.

## M5. Byline

Not planned here. Hand over the M1 checklist and the list of Byline's leftover
`.infonomic-*` hooks found while porting.

## Results

_Filled in as milestones complete: commands run, what was observed, and anything
that differed from the spec._

### M0 (2026-11-30, branch `docs/agent-guidance`)

- Written as planned. `pnpm --filter @infonomic/uikit test`: 8 pass, 2 skipped
  (the build checks). Root and package READMEs identical after the porting fix.
- `push.md`, `typecheck.md`, the `.agents` `push` and `source-command-typecheck`
  skills and the `commit` and `push` `openai.yaml` files are unchanged from Byline;
  everything else was rewritten.
- `.agents/skills/release` points at `.claude/commands/release.md` as the single
  source rather than duplicating its 200 lines.
- Run directly at the repo root, Biome's formatter wanted to insert a blank line
  after the opening `---` of front matter in the command and skill files (the
  existing `release.md` included), which would break it. `pnpm lint` does not reach
  these files because it runs per workspace package, but `.claude` and `.agents`
  are now excluded in the root `biome.jsonc`, as `.changeset/*.md` already is.

### M1 (2026-11-30, branch `feat/core-button-modal`, stacked on `docs/agent-guidance`)

**Frozen subpath names**

- `@infonomic/uikit/classes/<name>`: the class helpers, the raw typed map
  (`<name>Styles`) and the anatomy contract (`<name>Contract`). Importing it loads
  the component's stylesheet.
- `@infonomic/uikit/css/<name>.css`: the same compiled stylesheet on its own.
- `scripts/build-core-exports.js` builds flat `dist/classes/` and `dist/css/`
  directories from every `*.classes.ts`, so `package.json` carries two static
  wildcard exports instead of generated entries. It fails on a duplicate name.
  It also writes `<name>.module.css.d.ts` beside the compiled map, which is what
  gives the published map exact keys.

**Committed guards** (`pnpm --filter @infonomic/uikit test`, 19 source tests;
`test:css-build`, 23 with the build checks; all pass; `typecheck` and `lint` clean)

- `plain-class-coverage`: scoped to button and modal. Run against the pre-change
  Modal stylesheet it reports the two transition rules, so it catches the case it
  was written for.
- `class-output`: baseline recorded from the built React components before the
  change (`tests/fixtures/class-output.json`, regenerate with
  `tests/helpers/record-class-output.mjs`). The matrix varies intent, variant and
  size one at a time rather than as a full product, because they map to
  independent classes.
- `anatomy-contract`: discovers every `*.contract.ts`.
- The tests load kit source that imports CSS through `tests/helpers/css-stub.mjs`
  (`node:module` `registerHooks`).

**Adapter changes**

- React `Button`, `IconButton` and the Modal parts build their classes from the
  helpers. New, additive hooks: `infonomic-button-full-width`,
  `infonomic-button-square`, `infonomic-button-round`.
- Astro `Button` and `IconButton` keep their bare hooks and add the
  `infonomic-*` ones. They now import the packaged class map, not the raw
  module: `IconButton` needs `.button.square` from the same compiled sheet as
  `Button`. Other Astro components still compile raw modules in the host.
- `modal.module.css`: plain-class selectors added to the backdrop and wrapper
  transition rules. `button.module.css` needed none.

**Four-consumer check** (hand-run; scratchpad copies of the three demo apps and
`fixtures/effect-ui`, each installed in isolation from the same tarball; Chrome
through Playwright; development server and production build; light and dark)

| | React | Astro | HTML | Effect UI |
|---|---|---|---|---|
| Button computed style (fill, text colour, min-height) | reference | same | same | same |
| `infonomic-button*` hooks present | yes | yes, plus bare `button filled md primary` | hand-written | yes |
| `@layer overrides` on `.infonomic-button` (radius 0) | applied | applied | applied | applied |
| Utility on the same element wins | yes (Tailwind `rounded-full`) | yes (hand-written rule) | yes (hand-written rule) | yes (hand-written rule) |
| Six Modal parts found by plain hook | yes | yes | yes | yes |
| Backdrop, wrapper, container computed style | reference | same | same | same |
| `@layer overrides` on `.infonomic-modal-backdrop` | applied | applied | applied | applied |
| Backdrop opacity with / without `data-starting-style` | 0 / 1 | 0 / 1 | 0 / 1 | 0 / 1 |
| Real open and close sets starting and ending attributes | yes | n/a (static markup) | n/a (static markup) | yes |

Differences seen, all from the host and not the kit: Tailwind's `rounded-full`
computes to a larger radius than the stand-in rule; the React demo maps the
kit's shadow token through its Tailwind theme, so the container shadow differs;
class order differs in hand-written markup.

Deviations from the spec's wording:

- Only the React demo has Tailwind. Astro, HTML and the fixture used a
  hand-written rule in `@layer utilities`.
- The utility check was run on Button only. The React `Modal` has no way to put
  a class on its backdrop, so "a utility on the same element" could not be
  applied there in every consumer. The override check ran on both.
- The transition was checked by setting the attribute and reading the settled
  opacity, plus observing that a real open and close sets both attributes in
  React and Effect UI. Interpolated values mid-transition were not sampled.

**Effect UI fixture**

- Type-checks under `strict` and `exactOptionalPropertyTypes` against the
  tarball's types, including assertions that the class maps are not `any` and
  have exact keys (`src/types.check.ts`).
- Production bundle: 222 kB JS, no React or Base UI code (searched for
  `react-dom`, `react.element`, `react.transitional`, `base-ui`, `useState`,
  `__CLIENT_INTERNALS`: none).
- Install: pnpm reported no peer warnings, but the kit's dependencies bring in
  `react`, `react-dom`, `@base-ui/react`, `react-day-picker`, `motion`,
  `date-fns`, `zod`, `zod-form-data`, `prism-react-renderer`, `clsx` and
  `npm-run-all` (186 packages in the store for the fixture). None reach the
  bundle. **Decided (owner, 2026-11-30):** leave as is; splitting the package
  is a larger change than this experiment justifies. `npm-run-all`, a build
  tool that was listed under `dependencies`, moved to `devDependencies`; the
  fixture's tarball and lockfile were refreshed after that move.
- Server side: the class helpers load through Vite's SSR module loader. Plain
  Node cannot import them (`Unknown file extension ".css"`), as expected. The
  reviewer rendered the fixture page with `HtmlServer.renderToHtml` through a
  temporary Vite SSR entry, dialog closed and open: both produced the Button
  hook, and the open render the Modal backdrop and container hooks.

**Found on the way**

- **Astro hosts must bundle the kit.** Installed from a tarball (as from npm),
  every page using a kit `.astro` component failed with
  `Unknown file extension ".astro"` until the host added
  `vite.resolve.noExternal: ['@infonomic/uikit']`. This predates this work and
  does not show in the workspace, where the link is bundled anyway. The demo
  app now sets it; the README needs to say so (M4).
- **The Astro demo had neither half of the layer-order integration.** On a page
  where `global.css` was the first stylesheet, Astro's dev server produced an
  order with `infonomic-base` last, and the reset's transparent button
  background beat the component fill. The existing demo pages were right only
  because a component stylesheet happened to load first. `apps/astro` now has
  the head statement and the PostCSS plugin, and its build output opens with
  the full order. Whether an Astro production build shows the same fault
  without the integration was not tested.
- pnpm 12.21 was the version on PATH for the isolated installs; the repo pins
  11.5.2.

**Done ahead of plan, at the owner's request**

- `npm-run-all` moved from `dependencies` to `devDependencies`.
- README brought up to date now rather than in M2 and M4: the layer paragraph in
  "Other key points" (it showed a superseded order), the classes-versus-attributes
  rule, class hooks, new "Astro" and "Plain HTML and class hooks" subsections
  under Getting Started, and "Using the kit with other frameworks" (helpers,
  adapter requirement, compatibility promise, install versus bundle). M2 and M4
  now only need to update the coverage lists there.
- AGENTS.md: the framework-neutral entries must stay free of React. The build
  check now follows every built `*.classes.js` through its imports and fails if
  one reaches a package or a non-helper module (24 tests with the build checks).

**Changes after the M1 review**

The reviewer found three gaps by mutating the code; each now has a regression
test that fails on the mutation.

- *The plain-class guard accepted a wrong public hook* (swapping the primary and
  secondary selectors passed), and its classifier used a shared `/g` regex with
  `.test()`, so the same selector alternated between true and false. The guard
  now translates each module selector into the plain selector the contract
  documents for it and requires that selector in the same rule. Contracts gained
  `moduleClass` per part, and `modifiers` became module-class-to-plain-class
  maps, so the mapping lives in one place. Coverage now applies to every module
  that has a contract; the hand-kept list is gone.
- *The anatomy guard lost a state from one part when another part declared it.*
  States are now compared per part in both directions, as are variables: a
  variable a part reads that nothing in the kit sets must be documented on that
  part, and a documented one must be read there.
- *Exact map keys were lost under TypeScript `nodenext` resolution*, which looks
  for `x.module.d.css.ts` where `bundler` looks for `x.module.css.d.ts`. The
  build writes both. The fixture's `typecheck` now runs the type assertions
  under both resolutions; removing the new file makes the `nodenext` run fail.

Consequence for M2: closing a module's plain-class gaps under the guard needs
that module's contract (parts and classes) first, so M2 writes the contracts
and M3 adds the helpers and adapter changes.

State after the review changes: 25 source tests, 30 with the build checks, all
passing; `typecheck` and `lint` clean; fixture type-checks under both
resolutions and builds from the refreshed tarball.

**Checklist for each component in M3**

1. Read the React and Astro components; list every class they emit today,
   bare hooks included. Record the baseline before changing anything.
2. `<name>.contract.ts`: parts, plain class and module class per part,
   modifiers as module-class-to-plain-class maps, states, adapter-supplied and
   theming variables. The guards then check the module against it.
3. `<name>.classes.ts`: a part map always; a recipe function only if the
   component composes author choices. Re-export the raw map and the contract.
   No framework imports.
4. Close plain-class gaps in the module; the coverage guard picks it up from
   the contract.
5. Switch the React component to the helpers. Keep its own extra hooks.
6. Switch the Astro component, if there is one, to the packaged helpers in the
   same commit as any sibling that shares its module, and keep its bare hooks.
7. Extend the class-output baseline and tests.
8. Build; run `test`, `test:css-build`, `typecheck`, `lint`.

### M2 (2026-11-30, branch `feat/plain-class-delivery`, stacked on M1)

**Guards, following the M1 review**

- Accordion was done first, as the reviewer suggested. It needed two additions,
  each with a regression test: CSS nesting is resolved before selectors are
  compared (`&[data-open]` inside `.content, :global(...)`), and a variable read
  inside `@keyframes` is charged to the part whose rule runs that animation.
- A contract no longer needs a `.classes.ts` beside it; the build script requires
  one only for a published `classes/` entry. `description` became optional and
  `moduleClass` optional for a part that is a hook only (Accordion's root).
- New reverse check: a plain selector must correspond to a module selector in
  its rule. This catches a plain selector written with a class that is not a
  documented hook.

**Contracts**: 42 of 44 modules. Calendar and icons have none and are excluded
from the bundle, each with its reason in the script and the test. A test fails if
any other module lacks a contract. The contracts for the 39 modules added here
were generated from a hand-written table of parts and options, with states and
variables read from the stylesheet, then checked by the guards. They have no
part descriptions yet; M3 adds those with each component's helpers.

**Stylesheet changes**

- Plain selectors added where a module selector had none: 153 selectors across
  13 modules (pagination 60, control-buttons 26, drawer 15, select 13, spinner
  12, input 7, tooltip 7, autocomplete 6, combo-button 4, ellipses 4, ring 3,
  text-area 2, datepicker 1).
- New public class names for parts and options that had only a module class:
  - control buttons: `infonomic-control-button-{xs,sm,md,lg,xl}`,
    `infonomic-control-button-icon`,
    `infonomic-directional-button-{up,down,left,right}`;
  - pagination: `infonomic-pagination-{number,first,previous,next,last}-button`,
    `-ellipses`, `-mobile-toggle`, `-active`, `-rounded-{left,right}`,
    `-{dashboard,default,classic}`;
  - select: `infonomic-select-popup-{xs,sm,md,lg,xl}`;
  - autocomplete: `infonomic-autocomplete-popup-{sm,md,lg}`;
  - text area: `infonomic-text-area-{outlined,filled}`;
  - drawer: `infonomic-drawer-{medium,wide}`, `infonomic-drawer-depth-{0,1,2}`;
  - tooltip: `infonomic-tooltip-arrow-{fill,outer-stroke,inner-stroke}`.
- Plain selectors that could never match documented markup, corrected: toast's
  entry animations used `.infonomic-toast-viewport.top-right` (4); input's
  underlined sizes and adornments used `.infonomic-input-underlined.input-sm`
  and similar (7); pagination's variants used `.infonomic-pagination-items.dashboard`
  (4). The wrong selectors were replaced, not kept.
- Tooltip: its four open-animation rules ended in a bare `:global` to keep the
  shared keyframe names unhashed. Adding a second selector to those rules made
  the compiler hash the names, which would have broken the animation. They now
  use `animation-name: global(name)`; the compiled output is the same as before.
- Compiled declarations compared with the previous commit for all 44 module
  stylesheets: identical in 42. Pagination and drawer carry the same
  declarations repeated, because the compiler emits the plain selectors as
  separate rules there.

**Delivery**

- `./components.css` is generated from every compiled module minus the two
  exclusions: 42 stylesheets, about 110 kB minified (it was 14 stylesheets,
  30 kB).
- `css/<name>.css` now exists for all 42 contracts, not only for components
  with helpers.
- Build checks assert the bundle and each `css/` entry style every documented
  part.

**Checks**: 151 source tests, 157 with the build checks, all passing;
`typecheck` and `lint` clean. `apps/html` gained badges, more button variants,
a filled text area and a Modal driven by state attributes from a short script;
checked in Chrome against the generated bundle (computed styles, and the
backdrop mid-fade on close). The four-consumer matrix was not rerun.

**Deviations and decisions for review**

- The plan said to add each new plain name to its React component in M2. That
  is deferred to M3: a survey showed about twenty components that do not emit
  hooks their stylesheets already document (radio group, select, timeline,
  shimmer and others), and the helpers M3 introduces emit them by construction.
  Until then the new names work for hand-written markup but are not on the React
  components' elements.
- The legacy global sheets stay. `.component--hamburger` is used by the Astro
  demo and by Byline's `host-tanstack-start`; `fade-in-lift.css` belongs to the
  exported `FadeInLift` component. The unimported `loaders.css` was deleted.

**Fixed at the owner's request after M2 (2026-11-30)**

- Two hook names corrected. These are renames of public class names, so they
  go in the release notes as breaking for anyone who used the old ones in
  hand-written markup or host CSS; no kit component emitted either:
  - checkbox error text: `infonomic-dropdown-error-text` is now
    `infonomic-checkbox-error-text`;
  - text area underlined variant: `infonomic-text-area--underlined` is now
    `infonomic-text-area-underlined`.
- Variables that were read but never set (found by the anatomy guard):
  - The plain class `infonomic-chip-text` (module class `text`) now gets its
    colours from each intent (`--fill-<intent>-text`,
    `--fill-<intent>-text-hover`, `--text-<intent>`), as Button's text variant
    does. This affects markup that uses that class. The React `Chip` is
    unchanged: its `variant` prop is behavioural, and it picks the filled or
    outlined class from `selected`, never `text`. Release notes should describe
    it as a fix to the plain class, not to the React component.
  - Input's label and help text, and checkbox's label, now read
    `--label-color` and `--help-text-color` with fallbacks (`--text` and
    `--muted`, the values the `Label` and `HelpText` components use). Visible
    change: the input's own help text is muted, where it inherited before.
  - Input's and autocomplete's underlined background reads
    `--input-variant-underlined` with a `transparent` fallback. No visible
    change.
  - The three are documented in the contracts as optional theming variables,
    and the guard now requires any such variable to be read with a fallback.
    The guard's list of known defects is gone.
- Checked in Chrome on hand-written markup: text chips take the danger and
  primary colours, the input label matches body text, help text is muted, the
  underlined input background is transparent.

**Changes after the M2 review**

- *The filled text area in the HTML demo was not filled.* A text area is an
  input with adjustments: the React component puts the Input classes on it for
  the same variant and intent, and the fill and border come from those. The
  contract type gained `composes`, the TextArea contract states it and says
  `css/input.css` is needed beside `css/text-area.css`, the README explains it,
  and the demo markup is corrected. A test checks every `composes` target exists.
- *The Input colour hooks missed the React Input*, which renders `Label` and
  `HelpText`. Those two stylesheets now read `--label-color` and
  `--help-text-color` with the same fallbacks, and their contracts document the
  hooks.
- *Shared modifiers were documented on one part only.* A modifier can now
  belong to several parts, and the anatomy guard reports a modifier used on a
  part that does not document it. Pagination documents its variant and rounding
  classes on every button, Input its variant on both adornments, and
  ControlButtons its sizes on all three buttons (that one from the component,
  since the size rules name no part). Regression test included.
- Checked in Chrome, React-rendered markup beside hand-written markup, once
  with the bundle and once with the individual `css/` entries, same results in
  both: the filled text area has the same tinted background, zero borders and
  padding as React `<TextArea variant="filled">`; with `--label-color` and
  `--help-text-color` set on an ancestor, the React Input's label and help text,
  the React Checkbox's label and the hand-written parts all take the override;
  without it they keep the default text and muted colours.

State after the review changes: 154 source tests, 160 with the build checks,
all passing; `typecheck` and `lint` clean.

### M3: where to start (written 2026-11-30, end of the M2 session)

State: M0, M1 and M2 are committed on three stacked local branches,
`docs/agent-guidance` → `feat/core-button-modal` → `feat/plain-class-delivery`.
Nothing is pushed. M3 has not started. Branch M3 from
`feat/plain-class-delivery`.

**Decided (owner, 2026-11-30): a generic factory, with an escape hatch. Refined
by the reviewer the same day: the factory is internal, and the public API keeps
the M1 shape.**

The first proposal was to make the factory's output the public API
(`badgeClasses.root({ intent })`, `modalClasses.backdrop()`), changing the two
unreleased M1 helpers to match. The reviewer's objection, which the implementing
agent agrees with: the contracts say which classes exist, but only partly how a
component's props select them. Four cases from the existing components:

| Component | What the helper needs that the contract does not hold |
|---|---|
| Badge | An omitted `intent` means `primary`. The default lives in the component. |
| Button | `fullWidth` is a boolean. Typing it from the modifier map would give the string literal `'fullWidth'`. |
| Select | The caller passes `size: 'sm'`; the popup's module key is `popup-sm`. Exposing the key would leak a CSS naming detail. |
| Chip | The public `variant` is behavioural; `selected` decides between the filled and outlined classes. |

So:

- **The factory has one job:** given a contract, a class map, a part and a set
  of choices (module keys), assemble that part's plain hooks and the matching
  generated classes. It knows nothing about component props, defaults or state.
- **Each component exports the shape that suits it**, built on the factory:
  - a function where the caller makes choices, applying the component's own
    defaults and translating public option values to module keys:
    `badgeClasses()`, `badgeClasses({ intent: 'danger' })`,
    `buttonClasses({ intent, variant, size, fullWidth })` (signature unchanged
    from M1);
  - a precomputed string where a part takes no choices: `modalClasses.backdrop`
    (unchanged from M1);
  - for a multipart component, a mix: `selectClasses.popup({ size: 'sm' })`
    beside fixed parts.
- **Component behaviour stays explicit** in the component's helper file, reusing
  the factory: Chip's `selected` mapping, TextArea's composition with Input,
  the loaders' inline variables.
- This is the escape hatch as well: nothing forces a component through a
  generated shape.

**Prototype before rollout, then stop for review.** Prove the factory on three
components that cover the cases:

1. **Badge**: a default.
2. **Modal**: static parts; output must equal the current strings.
3. **Select**: translating a public option value to a module key.

Plus two checks:

- **Button** keeps its existing signature and output; its M1 baseline and tests
  are the compatibility check.
- **TextArea**: its compiled class map has no `filled` or `outlined` key, because
  those local rules are empty and the compiler drops them (the map holds only
  `text-area` and `underlined`). The plain hooks are still documented and Input
  supplies the variant styling. The helper must keep the plain hook, add the
  composed Input classes, and never emit the string `undefined`. Add a test for
  exactly that.

The React-free import guard must follow the shared factory module: helpers may
import it, and it may import nothing from the React side.

**Work in M3**

- Record a class-output baseline for each component before changing it
  (`tests/helpers/record-class-output.mjs`). Components that render inside a
  portal cannot be server-rendered; take those from the source, as Modal's was.
- Switch the React components, and the Astro ones, to the helpers. About twenty
  React components do not yet emit hooks their contracts document; a survey is
  in the M2 results above. Astro components keep their bare hooks.
- Add part descriptions to the 39 generated contracts.
- Add `[data-disabled]` beside `:disabled` where a module styles disabled state.
- Reviewer handoff after the group that returns style variables or keeps markup
  in the adapter (combo-button, loaders, shimmer, drawer, tooltip,
  control-buttons).

### M3 prototype (2026-11-30, branch `feat/core-rollout`, stacked on M2)

Uncommitted, for review. Rollout to other components has not started.

**The factory**: `src/core/part-classes.ts`, internal (no package export, not
in `react.ts`). `createPartClasses(contract, styles)` returns
`part(name, choices)`, where `choices` maps an option of that part to one of
its module keys, typed from the contract. Output is the plain hooks (part, then
each choice in the order given) followed by the generated classes for the
same. Rules it applies:

- an option set to `undefined`, `null` or `false` adds nothing;
- a documented choice with no key in the class map keeps its plain hook and
  adds no generated class (the TextArea case);
- a choice the contract does not document adds nothing, where the M1 Button
  helper would have emitted `infonomic-button-bogus undefined`;
- a part with no `moduleClass` is its hook alone; an unknown part throws.

**Helpers**

| Component | Public shape | What the helper adds to the factory |
|---|---|---|
| Badge (new) | `badgeClasses({ intent })` | the `primary` default |
| Modal | `modalClasses.backdrop` and so on, unchanged | nothing; strings are identical to M1 |
| Select (new) | `selectClasses.popup({ size })` beside five fixed strings | `size: 'sm'` becomes the module key `popup-sm` |
| Button | `buttonClasses({ intent, variant, size, fullWidth, shape })`, unchanged | defaults; `fullWidth` boolean to the `fullWidth` key |
| TextArea (new) | `textAreaClasses({ variant, intent, error })` | composes Input's root for the same variant and intent, `error` to Input's `error` key |

React `Badge` and `Select` now build their classes from the helpers. Select
gains the documented hooks it did not emit: `infonomic-select-positioner`,
`-popup`, `-popup-<size>`, `-list`, `-scroll-arrow`.

**Tests**: 167 source tests, 175 with the build checks, all passing;
`typecheck` and `lint` clean.

- `tests/part-classes.test.mjs`: the factory rules above, and that the file
  has no run-time import.
- `class-output`: Badge, Select and TextArea against baselines recorded from
  the build before the change (Select's from source, as it renders in a
  portal); Modal's strings compared exactly; a build check that calls the five
  built helpers and requires every generated class in the matching stylesheet
  and no `undefined`; every `classes/` entry has declarations and there is one
  per helper file; the React-free guard follows `core/part-classes.js` and
  requires every helper to reach it.
- The CSS stub used by the source tests answered any key, which hid exactly
  the TextArea defect. It now gives each module the keys the compiler gives it
  (local classes that have declarations, plus camel-case aliases), and a build
  check compares those keys with the compiled maps.
- Mutation: making the factory push a missing class as a string fails three
  tests (two in `part-classes`, the TextArea one in `class-output`).
- The typed `choices` were checked with a throwaway file of `@ts-expect-error`
  lines (wrong value, wrong option, wrong part, a module key passed where the
  public value belongs, choices on a part with none). It is not committed: the
  build compiles every `.ts` under `src`.

**Browser** (React demo in development, Chrome through Playwright, a temporary
route, since removed): Badge default and danger, Select `size="sm"` opened,
TextArea `variant="filled"`. Every part carried its plain hook and generated
class, no `undefined` token anywhere on the page, no page errors. Computed
styles applied on each part (popup surface and radius, positioner `z-index:
50`, item padding, indicator absolutely positioned, filled text area tinted
with no top border). `@layer overrides` rules on
`.infonomic-select-popup-sm`, `.infonomic-select-list` and
`.infonomic-badge-danger` all took effect; the first two could not have
matched before this change. The scroll arrows did not render (a two-item
list does not scroll), so their hook was checked in source only.

**Changes outside the helpers**

- `tsconfig.build.json` includes `src/**/*.classes.ts`. Declarations were
  emitted only for files `react.ts` reaches, so a helper not yet used by a
  React component (TextArea's) had a `classes/` entry with no types.
- `record-class-output.mjs` keeps entries already in the fixture. Recording
  again had started to absorb hooks added since M1 into Button's baseline.

**Deviations and questions for review**

- *Button's class order changed.* The same tokens, but the factory's order
  (all hooks, then all generated classes) replaces M1's (`fullWidth` and
  `shape` interleaved at the end, variant before intent). Unreleased, and
  order has no effect on the cascade.
- *React and Astro TextArea are not switched.* The prototype asked for the
  helper and its test. Two things to settle when they are: the React
  component emits `infonomic-text-area-<intent>`, which no contract documents
  (keep it in the component as its own extra hook, or document it); and it
  does not emit the `infonomic-input*` hooks the contract says a text area
  carries, which the helper adds.
- *`infonomic-select-container`* (the wrapper `div`) stays in the React
  component. It could become a hook-only part of the contract, as Accordion's
  root is.
- *Select's trigger* is a `Button`; `selectClasses` has no trigger part and
  its doc comment points to `buttonClasses`.
- The Effect UI fixture was not rebuilt against a fresh tarball.

**Changes after the prototype review**

The reviewer kept the factory and the public shapes, and found two defects.
Each now has a check that fails on the original code.

- *TextArea's published types needed React's.* `TextAreaClassOptions` took
  `Intent` and `Variant` from `inputs/@types/input.ts`, which also imports
  `ReactNode`. The styling options moved to `inputs/@types/input-options.ts`,
  free of React; `input.ts` re-exports them, so existing imports are unchanged.
  Two guards:
  - source: every `*.classes.ts` and `*.contract.ts` is followed through its
    imports, `import type` included, and may reach no package;
  - build (`tests/packed-consumer.test.mjs`): packs the kit, unpacks the
    tarball into an empty temporary `node_modules` (no React, no
    `@types/react`, nothing installed, so it runs offline) and type-checks a
    consumer of every `classes/` entry under `nodenext`, `strict`,
    `exactOptionalPropertyTypes` and `skipLibCheck: false`. Before the fix it
    failed with TS2307 on `input.d.ts`.
- *The CSS stub left out local keyframe names*, which the compiler hashes and
  exports in the same map (Accordion's `accordionSlideDown`, and five other
  modules). The stub now includes them, and the key comparison runs over all
  44 modules, not only those with helpers. All match. Removing the keyframe
  handling fails the check on Accordion.

Decided at the review, for the rollout:

- **TextArea**: when the wrappers switch, React keeps
  `infonomic-text-area-<intent>` as its own compatibility hook; the helper
  expresses intent through the composed Input classes. Astro keeps its bare
  hooks in its adapter.
- **Select**: `infonomic-select-container` becomes a hook-only part of the
  contract, exposed as `selectClasses.container`.
- **Button**: the reordered class string is accepted. Compatibility is tested
  by token membership, as the baseline tests already do.

Also confirmed by the reviewer: the Effect fixture builds against a fresh
prototype tarball with no React or Base UI in its production JavaScript; in
Chrome a 100-item Select rendered one scroll arrow on opening and both after
scrolling, each with `infonomic-select-scroll-arrow` and the generated class.

State after the review changes: 168 source tests, 177 with the build checks,
all passing; `typecheck` and `lint` clean.

### M3 rollout, groups 1 to 3 (2026-11-30, branch `feat/core-rollout`)

Uncommitted, for review at the handoff the plan sets after the group that
returns style variables or keeps markup in the adapter.

**Coverage**: 41 of the 42 contracts now have a `<name>.classes.ts` and a
`classes/<name>` entry. Every React component and every Astro component that
has a stylesheet builds its classes from its helper; none imports a class map
directly. DatePicker has a contract and no helper (group 4, below).

**Helper shapes**

- Part map of strings (no choices): accordion, avatar, container, section,
  table, tabs, dropdown, button-group, checkbox-group, label, input-password,
  scroll-area, timeline, tooltip, modal.
- Part map with functions where a part takes choices: select, autocomplete,
  radio-group, copy-button, hamburger, toast, pagination, card, chip, checkbox,
  input, alert, shimmer, control-buttons, drawer.
- A single recipe function for a one-part component: button, badge, text-area,
  help-text, error-text, input-adornment, scroll-to-top.
- A second export for CSS variables set as inline style:
  `loaderEllipsisVariables`, `loaderRingVariables`, `loaderSpinnerVariables`
  (`{ size, color }`) and `comboButtonVariables({ intent })`. Each returns a
  plain `Record<string, string>`. Shimmer's width, height and radius are
  ordinary inline styles and stay in the adapter, as does its markup for
  several lines and the SVG of the control buttons.

**Contract changes** (unreleased, so not breaking)

- Hook-only parts for hooks the React components already emitted, so every
  adapter can obtain them: Select `container`; Dropdown `trigger`, `group`,
  `label`, `subtrigger`; Table `body`.
- RadioGroup: the `column` and `row` parts became a `root` part
  (`infonomic-radio-group`) with a `direction` option. They are one element.
- Alert: `alert-with-title` was a `layout` option of the root; it is a part of
  its own (`withTitle`), because it is an inner element.
- Pagination `shape` became `roundedLeft` and `roundedRight`, and Input
  `adornment` became `startAdornmentPadding` and `endAdornmentPadding`: in both
  an element can take both classes, and the factory takes one choice an option.
- `data-disabled` documented on Button, Chip, Input, Autocomplete's input and
  the five Pagination buttons (below).

**`[data-disabled]`**: added beside each of the 36 `:disabled` selectors in
button, chip, autocomplete, input and pagination, module and plain selector
alike.

**React-free option types**: `inputs/@types/checkbox-options.ts`, split from
`checkbox.ts` as `input-options.ts` was. The other helpers' types were already
free of React.

**Hooks the React components keep as their own** (emitted today, not in a
contract): Label `label`; ErrorText `error-text`; Timeline's bare names
(`timeline`, `timeline-root`, `time-line-icon`, ...); Pagination's bare names
(`pagination-root`, `pagination-number`, `active`, ...); ComboButton's bare
`combo-button-*`; ControlButtons' `infonomic-control-button`, `control-button`,
`play`, `stop`, the direction and the size; Toast `infonomic-toast`; Chip
`infonomic-chip-<behavioural variant>`, `selected`, `disabled`, `removable`;
CopyButton `infonomic-copy-button-<variant|intent>`; TextArea
`infonomic-text-area-<intent>` and `text-area-wrapper`. Astro components keep
their bare hooks (`help-text`, `error-text`, `input`, `checkbox`, the option
values, ...) and add the documented ones.

**Tests**: 262 with the build checks, all passing; `typecheck` and `lint`
clean.

- `tests/class-helpers.test.mjs` applies to every helper, driven by its
  contract: the exports, one entry a part, the plain hook and generated class
  on every output, only documented hooks and keys, no `undefined`, every
  documented hook producible from the cases in `tests/helpers/helper-cases.mjs`,
  and CSS-variable functions returning only documented variables or kit tokens.
  It also fails if any component imports a class map that has a helper.
- Scenes (`tests/helpers/scenes.mjs`): a server render of each component across
  its options, recorded element by element before the component changed
  (`scenes` in the fixture). The build check requires every element to keep
  every hook and module key it had, and every generated class to be in the
  bundle. 33 scenes.
- The packed-consumer check covers all 41 entries without React installed.

**Visible changes** (every module class a rendered element gained was listed
by diffing the scenes; these are the ones with an effect)

- *Table footer.* React's `Table.Footer` emitted Tailwind utilities and neither
  the hook nor the module class. It now has `infonomic-table-footer` and the
  stylesheet's footer rule; the Tailwind classes are kept, and win where
  Tailwind is present. A host without Tailwind sees the footer styled for the
  first time.
- *Directional button icon.* The stylesheet's rule for the arrow
  (`fill: white`) targeted the module's `icon` class, but the component wrote
  the literal class `icon`, so the rule never matched. The SVG now carries the
  real class and the arrow is white, as the stylesheet intended.
- *CopyButton* no longer emits `infonomic-copy-button-undefined` when `variant`
  or `intent` is not passed.
- Accordion's item and header and CopyButton's root gained their generated
  class; the same rules already reached them through the plain hook.

**Browser** (React demo in development, Chrome through Playwright, a temporary
route, since removed): dropdown (open), autocomplete (open), tooltip (open),
toast, drawer (open), directional button, table footer, pagination, radio
group, checkbox, input, alert, chip, combo button, ring loader, shimmer. All 51
hooks looked up were present with a generated class beside them where the part
has styles; computed styles applied (popup surfaces, `z-index`, the reversed
checkbox, the filled input and its error border, the toast viewport's corner,
`--ring-color` and `--loader-ring-size` set inline); no `undefined` token on
the page. One console message, from Base UI and not from this change:
`Drawer.Popup` expects a `Drawer.Viewport`.

**Found on the way, not changed**

- `Alert` throws when `intent="noeffect"` and `icon` is on: it has no icon for
  that intent and renders `undefined` as a component.
- `Drawer` renders `Drawer.Popup` without a `Drawer.Viewport` (the Base UI
  message above).
- `Select`'s trigger passes the Tailwind class `whitespace-nowrap`, and
  `Table.Footer` Tailwind utilities, from inside the kit.
- `src/astro.js` imports from `components/forms/`, which does not exist in
  `src` (the files are in `components/inputs/`).

**Not done yet in M3**

- Part descriptions for the generated contracts.
- Group 4: calendar, icons and fade-in-lift stay React-only. DatePicker has a
  helper for its own parts (see the review changes below).
- The Astro demo and the Effect UI fixture were not rebuilt against this
  state, and the four-consumer matrix was not rerun.

**Changes after the groups 1 to 3 review**

The reviewer kept the factory, the variable helpers and the revised contract
shapes, and asked for three adapter fixes, one stronger test and a DatePicker
helper. State afterwards: 268 tests with the build checks, all passing;
`typecheck` and `lint` clean.

- *Input and Checkbox did not put their own hooks on the shared children they
  render.* React and Astro `Input` now pass `infonomic-input-label` to the
  Label and `infonomic-input-help-text` to the HelpText; React and Astro
  `Checkbox` pass `infonomic-checkbox-error-text` to the ErrorText. Source and
  rendered assertions cover each hook.

  **This exposed a conflict, resolved in favour of the React appearance, for
  the owner to confirm.** With both classes on one element, the Input's own
  rules won over the shared components': measured in Chrome, the label went
  from 16px to 14px, the help text from its size-dependent 13.6 to 14.4px to a
  fixed 12px, and the Checkbox error text from the danger token to the keyword
  `red`, with 4px of top margin. To keep the released React appearance:
  - `input.module.css`: `font-size` removed from the label and help-text
    rules (colour and weight stay; they equal the shared components');
  - `checkbox.module.css`: the error-text rule removed; the part is now a hook
    only;
  - the three parts declare `composes` (Label, HelpText, ErrorText), as
    TextArea does with Input, and their descriptions say the markup carries
    both classes. The helpers return the part's own classes, to use beside
    `labelClasses.root`, `helpTextClasses()` and `errorTextClasses()`.

  After that the same measurements equal the ones taken before the change, in
  light and dark, for all three sizes. The cost is to hand-written markup:
  `infonomic-input-label` and `infonomic-input-help-text` are in the released
  stylesheet, and an element with one of them alone no longer gets 14px or
  12px from it; it needs the Label or HelpText class beside it. That goes in
  the release notes as a change to plain-class markup. The alternative is to
  keep those two rules and accept the smaller label and help text in the React
  and Astro `Input`.
- *ComboButton documented `data-popup-open` on the wrapper*, where
  `:has([data-popup-open])` needs it on a descendant. The contract type gained
  `descendantStates` (`{ state, part }`: the attribute and the part that
  carries it); the wrapper documents the trigger as the carrier. The anatomy
  guard now reads attributes inside `:has()` separately from the part's own
  and compares them in both directions; a regression test fails on the old
  contract.
- *Disabled styling was not connected to the styled element in two adapters.*
  React `Chip` sets `data-disabled` when disabled, beside `aria-disabled` and,
  on a button, the native attribute. Astro `Checkbox` sets `data-disabled` on
  its styled label and keeps `disabled` on the hidden input. In Chrome a
  disabled `<Chip render={<span />}>` now has `pointer-events: none`, as the
  button form always had.
- *The variable guard passed when a loader stopped honouring `color`.* Exact
  assertions added for each loader (no options, empty colour, numeric and
  string sizes, zero, colour alone, both) and for every ComboButton intent.
  Removing the ring's colour assignment now fails.
- *DatePicker* has a helper for its sixteen parts (field, popup, time picker,
  actions), and the component uses it; its time-picker parts gain their
  documented hooks. The calendar grid and date selection stay React-specific,
  and the helper's doc comment says so. All 42 contracts now have a helper.

**Decided by the owner after that review (2026-11-30)**

- *Shared components are the default.* The resolution above stands: Label,
  HelpText and ErrorText set size and colour wherever they appear, the Input
  and Checkbox classes on those elements are hooks, and the error colour comes
  from the theme token. The change for hand-written markup goes in the release
  notes.
- *Labels follow the size of their field.* Until now a label was 16px at
  every input size, so on a small input it was larger than the text typed
  into the field (14px). The owner approved the visible change; all downstream
  applications are the owner's.
  - `Label` has a `size` option (`sm`, `md`, `lg`) in React and Astro, with
    the classes `infonomic-label-sm`, `-md`, `-lg`: 14px, 16px, 16px. Large
    stays at 16px so a label does not read as a heading. Without a size the
    label inherits its font size, as before.
  - `Input` (and so `InputPassword`, `DatePicker` and `Search`) and
    `Autocomplete` pass their size to the label. `TextArea` has no size and
    passes none.
  - Checkbox labels take the same scale: 14px, 16px, 16px, where they were
    13.6px, 14px, 16px. The default (`md`) checkbox label grows from 14px to
    16px.
  - Help and error text keep their sizes (13.6px, 14px, 14.4px).
  - Measured in Chrome, React demo: input and autocomplete labels 14 / 16 /
    16px, checkbox labels 14 / 16 / 16px, text area label 16px, against input
    text of 14 / 16 / 18.8px.

State: 268 tests with the build checks, all passing; `typecheck` and `lint`
clean.

**Astro Checkbox: disabled state kept in step (reviewer, 2026-11-30)**

The reviewer approved the label sizing and the DatePicker helper and found one
defect: the styled label's `data-disabled` was right on first render and went
stale when a host re-enabled the input, leaving the box and its label at
`pointer-events: none`. The component's script now watches the hidden input's
`disabled` attribute (`input.disabled = false` fires no event but changes the
attribute) and toggles `data-disabled` on the visual checkbox. A source
assertion covers the script.

Checked in Chrome on a temporary page in the Astro demo, since removed: a
checkbox that starts disabled could not be clicked; after
`input.disabled = false` the attribute was gone and both labels had
`pointer-events: auto`; clicking the text label checked it and clicking the box
unchecked it; after `input.disabled = true` it was disabled again and a click
did nothing; removing and setting the attribute directly behaved the same; a
checkbox that starts enabled picked up `data-disabled` when disabled. No page
errors. Not covered: an input disabled through an ancestor `<fieldset
disabled>`, which changes no attribute on the input.

The reviewer also confirmed, from a packed kit: 14 / 16 / 16px for Input and
Checkbox labels in the Astro app, no size class on a standalone Label, the
Input label, help-text and Checkbox error hooks in the Astro markup, and the
Effect fixture type-checking under both resolutions and building.

State: 268 tests with the build checks, all passing; `typecheck` and `lint`
clean.

**For the M4 release notes**

- The default (`md`) Checkbox label grows from 14px to 16px; small goes from
  13.6px to 14px.
- Labels of small Inputs and Autocompletes shrink from 16px to 14px.
- Hand-written markup: `infonomic-input-label` and
  `infonomic-input-help-text` no longer set a font size, and
  `infonomic-checkbox-error-text` no longer sets a colour. Use them beside
  `infonomic-label`, `infonomic-help-text` and `infonomic-error-text`.
- Earlier entries still apply: the two renamed hooks and the `infonomic-chip-text`
  fix (M2), the table footer and the directional button arrow (above).

### M3 close-out: part descriptions and the four-consumer matrix (2026-11-30)

Uncommitted, for review.

**Part descriptions**: the 159 parts that had none now say what the part is
and, where there is one, the Base UI part it corresponds to. A test fails if
any part of any contract lacks a description. Claims about states and layout
were checked against each stylesheet and component; twelve first drafts that
the source did not support were corrected.

**Astro help and error text take the field's size** (found by the matrix
below). Astro `HelpText` and `ErrorText` had no size, so under a small Astro
`Input` the help text was 14px where React's is 13.6px. Both have a `size`
option now, and Astro `Input` and `Checkbox` pass theirs, as the React
components do.

**Four-consumer matrix** (hand-run; scratchpad copies of the three demo apps
and the Effect fixture, each installed in isolation from one freshly packed
tarball; Chrome through Playwright; development server and production build;
light and dark)

Each consumer got a page with a Button, a second Button carrying a utility
class, a small Input with label and help text, a danger Badge, a Checkbox and
an open Modal; host rules in `@layer overrides` on five plain hooks; and one
rule in `@layer utilities`.

| Consumer | How the page is built |
|---|---|
| React | kit `Button`, `Input`, `Badge`, `Checkbox`, `Modal`; Tailwind present |
| Astro | kit `Button`, `Input`, `Checkbox`; hand-written Badge and Modal markup with `css/badge.css` and `css/modal.css` imported |
| HTML | hand-written markup throughout, `./components.css` |
| Effect UI | `@effect/ui-kit` Button and Dialog through the fixture's wrappers; the rest built from `inputClasses`, `labelClasses`, `helpTextClasses`, `badgeClasses` and `checkboxClasses` |

28 readings a consumer, in two themes, in two builds. **All four consumers
gave the same value for every reading in every combination**, and the
development and production results are identical:

| Reading | Value (light) |
|---|---|
| Button hooks | `infonomic-button`, `-filled`, `-md`, `-primary` |
| Button fill, text colour, min-height | primary fill, white, 38px |
| Button radius under the `overrides` rule | 0px |
| Radius with the utility on the same element | pill: the utility wins |
| Small input min-height, border colour | 32px, primary |
| Label hooks | `infonomic-label`, `infonomic-label-sm`, `infonomic-input-label` |
| Label font size | 14px |
| Help text hooks | `infonomic-help-text`, `infonomic-help-text-sm`, `infonomic-input-help-text` |
| Help text font size, colour | 13.6px, muted |
| Help text letter-spacing under the `overrides` rule | 3px |
| Badge fill; letter-spacing under the `overrides` rule | danger; 2px |
| Checkbox label font size; letter-spacing under the `overrides` rule | 16px; 1px |
| Modal parts found by plain hook | 6 of 6 |
| Backdrop position; background under the `overrides` rule | fixed; the override colour |
| Wrapper display; container surface and radius | flex; surface colour, 8px |
| Backdrop opacity open, with `data-starting-style`, after removing it | 1, 0, 1 |
| Class tokens reading `undefined`, `null` or `false` on the page | 0 |

The dark pass gave different surface, border and muted colours from the light
pass, so the theme did switch. No page errors in any run.

Effect UI fixture: type-checks under both resolutions with the five extra
helper imports; production bundle 233 kB of JavaScript with no React or Base UI
code (same six search terms as in M1, none found).

Limits of this run:

- The first pass showed the Astro page's hand-written Badge and Modal
  unstyled. That was the page, not the kit: Astro loads a stylesheet only for
  the components a page imports, so hand-written markup needs the `css/`
  entries. With them imported the readings matched.
- The utility check used Tailwind in React and a hand-written rule in
  `@layer utilities` elsewhere, as in M1.
- The modal transition was read as settled opacity with the attribute set and
  removed, not sampled mid-transition.
- The scratchpad installs used the pnpm on PATH, not a pinned copy.

State: 269 tests with the build checks, all passing; `typecheck` and `lint`
clean.

**Description corrections after the close-out review**: four parts, wording
only. DatePicker's container is not the popup's anchor (a one-pixel
`Popover.Trigger` beneath the field is), and its footer buttons are Today,
Cancel and Select, with Clear in the field's adornment; CopyButton's container
is an inline-block wrapper and the button is the tooltip's trigger and anchor;
Toast's `action` is an optional layout row that an adapter puts
`Toast.Action` inside, not the action itself; Card's `card-hover` changes the
background colour and does not lift the card. The reviewer also checked all
twelve Astro combinations of Input and Checkbox, help and error text, and the
three sizes against a fresh tarball. M3 is complete: 269 tests with the build
checks.

### M4 preparation (2026-11-30, `develop`, not pushed)

Decided by the owner: the release is a major, 7.0.0; the stack lands on
`develop` by merge; the Alert crash is fixed first.

- `fix(alert)`: `Alert` no longer throws for `intent="noeffect"`, which has no
  status icon; it renders without one. A build check renders every intent with
  and without a title.
- README (both copies, identical): helpers documented for every component,
  their three shapes, the variable helpers, composed parts, `descendantStates`,
  and an "Upgrading to 7.0" section built from the release-note lists above.
- Effect UI fixture: repacked against the final build, lockfile refreshed;
  type-checks under both resolutions; production bundle 224 kB of JavaScript
  with no React or Base UI code.
- `feat/core-rollout` merged into `develop` with a merge commit. On `develop`:
  root `pnpm build` (the kit and the three demo apps), `typecheck` and `lint`
  pass, and the kit's 270 tests pass with the build checks.

**Release (2026-11-30).** With the owner's approval at each step:

- `develop` pushed, `/release major` run. `@infonomic/uikit@7.0.0` published to
  npm by `./publish-packages.sh`, tag `@infonomic/uikit@7.0.0` pushed, `main`
  fast-forwarded to the release commit `8f3e1c1`, GitHub release created.
- Smoke test against the published package: a temporary copy of the Effect
  fixture installed 7.0.0 from npm. It type-checked under both resolutions and
  its production build succeeded with no React or Base UI code in the bundle.
  All 42 `classes/` entries were present and the published `package.json` had
  no `workspace:` reference. The built file names matched the build made from
  the local tarball before the release.
- The GitHub "Release" workflow ran on Node 26 and passed install, then failed
  at its publish step: it started before the registry listed 7.0.0, tried to
  publish it, and npm answered `E404` on the `PUT`. Nothing was published
  twice. The owner then had the workflow removed, since releases are
  published by `./publish-packages.sh`.
- The spec's status was set to "In force".

## Noted for later (base scales)

- `button.module.css`: hard-coded min-heights, font sizes and paddings per size.
- `modal.module.css`: `min-height: 300px`, `max-height: 88vh`.
