---
name: release
description: Orchestrate the guarded, resumable release of @infonomic/uikit, from changeset and version commit through npm publication, the package tag, syncing develop and main, and the GitHub release. Use only when the user explicitly invokes $release, optionally with patch, minor, or major.
---

# Release @infonomic/uikit

`@infonomic/uikit` is the only publishable package in this repository. The apps under `apps/*` are private and receive an automatic internal-dependency bump.

The single source for this workflow is `.claude/commands/release.md`. Read that file in full and follow it step by step, in order, without skipping its preconditions or its collision guard. Do not work from memory of an earlier version of it.

Adapt its Claude-specific wording as follows:

- Where it reads `$ARGUMENTS`, use any `patch`, `minor`, or `major` that accompanied the invocation.
- Where it asks through `AskUserQuestion`, ask the user directly and wait for the answer.
- Its front matter (`allowed-tools`, `argument-hint`) does not apply.

## Guard rails

- The workflow is resumable, but npm publication is irreversible. Require explicit approval immediately before running `./publish-packages.sh --yes`, and a second approval after showing the complete GitHub release notes.
- Stop on any failed precondition, version mismatch, or existing npm version or tag. Report it and wait; do not work around it.
- The release commit is a pure version bump with the subject `chore(release): X.Y.Z` and no trailers of any kind. Commit unrelated formatting changes from `pnpm lint` separately first, as the command describes.
- Never force-push, never move a pushed tag, and never skip hooks.
