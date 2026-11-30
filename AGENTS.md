# Infonomic UI kit repository guidance

`@infonomic/uikit` is a design system: React components that wrap Base UI
primitives, Astro components, and the CSS that styles both. It is the only
published package in this monorepo. The repository is public.

## Layout

- `packages/uikit`: the kit. Components in `src/components`, `src/widgets` and
  `src/loaders`, each with a side-car `*.module.css`. Tokens and global styles in
  `src/styles` (`base`, `functional`, `theme`, `typography`, `utils`).
- `apps/tanstack`, `apps/astro`, `apps/html`: private demo hosts for React, Astro
  and hand-written HTML. `apps/tanstack` is the reference host for the layer
  contract.
- `specs/`: task specs and plans as sibling `<date>-<name>-spec.md` and
  `<date>-<name>-plan.md` files. Both are kept after the work is released, for
  history and reference: the plan records what was done, checked and decided.

## Commands

Use the pnpm version pinned in [package.json](package.json). Root commands fan out
through Turbo.

- `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm test`.
- `pnpm lint` runs Biome with `--write --unsafe`: it fixes files in place. Check
  `git status` afterwards and keep unrelated formatting out of your commit.
- `pnpm --filter @infonomic/uikit test` runs the CSS guards on the source.
  `pnpm --filter @infonomic/uikit test:css-build` also checks `dist/` and needs a
  fresh `pnpm build` first.
- The tests are `node --test` files that import TypeScript directly, so they need
  a Node version with type stripping.
- There is no committed browser suite. Verify browser behaviour by hand against a
  demo app, with any tooling kept out of the repository, and record what you
  observed.

## CSS layer contract

The canonical text is the "CSS cascade layers" section of
[packages/uikit/README.md](packages/uikit/README.md). Read it before changing any
stylesheet. The invariants:

- Order, lowest to highest precedence: `base, infonomic-base, theme,
  infonomic-theme, infonomic-functional, infonomic-typography, components,
  infonomic-components, overrides, infonomic-utilities, utilities`. The single
  source is [packages/uikit/src/css-layers.ts](packages/uikit/src/css-layers.ts).
- Every stylesheet in `packages/uikit/src` opens with the full order statement,
  before any `@import` or rule. A layer's position is fixed where its name first
  appears, and a partial order cannot be repaired later.
- No unlayered declarations and no `!important` in kit CSS. Component rules go in
  `@layer infonomic-components`. Exceptions need a comment in the stylesheet and an
  entry in the guard's allowlist.
- Inside `@scope (:root[...])`, never select the root with `:root`, `html` or a
  leading `.dark`: such rules silently never match. Use `:scope`, `:scope.dark .x`
  or `.x:is(.dark *)`.
- Hosts put their own component CSS in `components`, brand tokens and restyles of
  kit components in `overrides`, and leave `utilities` to Tailwind, which has the
  final say on an element. Do not raise specificity or add `!important` to win a
  cascade; move the rule to the right layer.
- `packages/uikit/tests/css-layers.test.mjs` enforces all of this. Do not weaken
  it to make a change pass.

## Styling conventions

- **Intent and variant are separate concepts** and both survive any change.
  `intent` is semantic meaning (primary, secondary, noeffect, info, success,
  warning, danger). `variant` is presentational form (filled, outlined, gradient,
  text, ...).
- **Classes carry what the author chooses; data attributes carry what the
  behaviour layer reports.** Intent, variant and size are classes. Open, checked,
  highlighted, disabled, side and similar states are styled through Base UI's data
  attributes and CSS variables. Do not move intent or variant to data-attribute
  selectors.
- **Base UI's part anatomy and state attributes are the behaviour blueprint.** Do
  not write selectors that depend on Base UI's internal markers (`data-base-ui-*`)
  or on a part's sibling or `:first-child` position inside a portal or positioner.
- **Plain-class styling is a supported feature.** Hand-written markup such as
  `<a class="infonomic-button infonomic-button-filled infonomic-button-primary">`
  must be styled. A rule written for a module class also carries the matching
  `:global(.infonomic-*)` selector, state and dark-theme rules included:

  ```css
  .backdrop,
  :global(.infonomic-modal-backdrop) { ... }

  .backdrop[data-starting-style],
  :global(.infonomic-modal-backdrop)[data-starting-style] { ... }
  ```

