# Generated plugin lists aren't committed

Decided 2026-12-04: the pipeline's generated plugin and slot lists (`plugins.gen.ts`, `slots.gen.ts`) are git-ignored and written before every use, while the generated files `go build` and `pnpm install` need stay committed.

## Context

`scripts/plugins-gen.mjs` writes the files that name every plugin and slot, so no hand-written host code does ([Plugin architecture](../plugin-architecture.md)). They were committed, and `pnpm check plugin-lists` failed when one was stale. Many pull requests are open at once, and each new plugin or slot rewrites the same lines: `slots.gen.ts` is one line, so any two pull requests that each add a slot conflicted.

## Decision

- Git-ignore `apps/client-pipeline/src/utils/plugins.gen.ts` and `apps/client-pipeline/src/constants/slots.gen.ts`.
- Write them with `node scripts/plugins-gen.mjs --lists` from the pipeline's `vite.config.ts`, its `typecheck` and `test` scripts, the root `typecheck`, and the start of `pnpm check` ([Generated files](../generated-files.md)).
- Keep `apps/be-pipeline/cmd/api/plugins_gen.go` and the plugin entries in the pipeline's `package.json` committed: `go build` and `pnpm install` read them before any Node script runs.

## Consequences

- No merge conflicts in those two files. A pull request that adds a plugin still touches `go.work`, `pnpm-lock.yaml`, `plugins_gen.go` and the pipeline's `package.json`, each one entry per line.
- Every way of reading the lists has to generate them first. A new tool that reads `src/` without going through Vite or `pnpm check` needs the same step.
- Fallow and oxlint skip git-ignored files, so `.fallowrc.json` ignores the plugin packages as dependencies, and the `plugin-lists` boundary zone no longer has a file to check; the `servenup/package-imports` lint rule still keeps every other host file from importing a plugin.

Weighed and not chosen: keeping them committed with one entry per line, which leaves conflicts when two pull requests insert at the same spot, and git merge drivers, which GitHub's merge button doesn't run.
