---
name: plugin-architecture
description: Use when creating, moving or importing files in apps/, shared/ or plugins/, so every file lands in the right folder and imports only what its layer allows. To build a plugin or move a feature into one, follow the add-plugin skill, which uses this one.
---

# Plugin architecture

The repo is a plugin monorepo, being migrated in steps (`docs/plugin-architecture.md`). Host apps live in `apps/`, code every host may use lives in `shared/`, and each plugin in `plugins/<plugin-name>/` adds to one or more hosts. Put new code where this skill says, even where older code hasn't moved yet.

## Folder layout

Hosts keep their names (`portfolio`, `client-pipeline`, `bff-pipeline`, `be-pipeline`); never add a `-host` suffix.

```
/apps
  /portfolio            package.json, src/{utils,constants,components,routes,queries,hooks,stores,data}   (data: the committed photo JSON)
  /client-pipeline      package.json, src/{utils,constants,components,routes,queries,hooks,stores}
  /bff-pipeline         package.json, src/{utils,constants,components,routes}
  /be-pipeline          go.mod, cmd/api/, plugin/, internal/<package>/   (Go: no src/)
/shared                 package.json, utils/, constants/, components/, queries/, hooks/, stores/   (no src/)
/plugins
  /<plugin-name>
    /shared             package.json, src/{utils,constants,components,queries,hooks,stores}
    /portfolio          package.json, src/{utils,constants,components,routes,queries,hooks,stores}
    /client-pipeline    package.json, src/{utils,constants,components,routes,queries,hooks,stores}
    /bff-pipeline       package.json, src/{utils,constants,components,routes}
    /be-pipeline        go.mod, plugin.go, <package>/   (Go: no src/)
    /docs               README.md (its main doc), <part>.md   (always)
    /.claude/skills     <skill-name>/SKILL.md   (only skills about this plugin)
go.work                 every Go module: apps/be-pipeline and each plugins/*/be-pipeline
```

