---
name: add-plugin
description: Use when building a new pipeline plugin or moving a pipeline feature into one, to go through its parts, pages, slots, settings, generated lists, fixtures, docs and checks in order.
---

# Add a plugin

The steps for a new plugin, or for moving a pipeline feature into one. Where files go and what they may import is in the `plugin-architecture` skill; read it first. Printing (`plugins/printing/`) is the fullest example: pages, a sidebar section, a Settings page and backend routes. Lightroom Albums (`plugins/lightroom-albums/`) is the small one: a page, one sidebar entry and a Dashboard card. Stats (`plugins/stats/`) is the smallest: a portfolio page and a `plugin.go` with no routes.

## 1. Pick the ID

The ID is kebab-case (`lightroom-albums`). It is the folder under `plugins/`, the Go `ID` const, the manifest's `id`, the first segment of its pages' URLs (`/lightroom-albums`) and of its backend routes (`/api/lightroom-albums/…`), and its package names (`@servenup/<id>-client-pipeline`). A feature that already has a URL keeps it as the ID, unless it keeps photo data in a folder with another name: then the ID is the folder's name (step 6b), as `likes` is for User Likes' `likes/` folder. A portfolio page's URL is public and outranks the folder: Graph's ID is `graph` for the portfolio's `/graph`, and its data moved from `graphs/` to `graph/` to match (step 6b). Keep each old pipeline URL working in the plugin's own client-pipeline `package.json`, never with a host route: `movedPages` maps the old path to the new one, as Likes' `"/viewer-likes": "/likes"` (`docs/plugin-architecture.md#plugin-pages`), so the old URLs go when the plugin's folder does.

The Go `Name` is what Settings → Plugins shows, so it's the feature's name as the user knows it, not the ID: Stats is **Numbers**, `post-to-instagram` is **Post Directly to Instagram**. Use the same name for its Settings page title and in its doc.

## 2. Make the parts

