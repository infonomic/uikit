# Framework-neutral core — implementation plan

Spec: [`2026-11-30-framework-neutral-core-spec.md`](2026-11-30-framework-neutral-core-spec.md).
Section references (§) are to the spec.
Status: Draft for review. Temporary: remove once M4 is released.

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
4. Delete this plan; set the spec's status to "In force".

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

## Noted for later (base scales)

- `button.module.css`: hard-coded min-heights, font sizes and paddings per size.
- `modal.module.css`: `min-height: 300px`, `max-height: 88vh`.
