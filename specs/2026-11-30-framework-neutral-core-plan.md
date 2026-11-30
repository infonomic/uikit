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

## Noted for later (base scales)

- `button.module.css`: hard-coded min-heights, font sizes and paddings per size.
- `modal.module.css`: `min-height: 300px`, `max-height: 88vh`.