- A TypeScript part's code goes in one of the `src/` folders listed for it, and nowhere else. `routes` holds TanStack Router file routes (client, portfolio) or Fastify routes (BFF); `queries` holds the API types plus `queryOptions` / `mutationOptions`; `utils` holds plain functions; `constants` holds fixed values; `components` holds React components; `hooks` holds React hooks (`use-*.ts`); `stores` holds Zustand stores. Any client-side package may have `hooks` and `stores`. There is no `lib` folder: a pure function goes in `utils`.
- A plugin has only the parts it needs. A plugin with no portfolio side has no `portfolio/` folder. Every plugin has `docs/`, its own docs, with `README.md` as its main doc (`pnpm check plugin-layout` fails without it); host docs link there and never list plugins ([A plugin's docs](../../../docs/plugin-architecture.md#a-plugins-docs)).
- A Claude Code skill about one plugin goes in `plugins/<plugin-name>/.claude/skills/<skill-name>/SKILL.md`, not the root `.claude/skills/`, which keeps the skills about plugins in general and the hosts. Claude Code loads it once a file in the plugin is read ([A plugin's skills](../../../docs/plugin-architecture.md#a-plugins-skills)).
- A plugin folder is named in kebab-case for what it does (`printing`, `lightroom-albums`), and its parts are named exactly `shared`, `portfolio`, `client-pipeline`, `bff-pipeline` and `be-pipeline`. The folder name is the plugin's ID everywhere: its Go `ID`, its manifest's `id`, the start of its pages' paths and of its Go routes.
- A React component's file is named for the component in PascalCase (`PrintCheckCard.tsx`); routes, hooks, utils, stores and constants stay kebab-case (`.claude/rules/naming-component-files.md`, `pnpm check component-names`).
- `plugins/<plugin-name>/shared` is that plugin's own shared code, used by its other parts. Code that more than one plugin or host uses goes in the root `shared/`.

## Where client-side code goes

For anything with client-side code (`portfolio`, `client-pipeline`), put a component, util or constant as close to the routes that use it as it can go, and move it up only when a second user needs it:

1. Used by one route, or by one route and the routes below it: colocate it in that route's folder, in a `-components/`, `-utils/` or `-constants/` folder. TanStack Router skips files and folders that start with `-` ([docs](https://tanstack.com/router/latest/docs/framework/react/routing/file-naming-conventions)), so they never become routes. Raise it to the highest route folder that is a parent of every route using it.
2. Used by routes in different branches of the route tree: the plugin's `shared` part (`plugins/<plugin-name>/shared/src/{components,utils,constants}`). In a host, the host's own `src/{components,utils,constants}`.
3. Used by more than one plugin, or by a host and a plugin: the root `shared/` (as `Segmented` is, `shared/components/Segmented.tsx`).

In a plugin, code that a route and a non-route file both use (a slot component, the Settings page, a store) goes in the part's own `src/{components,utils,hooks,queries,stores}`, as Printing's `src/utils/print-quality.ts` does.

```
plugins/photo-book/client-pipeline/src/routes/
  photo-books/
    route.tsx
    -components/BookCover.tsx      used by photo-books/ and the routes under it
    -constants/page-sizes.ts
    $id/
      index.tsx
      -components/SpreadEditor.tsx    used only by $id and below
```

Routes that hold colocated folders are written as folders (`photo-books/route.tsx`, `printing/queue/index.tsx`), not flat names (`photo-books.index.tsx`). Files in a route folder import each other with `#routes/…` (`#routes/printing/-components/PrintSizePicker`), since the repository has no relative imports. When code moves up a level, move it in the same pull request that adds its new user.

## Plugin pages

- A plugin's pages are TanStack Router file routes in its client-pipeline part's `src/routes/<plugin-id>/`, so each path starts with `/<plugin-id>/`. The pipeline's `vite.config.ts` merges every plugin's `src/routes/` into its route tree (virtual file routes, `physical("", dir)`), so they're typed in `routeTree.gen.ts`; never add a host route file for a plugin page.
- `__root.tsx` turns a plugin's page away with Not Found while the plugin is off (`utils/plugin-pages.ts`, from the `pluginPages` list in `plugins.gen.ts`), so a page needs no guard of its own.
- A plugin page isn't in the host's `nav-groups.ts`, so the header's breadcrumbs come from its route's `staticData.crumbs`: `fixedCrumbs("Printing", "Print Quality")`, or a `RouteCrumbs` with a `link` on the crumbs that lead back (`plugins/lightroom-albums/client-pipeline/src/routes/lightroom-albums/import/index.tsx`).
- The switch comes from the backend, so a plugin with pages has a `be-pipeline` part that registers it, even with no routes.
- Link to the pages from a slot, never from a host page: `sidebar.nav-end` for a sidebar group of its own (drawn with the host's `NavGroup`, as Printing does), or `sidebar.pipeline`, `sidebar.organize`, `sidebar.publish` or `sidebar.configuration` for one link in that section (a `NavItem`, as Lightroom Albums, Photo Sets, Likes and Gear Pictures do). A link to a page whose sibling sits under its path (`/printing` beside `/printing/queue`) sets `exact: true`, so both don't light up.

## Plugin settings

A plugin with settings sets `settings: { title, icon, component }` in its manifest, and Settings lists the page at `/settings/<plugin-id>` under its Plugins header while the plugin is on (`docs/settings.md`). The component draws the page's cards. Settings that every browser should share are saved by the plugin's Go part with `Services.Settings` (Printing's `GET` and `PUT /printing/presets`); a choice that's only this browser's stays in a store with `storedValue`.

## UI slots

A plugin adds to a host's UI only through slots. A slot is a place in the host's UI with a unique ID, where plugins' components are drawn.

- The host marks a place with `<Slot id="gallery.toolbar" />`. The ID is a string literal written in the JSX, so it can be found without running the code. IDs are `<page-or-area>.<place>` in kebab-case and unique within the host. Every slot of both hosts, with where it is, what it passes and who fills it, is in the generated `docs/reference/slots.md` (`pnpm docs:gen`, [Reference docs](../../../docs/reference-docs.md)).
- The list of slot IDs is generated, never written by hand: `pnpm plugins:gen` (`scripts/plugins-gen.mjs`) scans each host's `src/` for `<Slot id="…">` and writes the `SlotId` union type to the pipeline's `src/constants/slots.gen.ts` and the portfolio's `src/utils/slots.gen.ts`. It and `plugins.gen.ts` are git-ignored and written before each dev, build, typecheck, test and check (`docs/generated-files.md`), so never commit them. `pnpm check plugin-lists` fails when two slots share an ID, or when the committed `plugins_gen.go` or the pipeline's `package.json` is out of date.
- A plugin's client part exports its manifest (`PluginManifest` from the host's `src/utils/plugin-manifest.ts`) as the default of `src/index.ts`, and contributes to slots by ID: `slots: { "gallery.toolbar": [InstagramButton] }`. The keys are typed `SlotId`, so `pnpm check` fails on a slot that doesn't exist.
- `<Slot>` (`src/components/slot.tsx`) draws the components of every switched-on plugin that contributes to it, plugin by plugin in ID order and in each plugin's own order, each inside its own error boundary so a failing plugin can't break the page. A plugin's `src/index.ts` is its lazy chunk: it's loaded the first time a slot needs it while the plugin is on, so keep heavy code behind `lazy()` or in its routes. A slot with no contributions draws nothing.
- To give plugins a new place, add a `<Slot id>` in the host; never import a plugin component into a host page.
- When a host page needs a plugin's data rather than its components (the Gallery's likes), the manifest gives it through an optional field the host reads from every switched-on plugin (`likedBy`, read by `hooks/use-photo-likers.ts`), never by the host reading the plugin's data kind itself, so the host shows nothing while the plugin is off.
- When a host feature needs more from a plugin than components in one place (the map's Photo Set markers need the photos to group, a marker and a key row), the manifest gets a typed extension field the host reads from every switched-on plugin (`map: MapExtension`, `apps/portfolio/src/utils/map-extension.ts`), and the host code is named for the general idea, not the plugin (`map-groups.ts`, not `map-sets.ts`).
- A component in the root `shared/` can't import a host's `<Slot>`. Give it a context provider and placeholder in `shared/components/` (as `GearInfoSlotProvider` and `GearInfoSlot` in `gear-info-slot.tsx`), have each host's `__root.tsx` provide a function that returns its own `<Slot id>`, and draw the placeholder in the shared component. With the plugin off the place is empty, so put everything the plugin owns (the Gear Pictures picture and its drawing fallback) inside the slot.
- Every slot is listed in the host's `src/utils/slot-props.ts` (`SlotProps`) with a comment saying where it is, which the Slots reference shows (`object` when it passes nothing; `pnpm check reference-docs` fails without one). A slot that hands its components something lists its props there, and the host passes them beside the ID: `<Slot id="instagram-planned.photo" planned={planned} … />`. Keep them few and plain: data and callbacks, never the host's own state hooks.
- Both `client-pipeline` and `portfolio` have slots, each with its own IDs, `SlotProps` (`src/utils/slot-props.ts`) and `<Slot>` (`src/components/slot.tsx`); the portfolio's reads the generated `portfolioPlugins` directly, since the site is static. A `portfolio` part fills them through its manifest's `slots`, adds to the site menu through its manifest's `views` (listed after the host's lesser views, in plugin ID order) and to the map through its `map` (`PortfolioPluginManifest` in `apps/portfolio/src/utils/plugin-manifest.ts`, each with a `hasContent` that hides it while there's nothing to show) and adds its own pages; it imports the portfolio's components from `@servenup/portfolio/src/…`.

## Go folders

Go has its own layout ([go.dev: module layout](https://go.dev/doc/modules/layout)), so a Go part doesn't copy the TypeScript folders:

- No `src/`. A Go part is a `go.mod` plus package folders, with entry points in `cmd/<binary>/main.go`.
- Name each package for what it does (`routes`, `queue`, `exif`), never `utils`, `constants`, `helpers` or `common`. A constant lives in the package that uses it.
- A plugin's `be-pipeline` part has a `plugin.go` whose `init()` calls `plugin.Register(plugin.Plugin{ID, Name, Description, OnByDefault, Routes, Start})` from `apps/be-pipeline/plugin`. That package is the whole contract between the host and its plugins: plugins can't import `apps/be-pipeline/internal/...` (Go's `internal/` rule), so a host service a plugin needs is offered through `plugin.Services` (add a field there when one is missing): `Settings` (its saved settings), `Photos` (cut images from the photos in R2), `Pictures` (put an uploaded picture in R2 at the sizes asked for) and `Data` (save or delete one of its photo data files as a change waiting for Commit, and list a kind's files as the next Commit will have them). A `plugin.DataKind`'s `Clash` and `InUse` checks refuse a save or removal that clashes with the kind's other files, with a 409, in the same step as the write. `plugin.WriteResult` answers a save with the host's error shapes.
- A plugin adds its routes with `r.HandleFunc("METHOD /<plugin-id>/…", h)` on the `*plugin.Router` its `Routes` gets. Every path starts with the plugin's ID (anything else panics at start-up), and the router answers 404 while the plugin is off.
- Every Go plugin is built into the binary and registered at startup, whether it's switched on or not. Switching a plugin on or off in the pipeline only lazy-loads its TypeScript; Go code checks whether the plugin is on at runtime (a background job skips its work while it's off). Never use Go's runtime `plugin` package.
- Go that a plugin and the host, or two plugins, both need goes in `apps/be-pipeline/plugin` (a test stand-in in `plugin/plugintest`, as `plugintest.Data` is), never copied: `pnpm check go-dupes` fails on Go copied between modules (`docs/go-duplicate-check.md`).
- Add a new Go plugin module to `go.work`, then run `pnpm plugins:gen` to rewrite `cmd/api/plugins_gen.go`.

## Portfolio builds

The portfolio is one static build on GitHub Pages. `scripts/plugins-gen.mjs` writes its `src/utils/plugins.gen.ts` from the committed `plugins/PLUGINS.json` switch file, importing only the manifests of plugins that aren't switched off, so the site menu and the build-time data leave an off plugin out. Every plugin's portfolio pages are still in the route tree, and `guardPluginPage` answers Not Found for them while the plugin is off. So nothing outside a plugin may import from its portfolio part: a host page reaches it only through the generated list. Build-time data comes from the part's `vite.ts` as a virtual module, with its types in a `.d.ts` in the part's `src/`, which the portfolio's `tsconfig.json` includes (never a triple-slash reference).

## Plugin data

- A plugin's photo data files are named for the plugin, so the data shows whose files are whose: each `plugin.DataKind`'s folder is the plugin's ID (or `<id>-<what>` for a second kind), and its combined file has the ID in capitals, such as `bio/ALLBIO.json`. `pluginKinds` in `internal/github/kinds.go` panics on a kind that isn't.
- Host data never holds a plugin's data: a photo's JSON (and an album's or tag's) has no field a plugin owns. The plugin keeps its own kind, one file per photo (or album, tag) named by its ID, and a host page gets it merged in through the plugin: at build time through the portfolio part's `vite.ts` or manifest, and in the pipeline through the manifest (as `likedBy` is). A field a plugin owns that's still in the photo JSON moves out to the plugin's kind when the feature becomes a plugin, and leaves `newPhotoJSON`, the backfill and the portfolio's `Photo` type.
- Switching a plugin off never deletes, moves or rewrites its data. Its files stay in the photo data, Commit keeps combining them and deleting a photo keeps cleaning them (`WithoutPhoto`), so the plugin finds them as it left them when it's switched back on. A plugin has no "off" clean-up step.

## Who may import what

- A host (`apps/*`) imports from `shared/` and from itself. Never from `plugins/`, and never from another host.
- `shared/` imports only from `shared/`. Never from a host or a plugin.
- A plugin part imports from the host it plugs into (a `client-pipeline` part from `@servenup/client-pipeline`), from `shared/`, from its own plugin's `shared` part and from itself. Never from another plugin, and never from another part of its own plugin (a `client-pipeline` part can't import its `be-pipeline` or `portfolio` part).
- The one exception: each host has a generated file that lists every plugin (`cmd/api/plugins_gen.go` in Go, committed; `src/utils/plugins.gen.ts` in the pipeline and in the portfolio, git-ignored), both written by `scripts/plugins-gen.mjs` (`docs/generated-files.md`). Never edit them by hand, and never import a plugin anywhere else in a host. The pipeline's and portfolio's `vite.config.ts` also read each plugin's routes folder, and the portfolio's loads each portfolio part's `vite.ts`, by path.

Fallow enforces these rules for TypeScript: the `boundaries` in `.fallowrc.json` give each host and each plugin its own zone, and `pnpm check` (and CI) fails on an import that crosses a boundary. Never silence one with a `fallow-ignore` comment or by adding an `allow` to the config; move the code instead. The one exception is the committed photo data in `apps/portfolio/src/data`: it's files the pipeline commits, not code, so it's a `photo-data` zone every package may read, imported as `@servenup/photo-data/…`. Every package imports another by its package name and its own files by its `#folder/…` imports, never by a relative path (`.claude/rules/package-imports.md`); the `servenup/package-imports` lint rule fails on any import that breaks that or the list above, including one plugin part importing another. Fallow doesn't read Go, so the Go rules come from Go itself (`internal/` and the compile-time ban on import cycles) and from `pnpm check plugin-lists` (`scripts/checks/plugin-lists.mjs`), which fails when a Go file outside `plugins_gen.go` imports a plugin, when one plugin imports another, or when `plugins_gen.go` or the pipeline's `package.json` is out of date. Every npm version comes from the pnpm catalog (`.claude/rules/dependencies.md`, `pnpm check catalog`).

If code a host needs is in a plugin, the code belongs in `shared/` (or in the host). If code in `shared/` needs something from a host, move that piece into `shared/` too.

## Adding a plugin

Follow the `add-plugin` skill: it goes through building a plugin, or moving a feature into one, step by step.
