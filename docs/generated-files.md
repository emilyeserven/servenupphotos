# Generated files

The repository has a few files that a script or a build tool writes and nobody edits by hand; this page lists each one, what writes it, and whether it's in git.

## The list

- `apps/client-pipeline/src/utils/plugins.gen.ts`: a loader for each plugin's client-pipeline part, and `pluginPages`, the plugins with pages. Written by `scripts/plugins-gen.mjs`. **Git-ignored**: written again before every use (below).
- `apps/client-pipeline/src/constants/slots.gen.ts`: the `SlotId` type, every `<Slot id>` in the pipeline. Written by `scripts/plugins-gen.mjs`. **Git-ignored**, like `plugins.gen.ts`.
- `apps/portfolio/src/utils/plugins.gen.ts`: the manifest of each plugin's portfolio part that the committed plugin switches leave on, and `pluginPages`, the plugins with portfolio pages ([The portfolio](plugin-architecture.md#the-portfolio)). Written by `scripts/plugins-gen.mjs`. **Git-ignored**, like the pipeline's.
- The `@servenup/*-portfolio` entries in `apps/portfolio/package.json`'s dependencies: one per plugin with a portfolio part. Written by `pnpm plugins:gen`. **Committed**, like the pipeline's.
- `apps/be-pipeline/cmd/api/plugins_gen.go`: one blank import per Go plugin, so each registers itself. Written by `pnpm plugins:gen`. **Committed**, because `go build` and the Docker image read it with no Node step first.
- The `@servenup/*-client-pipeline` entries in `apps/client-pipeline/package.json`'s dependencies: one per plugin with a client part, so its package name resolves. Written by `pnpm plugins:gen`. **Committed**, because `pnpm install` reads them before any script can run.
- `apps/client-pipeline/src/routeTree.gen.ts`: the pipeline's route tree, plugin pages included. Written by TanStack Router's Vite plugin whenever Vite runs. **Committed**, as TanStack Router recommends ([file-based routing](https://tanstack.com/router/latest/docs/framework/react/routing/file-based-routing)); `apps/portfolio/src/routeTree.gen.ts` is the same for the portfolio. A production build of the portfolio with a plugin switched off writes its own tree, without that plugin's pages, to `apps/portfolio/node_modules/.cache/route-tree/routeTree.gen.ts` instead (**git-ignored**; [The portfolio](plugin-architecture.md#the-portfolio)).
- `docs/reference/*.md`: lists read from the code, such as every slot and manifest field. Written by `pnpm docs:gen` (`scripts/docs-gen.mjs`), the start of `pnpm check` and the session start hook. **Git-ignored** ([Reference docs](reference-docs.md)).
- `apps/portfolio/src/data/*/*.local.json`: the combined photo data for local runs. Written by `pnpm photos:local`. **Git-ignored** ([Local photo data](local-photo-data.md)).

## When the git-ignored plugin lists are written

`node scripts/plugins-gen.mjs --lists` writes only the two `plugins.gen.ts` files and `slots.gen.ts`, and leaves a file alone when it's already right. It runs:

- when the pipeline's or the portfolio's `vite.config.ts` loads, so `pnpm --filter @servenup/client-pipeline dev`, `pnpm build`, `pnpm shot` and the BFF's Docker build all have them;
- before `pnpm typecheck` (the root one, the pipeline's and the portfolio's own) and the pipeline's `test` script;
- at the start of `pnpm check`, so oxlint, typecheck and fallow read them. CI runs `pnpm check`, `pnpm build` and `pnpm test`, so it needs no step of its own.

Fallow and oxlint skip git-ignored files, so fallow can't see the plugin packages imported from `plugins.gen.ts`; `.fallowrc.json` lists `@servenup/*-client-pipeline` and `@servenup/*-portfolio` under `ignoreDependencies` so it doesn't call them unused.

## After adding or removing a plugin or a slot

Run `pnpm plugins:gen`, which writes every file above that it owns, then `pnpm install` when the package.json changed. `pnpm check plugin-lists` fails while the committed ones are out of date. The decision to keep the TypeScript lists out of git is [Generated plugin lists aren't committed](decisions/generated-plugin-lists.md).

> **Frontend analogy:** the git-ignored lists are like `.next/` or Vite's `node_modules/.vite`: build output that's always made fresh, never reviewed. The committed ones are like `pnpm-lock.yaml`: generated, but the tools read them before anything else could make them.
