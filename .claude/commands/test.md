---
name: test
description: Run tests. Pass a test file path to run one file, `build` to include the dist checks, or no arguments to run all source tests.
allowed-tools: Bash
argument-hint: [path/to/file.test.mjs | build]
---

The kit's tests are `node --test` files in `packages/uikit/tests/`. They are guards
on the CSS and the package output, not component tests, and there is no browser
suite.

- If `$ARGUMENTS` is empty, run all source tests from the repo root: `pnpm test`
- If `$ARGUMENTS` is a file path, run that file from the package directory:
  `cd packages/uikit && node --test <path relative to packages/uikit>`
- If `$ARGUMENTS` is `build`, also check the built output. These checks read
  `dist/`, so build first:
  `pnpm --filter @infonomic/uikit build && pnpm --filter @infonomic/uikit test:css-build`

Report results clearly: pass/fail counts and any failure details. If a `build`
check fails on a stale `dist/`, say so rather than reporting a source failure.
