# Effect UI fixture

An experiment: [`@effect/ui-kit`](https://github.com/Effect-TS/ui) components styled
by `@infonomic/uikit`'s framework-neutral exports. It shows that an adapter for
another framework needs only the kit's class helpers and its stylesheets.

Effect UI is pre-release and is installed from a pinned snapshot. This directory is
its own pnpm root, outside the monorepo workspace, so the snapshot can never block
the kit's install or release. Nothing here is published.

## Run

From this directory:

```sh
pnpm --dir ../.. --filter @infonomic/uikit build   # the kit's dist
pnpm kit:pack                                      # vendor/infonomic-uikit.tgz
pnpm install --no-frozen-lockfile                  # the tarball's hash changes with each pack
pnpm dev                                           # http://localhost:5178, add ?theme=dark
pnpm typecheck
pnpm build
```

The kit is installed from the packed tarball, as a downstream consumer would get
it, not from the workspace source.

## What is here

- `src/Button.ts`: the Effect kit's `Button` with classes from
  `@infonomic/uikit/classes/button` (`buttonClasses`).
- `src/Modal.ts`: the Effect kit's `Dialog` drawn with the kit's Modal anatomy,
  with classes from `@infonomic/uikit/classes/modal` (`modalClasses`).
- `src/host.css`: the kit's global stylesheets, a host restyle in
  `@layer overrides` written against the plain `infonomic-*` hooks, and a
  stand-in utility in `@layer utilities`.
- `src/types.check.ts`: compile-time checks that the kit's published types resolve.

The wrappers take every class from the kit's helpers, which include the plain
hook for each part. That is what lets the `overrides` rules in `host.css` reach
elements rendered by Effect UI.

## Updating the Effect UI snapshot

Change the commit SHA in both `@effect/ui` and `@effect/ui-kit` in `package.json`
(they must match), reinstall, and re-run `pnpm typecheck` and `pnpm build`. Part
names and builder methods can change between snapshots; only the two wrappers
should need editing.
