---
name: plugin-architecture
description: Use when creating, moving or importing files in apps/, shared/ or plugins/, or when adding a plugin, so every file lands in the right folder and imports only what its layer allows.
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
go.work                 every Go module: apps/be-pipeline and each plugins/*/be-pipeline
```

- A TypeScript part's code goes in one of the `src/` folders listed for it, and nowhere else. `routes` holds TanStack Router file routes (client, portfolio) or Fastify routes (BFF); `queries` holds the API types plus `queryOptions` / `mutationOptions`; `utils` holds plain functions; `constants` holds fixed values; `components` holds React components; `hooks` holds React hooks (`use-*.ts`); `stores` holds Zustand stores. Any client-side package may have `hooks` and `stores`. There is no `lib` folder: a pure function goes in `utils`.
- A plugin has only the parts it needs. A plugin with no portfolio side has no `portfolio/` folder.
- A plugin folder is named in kebab-case for what it does (`instagram`, `photo-book`), and its parts are named exactly `shared`, `portfolio`, `client-pipeline`, `bff-pipeline` and `be-pipeline`.
- `plugins/<plugin-name>/shared` is that plugin's own shared code, used by its other parts. Code that more than one plugin or host uses goes in the root `shared/`.

## Where client-side code goes

For anything with client-side code (`portfolio`, `client-pipeline`), put a component, util or constant as close to the routes that use it as it can go, and move it up only when a second user needs it:

1. Used by one route, or by one route and the routes below it: colocate it in that route's folder, in a `-components/`, `-utils/` or `-constants/` folder. TanStack Router skips files and folders that start with `-` ([docs](https://tanstack.com/router/latest/docs/framework/react/routing/file-naming-conventions)), so they never become routes. Raise it to the highest route folder that is a parent of every route using it.
2. Used by routes in different branches of the route tree: the plugin's `shared` part (`plugins/<plugin-name>/shared/src/{components,utils,constants}`). In a host, the host's own `src/{components,utils,constants}`.
3. Used by more than one plugin, or by a host and a plugin: the root `shared/`.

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

Routes that hold colocated folders are written as folders (`photo-books/route.tsx`), not flat names (`photo-books.index.tsx`). When code moves up a level, move it in the same pull request that adds its new user.

## Plugin pages

- A plugin's pages are TanStack Router file routes in its client-pipeline part's `src/routes/<plugin-id>/`, so each path starts with `/<plugin-id>/`. The pipeline's `vite.config.ts` merges every plugin's `src/routes/` into its route tree (virtual file routes, `physical("", dir)`), so they're typed in `routeTree.gen.ts`; never add a host route file for a plugin page.
- `__root.tsx` turns a plugin's page away with Not Found while the plugin is off (`utils/plugin-pages.ts`, from the `pluginPages` list in `plugins.gen.ts`), so a page needs no guard of its own. Run `pnpm plugins:gen` after adding a plugin's first page.
- The switch comes from the backend, so a plugin with pages has a `be-pipeline` part that registers it, even with no routes.
- Link to the pages from a slot (`sidebar.nav-end` for a sidebar group, drawn with the host's `NavGroup`), never from a host page.

## UI slots

A plugin adds to a host's UI only through slots. A slot is a place in the host's UI with a unique ID, where plugins' components are drawn.

- The host marks a place with `<Slot id="gallery.toolbar" />`. The ID is a string literal written in the JSX, so it can be found without running the code. IDs are `<page-or-area>.<place>` in kebab-case (`photo.sidebar`, `nav.main`, `settings.sections`) and unique within the host.
- The list of slot IDs is generated, never written by hand: `pnpm plugins:gen` (`scripts/plugins-gen.mjs`) scans the host's `src/` for `<Slot id="…">` and writes `src/constants/slots.gen.ts`, which exports the `SlotId` union type. It and `plugins.gen.ts` are git-ignored and written before each dev, build, typecheck, test and check (`docs/generated-files.md`), so never commit them. `pnpm check plugin-lists` fails when two slots share an ID, or when the committed `plugins_gen.go` or the pipeline's `package.json` is out of date.
- A plugin's client part exports its manifest (`PluginManifest` from the host's `src/utils/plugin-manifest.ts`) as the default of `src/index.ts`, and contributes to slots by ID: `slots: { "gallery.toolbar": [InstagramButton] }`. The keys are typed `SlotId`, so `pnpm check` fails on a slot that doesn't exist.
- `<Slot>` (`src/components/slot.tsx`) draws the components of every switched-on plugin that contributes to it, plugin by plugin in ID order and in each plugin's own order, each inside its own error boundary so a failing plugin can't break the page. A plugin's `src/index.ts` is its lazy chunk: it's loaded the first time a slot needs it while the plugin is on, so keep heavy code behind `lazy()` or in its routes. A slot with no contributions draws nothing.
- To give plugins a new place, add a `<Slot id>` in the host; never import a plugin component into a host page.
- A slot that hands its components something lists it in the host's `src/utils/slot-props.ts` (`SlotProps`), and the host passes those props beside the ID: `<Slot id="instagram-planned.photo" planned={planned} … />`. Keep them few and plain: data and callbacks, never the host's own state hooks.
- `portfolio` and `client-pipeline` each have their own slots and their own `slots.gen.ts`. A plugin part imports the `SlotId` of the host it belongs to.

## Go folders

Go has its own layout ([go.dev: module layout](https://go.dev/doc/modules/layout)), so a Go part doesn't copy the TypeScript folders:

- No `src/`. A Go part is a `go.mod` plus package folders, with entry points in `cmd/<binary>/main.go`.
- Name each package for what it does (`routes`, `queue`, `exif`), never `utils`, `constants`, `helpers` or `common`. A constant lives in the package that uses it.
- A plugin's `be-pipeline` part has a `plugin.go` whose `init()` calls `plugin.Register(plugin.Plugin{ID, Name, Description, OnByDefault, Routes, Start})` from `apps/be-pipeline/plugin`. That package is the whole contract between the host and its plugins: plugins can't import `apps/be-pipeline/internal/...` (Go's `internal/` rule), so a host service a plugin needs is offered through `plugin.Services` (add a field there when one is missing).
- A plugin adds its routes with `r.HandleFunc("METHOD /<plugin-id>/…", h)` on the `*plugin.Router` its `Routes` gets. Every path starts with the plugin's ID (anything else panics at start-up), and the router answers 404 while the plugin is off.
- Every Go plugin is built into the binary and registered at startup, whether it's switched on or not. Switching a plugin on or off in the pipeline only lazy-loads its TypeScript; Go code checks whether the plugin is on at runtime (a background job skips its work while it's off). Never use Go's runtime `plugin` package.
- Add a new Go plugin module to `go.work`, then run `pnpm plugins:gen` to rewrite `cmd/api/plugins_gen.go`.

## Portfolio builds

The portfolio is built in Docker, which copies only the plugins switched on in the pipeline's plugin config. So a portfolio part must build on its own: nothing outside a plugin may import from it, and a host page reaches it only through a slot. Don't make the portfolio build depend on a plugin folder being there.

## Who may import what

- A host (`apps/*`) imports from `shared/` and from itself. Never from `plugins/`, and never from another host.
- `shared/` imports only from `shared/`. Never from a host or a plugin.
- A plugin part imports from the host it plugs into (a `client-pipeline` part from `@servenup/client-pipeline`), from `shared/`, from its own plugin's `shared` part and from itself. Never from another plugin, and never from another part of its own plugin (a `client-pipeline` part can't import its `be-pipeline` or `portfolio` part).
- The one exception: each host has a generated file that lists every plugin (`cmd/api/plugins_gen.go` in Go, `src/utils/plugins.gen.ts` in the pipeline, both written by `pnpm plugins:gen`). Never edit it by hand, and never import a plugin anywhere else in a host.

Fallow enforces these rules for TypeScript: the `boundaries` in `.fallowrc.json` give each host and each plugin its own zone, and `pnpm check` (and CI) fails on an import that crosses a boundary. Never silence one with a `fallow-ignore` comment or by adding an `allow` to the config; move the code instead. The one exception is the committed photo data in `apps/portfolio/src/data`: it's files the pipeline commits, not code, so it's a `photo-data` zone every package may read, imported as `@servenup/photo-data/…`. Every package imports another by its package name and its own files by its `#folder/…` imports, never by a relative path out of its folder (`.claude/rules/package-imports.md`); the `servenup/package-imports` lint rule fails on any import that breaks that or the list above, including one plugin part importing another. Fallow doesn't read Go, so the Go rules come from Go itself (`internal/` and the compile-time ban on import cycles) and from `pnpm check plugin-lists` (`scripts/checks/plugin-lists.mjs`), which fails when a Go file outside `plugins_gen.go` imports a plugin, when one plugin imports another, or when a generated plugin or slot list is out of date.

If code a host needs is in a plugin, the code belongs in `shared/` (or in the host). If code in `shared/` needs something from a host, move that piece into `shared/` too.

## Adding a plugin

- [ ] Create `plugins/<plugin-name>/` with only the parts the feature needs, each with the `src/` folders above (or the Go layout).
- [ ] TypeScript parts: a `package.json` named `@servenup/<plugin-name>-<part>` listing the packages it imports (from the `catalog:`) and a `test` script like the host's, its host as a `workspace:*` dependency (`@servenup/client-pipeline`, imported as `@servenup/client-pipeline/src/…`), an `imports` map giving each of its `src/` folders a `#folder/*` import (copy the host's), `exports` `{".": "./src/index.ts"}`, and a `tsconfig.json` that extends the host's (`../../../apps/<part>/tsconfig.json`). The client part's entry is `src/index.ts`, exporting its `PluginManifest` as default. The workspace already includes `plugins/*/*`.
- [ ] Go part: `go.mod` (module `github.com/emilyeserven/servenupphotos/plugins/<plugin-name>/be-pipeline`, package named for the plugin without hyphens), `plugin.go` registering the plugin, a line in `go.work`, and `pnpm plugins:gen`. Its routes start with `/<plugin-name>/`, their fixtures go in `scripts/fixtures/<plugin-name>.mjs`, and settings it needs live in `Services.Settings`, not the host's settings struct.
- [ ] Add the plugin's UI through its manifest's `slots`. If no slot fits, add a `<Slot id>` to the host in the same pull request.
- [ ] Regenerate the hosts' plugin lists, then run `pnpm check` and `go test ./...` from `apps/be-pipeline`.
- [ ] Add `docs/<plugin-name>.md` (`.claude/rules/docs.md`), and add the plugin's screenshot fixtures.
