---
name: lint-fix
description: Run Biome lint and format across the project, auto-fixing issues.
allowed-tools: Bash
---

Run from the repo root:

```
pnpm lint
```

This runs `biome check --write --unsafe --diagnostic-level=error` across all workspaces, which auto-fixes lint and formatting issues in place.

After running, summarise what was fixed, and use `git status --short` to point out any files it reformatted that are unrelated to the current work. If there are remaining errors that couldn't be auto-fixed, list them.