- **Every CSS module has a contract**, `<name>.contract.ts` beside it, except the
  calendar and icons, whose markup comes from React. It maps each module class to
  its plain class and lists the states and variables each part reads. When you
  add or rename a class, a state or an adapter-supplied variable, update the
  contract in the same change; three guards compare it with the stylesheet in
  both directions (`plain-class-coverage`, `anatomy-contract`, `class-output`).
  A plain selector must use documented `infonomic-*` classes only:
  `.infonomic-toast-viewport.top-right` is a bug, not a hook.
- In a CSS module, write a shared (global) keyframe name as
  `animation-name: global(name)`. A bare name is rewritten to a local, hashed
  one, even inside a custom property.
- **Components attach the plain hook** (`infonomic-<component>-<part>`) to every
  documented part, beside the module class. Hosts target these names from
  `@layer overrides`; removing or renaming one is a breaking change.
- CSS Modules stay self-contained: no `composes`, no imports between modules. No
  Tailwind and no CSS-in-JS inside the kit.
- Tokens are layered as base (primitive scales, including the OKLCH colour
  scales), functional (semantic, element-intent-emphasis-state naming) and theme.
  New component CSS should read functional tokens for colour in preference to the
  base scales; some older modules still use the scales directly.

## Exports and compatibility

- Published entries are listed in `exports` in
  [packages/uikit/package.json](packages/uikit/package.json). Do not change or
  remove one, or change a component's props, without an approved spec.
- `README.md` at the root is a copy of `packages/uikit/README.md`. Edit the package
  README and keep the root copy identical.
- **The framework-neutral entries must stay free of React.** `classes/<name>`
  (built from `src/**/<name>.classes.ts`) and `css/<name>.css` are what a
  non-React consumer imports. Installing the kit always installs its React-side
  dependencies (React, Base UI, `react-day-picker`, `motion` and others), because
  it is one package; what keeps them out of that consumer's bundle is that these
  entries import nothing but their own CSS module, their contract and types. So
  a `*.classes.ts` or `*.contract.ts` file must not import `react`,
  `@base-ui/react`, `clsx`, or any module that does, and may import from a
  component file only with `import type`. The build check in
  `tests/class-output.test.mjs` enforces this on every built helper.
- The Effect UI fixture in `fixtures/effect-ui` is the proof: it is outside the
  pnpm workspace, installs the kit from a packed tarball, and its production
  bundle contains no React or Base UI code. It is an experiment and never gates
  a release.

## Keeping in step with `@byline/ui`

The Byline CMS kit (`packages/ui` in the `bylinecms.dev` repository) is a sibling
of this kit. Changes are ported by hand in either direction; there is no shared
source.

- Each kit uses its own prefix for both layer names and class hooks:
  `infonomic-*` here, `byline-*` there.
- Byline places component rules in `byline-components.primitives` and
  `byline-components.cms` sublayers. This kit has no sublayers.
- A few Byline stylesheets still carry `.infonomic-*` class names. These are
  omissions due to be renamed there, not a convention. When porting, check the
  hooks on both sides for the component involved instead of assuming a clean
  prefix swap.
- Changes in the Byline repository need the owner's go-ahead.

## Commits, pull requests and releases

- Conventional commits, lowercase and past tense, matching history:
  `feat(css): enforced the css layer contract across the ui kit`. The full rule is
  in [.claude/rules/conventional-commits.md](.claude/rules/conventional-commits.md).
- No trailers of any kind: no `Co-Authored-By`, no AI attribution, in commits or
  pull requests. No DCO sign-off is required.
- `develop` is the integration branch. `main` advances only at release time.
- Commit, push or open a pull request only when asked.
- Releases follow [.claude/commands/release.md](.claude/commands/release.md):
  changeset, version, a pure `chore(release): X.Y.Z` commit,
  `./publish-packages.sh`, then `main` fast-forwarded to match `develop`.
  Publishing to npm is irreversible and always needs explicit approval.
- Keep client and customer names, internal URLs and private project names out of
  branch names, commit messages, pull requests and committed files.
