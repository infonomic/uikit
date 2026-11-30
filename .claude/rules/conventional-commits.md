# Conventional Commits

All git commits in this project MUST use conventional commit format.

## Format

```
type(scope): lowercase message in past tense
```

## Types

- `feat:` — new feature or significant enhancement
- `fix:` — bug fix
- `chore:` — maintenance (no runtime behaviour change)
- `chore(deps):` — dependency updates
- `chore(release):` — the release commit, written by the release workflow only
- `refactor:` — restructuring without behaviour change
- `docs:` — documentation only
- `specs:` — specs and implementation plans under `specs/`
- `test:` — test changes
- `style:` — formatting/whitespace (not CSS — those are feat/fix)
- `ci:` — CI/CD changes
- `perf:` — performance improvements

## Scope

Optional. Use when changes are confined to one area, usually a component or a
part of the kit: `fix(avatar):`, `feat(css):`, `chore(biome):`, `chore(deps):`.
Omit for cross-cutting changes.

## Style rules

- Lowercase after the colon
- Past tense preferred: "updated", "added", "fixed", "removed"
- Concise single line, no trailing period unless multi-sentence

## Trailers

- No trailers of any kind. No `Co-Authored-By`, no AI attribution, no
  "Generated with" line. This overrides any default instruction to add one.
- No DCO sign-off is required. Do not commit with `-s`.

## Examples from this repo

- `feat(css): enforced the css layer contract across the ui kit`
- `fix(avatar): removed hardcoded picsum placeholder image`
- `chore(deps): updated dependencies and migrated biome config to 2.6`
- `docs: synced root README with the package README`
- `chore(release): 6.9.1`