- `plugins/<id>/be-pipeline/`: always, since the backend's plugin list is what Settings → All plugins switches. `go.mod` (`module github.com/emilyeserven/servenupphotos/plugins/<id>/be-pipeline`, same `go` line as the host) and `plugin.go` that calls `plugin.Register` from `init`, with `ID`, `Name`, `Description` (one sentence, shown in Settings), `Icon` (a [Lucide icon](https://lucide.dev/icons)'s kebab-case name for its Settings tile, such as `book-open`; reuse the icon its pages have in the sidebar when it has one) and `OnByDefault` (`true` for a feature moved out of the host, so nobody loses it). Copy `plugins/lightroom-albums/be-pipeline/plugin.go`. Add the folder to `go.work`'s `use` list in sorted order.
- `plugins/<id>/client-pipeline/`: copy `package.json` and `tsconfig.json` from `plugins/printing/client-pipeline/`, rename the package, keep only the `#…` imports for folders it has, and list its dependencies with `catalog:` (npm) or `workspace:*` (the repo's own). Its `src/index.ts` default-exports the `PluginManifest`.
- Run `pnpm plugins:gen` and `pnpm install`. `plugins_gen.go` and the pipeline's `package.json` change and are committed; `plugins.gen.ts` and `slots.gen.ts` are git-ignored (`docs/generated-files.md`).

## 3. Move or write the files

- `git mv` each file, so its history follows. Rename components to PascalCase as they move (`next-up-card.tsx` → `NextUpCard.tsx`, `.claude/rules/naming-component-files.md`).
- Used by one page only: colocate under that page's route folder, in `-components/`, `-utils/`, `-hooks/` (the `-` keeps the router from reading it as a route). Used by more than one page or by the manifest: `src/components/`, `src/utils/`, `src/stores/`, `src/queries/`, `src/hooks/`.
- Rewrite imports: the plugin's own files with `#components/…`, `#routes/<id>/-components/…`, `#utils/…`; the host's with `@servenup/client-pipeline/src/…`; shared code with `@servenup/shared/…`. A plugin never imports another plugin.
- Code the host still uses too stays out of the plugin: in root `shared/` when it needs nothing from a host (as `shared/components/Segmented.tsx` did), or in the host's own `src/` when it imports host code (as `utils/album-for.ts` and `components/like-count.tsx` did when Likes moved). Code another plugin uses too stays in root `shared/`, as the stat definitions (`shared/utils/stats*.ts`) did when Stats moved, because Graph builds its axes from them. Before moving a file, grep the host and every other plugin for its exports, not only for the file.
- Code two parts of the plugin both use (its `client-pipeline` and `portfolio` parts) goes in the plugin's own `shared` part (`plugins/<id>/shared`, `@servenup/<id>-shared`, imported as `@servenup/<id>-shared/src/…`), as Gear Pictures' `GearGraphics.tsx` and `gear-files.ts` did.
- Tests move with their module and run from the plugin's `test` script, which globs `src/utils/*.test.ts` and `src/routes/**/-utils/*.test.ts`; add a glob for any other folder its tests sit in (Likes adds `src/queries/*.test.ts`). A test of something that stays in the host stays there too.

## 4. Pages

- Pages are TanStack Router file routes in `src/routes/<id>/` (`index.tsx` is `/<id>`, `queue/index.tsx` is `/<id>/queue`). `apps/client-pipeline/vite.config.ts` merges them into the host's route tree, and `__root.tsx`'s `guardPluginPage` shows Not found while the plugin is off. Nothing to register.
- Give each page `staticData.crumbs` (`fixedCrumbs("Printing", "Print Quality")`, or a `RouteCrumbs` component when a crumb links somewhere, as `routes/lightroom-albums/import/index.tsx` does).
- Run `pnpm build` (or any Vite run) to regenerate `routeTree.gen.ts` before typechecking; never edit it.

## 5. Manifest: slots and settings

- Sidebar: `sidebar.nav-end` for a section of its own (a `NavGroup`, as `PrintingNav` is), or `sidebar.pipeline`, `sidebar.organize`, `sidebar.publish` or `sidebar.configuration` for one entry in that group (as `LightroomAlbumsNavItem`, `BioNavItem` and `GearPhotosNavItem` are). Pick the section that has a slot over adding one: Graph Presets moved from Configuration to Publish rather than add a slot. A page with subpages gives its `NavItem` `children`, as `LikesNavItem` does with Shared Likes; there's no slot inside another host entry's submenu, so a subpage that sat under one (Shared Likes under Albums) moves under the plugin's own entry. A host nav entry that opened the moved page now opens another (as Gear opens Camera Overrides), and the old path opens the new one from the plugin's `movedPages`. Both get `onNavigate` to close the mobile sidebar. Set `exact: true` on a page whose URL is the start of another's (`/printing` vs `/printing/queue`), so only one is highlighted.
- Other places: name an existing slot from `slots.gen.ts` (`dashboard.cards`, `instagram.tab-list`, …). `docs/reference/slots.md` lists every slot with where it is and who fills it (`pnpm docs:gen`). For a new place, add `<Slot id="area.name" />` to the host page, and add it to `SlotProps` in `apps/client-pipeline/src/utils/slot-props.ts` with a comment saying where it is and its props (`object` when it passes none); `node scripts/plugins-gen.mjs --lists` (which every build and check runs) adds the ID. When the place is in a root `shared/` component, both hosts provide their slot through context (`.claude/skills/plugin-architecture/SKILL.md#ui-slots`, `GearInfoSlotProvider`). When the plugin is off the place must be empty, so the slot holds everything the feature drew there, fallbacks included.
- Data a host page reads from the plugin: when a host page shows something the plugin keeps (the Gallery's heart badges and Likes filter read User Likes), add an optional field to `PluginManifest` that gives the data, and a host hook that reads it from every switched-on plugin's manifest (`likedBy` and `hooks/use-photo-likers.ts`). Off, no manifest gives it, so the host page shows nothing; the host never reads the plugin's data kind itself. Return the same object for the same data (Likes caches by data in a `WeakMap`), since the hook runs in every render.
- Something a host feature draws per plugin beyond a component in one place (the map's Photo Set markers, which need the photos to group, a marker and a key row): give the manifest a typed extension field and make the host code generic, as `map: MapExtension` (`apps/portfolio/src/utils/map-extension.ts`) did, renaming `map-sets.ts` to `map-groups.ts` and the marker kind `"set"` to `"group"`. With no plugin giving it, the host behaves as if the feature never existed.
- Settings: `settings: { title, icon, component }` adds a page under Plugins in the Settings sidebar, at `/settings/<id>`. It saves through the plugin's own backend routes (step 6).
- Remove the feature's host entries: its lines in `components/sidebar/nav-groups.ts`, its Dashboard card, any host import of the moved files, and on the backend its `routes_<area>.go` lines, its paths in `httpapi/timeouts.go`, its host data kind (`places.go`, `kinds.go`, `scripts/data-kinds.json`) and any mention of it in host text such as the delete-photo card's list of what a delete cleans.

## 6. Backend routes (only when it needs them)

- Add `Routes: func(r *plugin.Router, s plugin.Services) { … }` to the `Register` call. Paths start with `/<id>/`. `s.Settings` reads and updates the plugin's saved settings (`plugins/printing/be-pipeline/presets.go` is the example, with `presets_test.go`).
- A route that's an LLM feature (it picks photos for a prompt, reads an LLM's answer or saves what one suggested) is added with `r.HandleLLM`, and its page wraps its body in `<LlmPage>` and marks its sidebar entry `llm: true`; a plugin that's only an LLM feature sets `NeedsLLM: true` (`docs/llm-features.md`, `pnpm check llm-switch`).
- Don't copy a sibling plugin's handlers or tests: `pnpm check go-dupes` fails on Go copied between the backend and a plugin or between plugins (`docs/go-duplicate-check.md`). Answer with `plugin.WriteJSON`, `ReadJSON`, `WriteError` and `WriteResult`, test with `plugintest`, and put a helper two plugins need in `apps/be-pipeline/plugin` (a test stand-in in `plugin/plugintest`).
- On the client, put the queries in `src/queries/<area>.ts` with `requestJson`, `put` and friends from `@servenup/client-pipeline/src/queries/request`.
- Add fixtures: `scripts/fixtures/<id>.mjs`, merged in `scripts/screenshot-fixtures.mjs`.

## 6b. Photo data of its own (only when it needs it)

- Name the data for the plugin: the kind's folder is the plugin's ID (`<id>-<what>` for a second kind) and its combined file has the ID in capitals (`bio/ALLBIO.json`); the host panics on one that isn't. A feature moving out of the host whose folder doesn't match picks the ID that matches it when it can, so committed files never move.
- Never add a plugin's data to the photo JSON (`.claude/skills/plugin-architecture/SKILL.md#plugin-data`): key the plugin's own files by photo ID, and merge them in through its manifest or `vite.ts`. A feature moving out whose data sits in photo fields moves those fields into its own kind, with every photo file rewritten in the same pull request.
- Switching the plugin off leaves its data where it is: don't add anything that deletes or rewrites it when the plugin is off (`.claude/skills/plugin-architecture/SKILL.md#plugin-data`).
- In its tests, hand the routes `&plugintest.Data{}` (`apps/be-pipeline/plugin/plugintest`), which keeps what was saved or deleted and lists `Files`, rather than writing a fake of its own; a stand-in a second plugin needs goes there too.
- A plugin that keeps JSON in the photo data lists it in `DataKinds` (`plugin.DataKind`: `Key`, `Name`, `Folder`, `AllFile`, and `WithoutPhoto` when its files name photos), and saves through `s.Data.Save` (and removes an entry the user deletes through `s.Data.Delete`), answering with `plugin.WriteResult`. `plugins/bio/be-pipeline/` and `plugins/likes/be-pipeline/` are the examples. `Save` doesn't check the file's ID, so check it in the plugin as the host's saves do (`validID` in `plugins/likes/be-pipeline/likes.go`), and stamp any time itself. For the usual pair of `PUT` and `DELETE /<id>/{id}` routes, `plugin.EntryRoutes` adds both from the kind and a `Valid` function (`plugins/metadata-groups/be-pipeline/groups_routes.go`), and `plugin.ParseEntries` reads the kind's files.
- A check against the kind's other files goes on the `DataKind`, not in the handler: `Clash` refuses a save (a photo already in another Photo Set) and `InUse` refuses a removal (a graph preset group that still has presets), both with a 409 and in the same step as the write, so two saves can't both pass. A host check that answered 400 before the move answers 409 as a `Clash`; say so in the pull request. `s.Data.List` reads the kind's files as the next Commit will have them, for a check that only warns (a Gear Pictures name already taken).
- Add the kind to `scripts/data-kinds.json` with `"plugin": "<id>"`, and a Go test that checks it (`TestKindIsInTheScriptsList` in `plugins/bio/be-pipeline/bio_test.go`). Add it to the pipeline's `utils/data-kinds.ts` (with `folder` when the folder isn't the key, as `gear-photos` for `gearphotos`, since a key is lowercase letters only) and the `/api/photos/combined` and `/api/inflight` fixtures.
- When the ID can't match (Gear Pictures kept `gear/`), ask whether to move the data. Moving it into the plugin's folder is a `git mv` of the folder and its combined file, plus every path naming it: fixtures, `scripts/combine-photo-data.mjs` comments, the plugin's own docs. Say in the pull request that changes waiting for Commit in the old folder should be committed first. Photo Sets (`sets/` → `photo-sets/`) and Graph (`graphs/` → `graph/`) moved theirs this way.
- Moving a host kind out: the github package's tests (photo delete, Commit) still expect its files, so register a stand-in plugin with the same kind in `kinds_test.go`'s `init`, as `bio` and `likes` are, and move the kind's own save tests to the plugin.
- A plugin that needs a host service the contract lacks adds it to `plugin.Services` (as `Data.List`, `Pictures.UploadOriginal` and `Pictures.Crop` were for Gear Pictures) rather than reaching into `internal/`.

## 6c. Portfolio part (only when it needs one)

- `plugins/<id>/portfolio/` (`@servenup/<id>-portfolio`): `src/index.ts` default-exports a `PortfolioPluginManifest` (`apps/portfolio/src/utils/plugin-manifest.ts`) with its site menu `views` and its `slots` (the portfolio's `<Slot id>`s, from `apps/portfolio/src/utils/slots.gen.ts`); its pages are file routes in `src/routes/<id>/`. It can read the committed data directly as `@servenup/photo-data/<folder>/<FILE>.json`, with the `.local.json` copy through `import.meta.glob` and `localFile`, as `plugins/gear-photos/portfolio/src/utils/gear-photos.ts` does. An optional `vite.ts` adds build-time data as a virtual module, with its types in a `.d.ts` in `src/`.
- A `views` entry is listed after the host's lesser views, plugin by plugin in ID order, so a host view that moves into a plugin changes place in the site menu (Graph moved from right after Numbers to after the other lesser views, and Numbers now follows Graph). Say so in the pull request.
- When a pipeline page edits what the portfolio page shows, map the portfolio path to it in the pipeline's `utils/quick-edit.ts`, as `/graph` opens Graph Presets.
- It's in the build only while the plugin is on in the committed `plugins/PLUGINS.json` (`docs/plugin-architecture.md#the-portfolio`). Shoot it off with a git-ignored `apps/portfolio/src/data/plugins/PLUGINS.local.json` of `[{"id":"<id>","enabled":false}]`, and delete it after.

## 7. Fixtures, docs, screenshots

- Add the plugin to `scripts/fixtures/plugins.mjs`: a constant as `GET /api/plugins` lists it, in that list, and its `PUT /api/plugins/<id>` answer.
- Docs: the plugin documents itself in `plugins/<id>/docs/` ([A plugin's docs](../../../docs/plugin-architecture.md#a-plugins-docs)). `README.md` starts with its title and a sentence saying what it is, then where its parts are, what it adds to each host, its Settings page if any, what it was the first plugin to use, and its photo data files under **Its files** when it keeps any. A feature moving out of the host `git mv`s its `docs/<feature>.md` (and any part files) there, then fixes the links into it with `pnpm check doc-links`. Don't add the plugin to a list in a host doc: no host doc lists plugins or their data kinds. Update the slot list in `docs/plugin-architecture.md` only when you add a slot.
- Skills: a skill only about this plugin goes in `plugins/<id>/.claude/skills/<skill-name>/SKILL.md`, never the root `.claude/skills/` ([A plugin's skills](../../../docs/plugin-architecture.md#a-plugins-skills)). A feature moving out `git mv`s its own skill there too. A path-scoped rule about the plugin stays in the root `.claude/rules/`, with `plugins/<id>/**` in its `paths:`.
- `pnpm shot pipeline /<id> --out <dir>`, plus one with the plugin off to show the sidebar entry is gone and the page is Not found, with a `--fixtures` file such as `export default (f) => ({ ...f, "GET /api/plugins": { plugins: f["GET /api/plugins"].plugins.map((p) => (p.id === "<id>" ? { ...p, enabled: false } : p)) } })`. When a host page reads the plugin's data (step 5), shoot that page on and off too, scrolled with a `--script` to where it shows.

## 8. Checks

```sh
pnpm plugins:gen && pnpm install && pnpm build
pnpm check && pnpm test
cd plugins/<id>/be-pipeline && go test ./... && golangci-lint run
cd apps/be-pipeline && go build ./...
```

Then follow the `finish-feature-pr` skill.

## Merging beside other plugin pull requests

Several plugin pull requests are usually open at once, and they all add a line to the same lists, so the second to merge conflicts. Keep that small:

- Put each new line in ID order, never at the end, where every other plugin adds too (`.claude/rules/shared-files.md`).
- Merge `main` into the branch (don't rebase) as soon as another plugin's pull request merges, and name in the pull request any open one that edits the same lists.
- Generated files (`apps/be-pipeline/cmd/api/plugins_gen.go`, the plugin dependencies in `apps/client-pipeline/package.json` and `apps/portfolio/package.json`, `pnpm-lock.yaml`, `routeTree.gen.ts`): take `main`'s side, then `pnpm plugins:gen && pnpm install && pnpm build` writes both plugins back in. Never merge them by hand.
- Hand-kept lists, where both sides add a line, keep both lines in order: `go.work`, `scripts/fixtures/plugins.mjs` (the constant and the list), `scripts/screenshot-fixtures.mjs`, `scripts/data-kinds.json`, the pipeline's `utils/data-kinds.ts` and `queries/data-files.ts`, `scripts/fixtures/photos.mjs` and `inflight.mjs`, the slot list in `docs/plugin-architecture.md` and `docs/sidebar.md`. A plugin's own docs are in its folder, so they never collide.
- Host lines both sides remove when a feature moves out (`internal/github/kinds.go`, `places.go`, `combined.go`, `inflight.go`, `commitcombined.go` and its test, `nav-groups.ts`): keep both removals, and check the comment that lists the host's kinds (`EntryKind` in `places.go`) names neither.
- The contract both sides grow (`plugin.Services`, `plugin.DataKind`, `PluginManifest`, `PortfolioPluginManifest`, `SlotProps`, `kinds_test.go`'s stand-in plugins): keep both fields, each with its doc comment.
- Then run `pnpm check` again: `go-dupes` can fail on copies between your plugin and the one that just merged. Share the code rather than adding to `scripts/go-dupes-baseline.json`.

## Pitfalls

- fallow fails a component over its CRAP or cognitive limit after a move adds a prop or two: split it into smaller components rather than raising thresholds.
- A small helper left in a host component after a move (a `typeof` check or a `?? 0`) can push its CRAP score over 30 because nothing tests it: move it into a tested `utils/` file.
- A plugin link to its own page is typed by the route tree's `to` paths, which have no trailing slash (`to="/likes"`), while `createFileRoute` and `getRouteApi` take the file route's ID, which does (`"/likes/"`).
- A file only the plugin's own pages used and fallow now calls unused means an export was left behind in the host; delete it there.
- `pnpm check plugin-layout` fails a Go part missing from `go.work`, or a `src/` in a Go part.
- `pnpm check component-names` fails a lowercase component file in `plugins/`.
- A portfolio part's `vite.ts` counts for fallow's CRAP score like any file: give it a `vite.test.ts` (run by the part's `test` script) and keep its functions small.
- A `vite.ts` watches only files that exist (`this.addWatchFile` on a missing `*.local.json` makes the dev server show an error overlay).
- `pnpm shot pipeline` and `pnpm shot portfolio` name the file by the page, so `/bio` on both overwrites the first: give each its own `--out` folder or rename between runs.
- golangci-lint in the cloud sandbox is built with Go 1.25 and can't load the Go 1.26 modules ("can't load config: the Go language version … is lower than the targeted Go version"). Run `go vet ./...` and `go test ./...` instead, and say in the pull request that CI's lint is the one that ran.
- Stacked pull requests: when the base PR merges, retarget the next one to `main` before merging it, or it merges into the old branch and never reaches `main`.
