# Reference docs

The reference docs in `docs/reference/` are lists written from the code by `pnpm docs:gen`, such as every slot, every field of a plugin's manifest or every photo field, so the hand-written docs can explain ideas and link to them instead of keeping the lists themselves.

## Why

Many pull requests are open at once, and the docs that conflicted most were long hand-kept lists in shared files: every slot, every manifest field, every Go plugin hook, every photo field, each with a line per plugin that uses it. Two pull requests that each add a slot both edited the same paragraph. Now each of those facts lives once, in the code's own comment where it's defined, and a script gathers them. The decision is [Reference docs are generated](decisions/reference-docs.md).

> **Frontend analogy:** it's like generating API docs with TypeDoc from your JSDoc comments instead of keeping a hand-written props table in the README: the comment sits next to the prop, so it can't drift, and the page is rebuilt from it.

## The lists

Each is one file in `docs/reference/`, written by one module in `scripts/reference/`:

- [Plugins](reference/plugins.md): every plugin, its name, description, parts and what it requires, from its Go registration.
- [Slots](reference/slots.md): every slot in the pipeline and the portfolio, where it's marked, what it passes and which plugins fill it, from each host's `utils/slot-props.ts`.
- [Plugin manifests](reference/manifests.md): every field of `PluginManifest` and `PortfolioPluginManifest`, and which plugins give it.
- [Go plugin contract](reference/go-plugin.md): every field of `plugin.Plugin`, `plugin.Services` and `plugin.DataKind`, and which plugins set it.
- [Data kinds](reference/data-kinds.md): every folder of photo data and its combined list, from `scripts/data-kinds.json`.
- [Plugin pages](reference/plugin-pages.md): every plugin page, its old addresses (`movedPages`) and claimed site paths (`claimedPaths`).
- [API routes](reference/api-routes.md): every backend route, the host's by area and each plugin's, with the LLM features marked.
- [Photo fields](reference/photo-fields.md): every field of a photo's JSON, from the backend's `photoJSON` and `exif.Sanitized`.

## When they're written

They're git-ignored, like the generated plugin lists ([Generated files](generated-files.md)), so they never conflict and never go stale in a commit. `pnpm docs:gen` writes them; so do the start of `pnpm check` (CI included) and a cloud session's start hook, so Claude can read them from the start. On a fresh clone, run `pnpm docs:gen` before following a link to one. `.ignore` lets ripgrep search them even though git ignores them.

## Writing docs around them

- **Explain ideas, link the details.** A hand-written doc says what a feature is for, how its parts fit, its rules and its gotchas: why something stays in the host, what happens while a plugin is off, what not to do. Names, fields and per-plugin examples go in the code's comments, which the reference shows. One example is enough to make an idea concrete; a line per plugin is a list.
- **Write the comment where it's defined.** A new slot gets its comment in `SlotProps`, a new manifest field its JSDoc, a new Go plugin field or photo field its Go doc comment. `pnpm check reference-docs` fails when an entry has none, and when a reference doc is committed.
- **Plugin details stay in the plugin.** What one plugin adds, its files and its settings go in `plugins/<id>/docs/` ([A plugin's docs](plugin-architecture.md#a-plugins-docs)); the references link there.

## Adding a list

Add a module to `scripts/reference/` whose default export is `{ title, summary, body }`, where `body()` returns the markdown under the title. `scripts/reference-source.mjs` has helpers that read Go structs, TypeScript interfaces, plugin registrations and manifests. `scripts/docs-gen.mjs` finds the module on its own, so nothing else lists it; link the new file from the doc that explains its idea.
