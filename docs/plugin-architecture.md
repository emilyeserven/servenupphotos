# Plugin architecture

The repo is moving to a plugin monorepo: host apps in `apps/`, code every host may use in `shared/`, and features as plugins in `plugins/<plugin-name>/`, each adding to one or more hosts. The `plugin-architecture` skill (`.claude/skills/plugin-architecture/SKILL.md`) holds the folder layout and import rules; this doc says how plugins are loaded.

## Status

The empty frame exists: `shared/` is the `@servenup/shared` workspace package, `plugins/*/*` are workspace packages (each plugin's `be-pipeline` part excepted, which `go.work` at the repo root lists instead), and `pnpm check plugin-layout` (`scripts/checks/plugin-layout.mjs`) checks that `shared/` and every plugin follow the layout. `shared/` holds the portfolio code the pipeline uses (its `lib/` files in `shared/utils/`, its components in `shared/components/`), which both apps import as `@shared/…`. The Go backend can load plugins (below); no plugin exists yet.

> **Frontend analogy:** `go.work` is Go's `pnpm-workspace.yaml`: it lists the Go modules in the repo so they build together from their local folders ([go.dev](https://go.dev/ref/mod#workspaces)).

## How plugins load

- **be-pipeline (Go):** every Go plugin is compiled into the binary. Its `init()` calls `plugin.Register(...)`, a generated `cmd/api/plugins_gen.go` blank-imports each plugin so that `init()` runs, and the router mounts every registered plugin's routes. This is how Go's own `database/sql` drivers register ([pkg.go.dev](https://pkg.go.dev/database/sql#Register)). Go's runtime `plugin` package is not used: it doesn't run on Windows and needs the exact same build for host and plugin ([pkg.go.dev](https://pkg.go.dev/plugin)).
- **The Go contract:** `apps/be-pipeline/plugin` is the package plugins import. A `plugin.Plugin` has an `ID` (its folder name, which every one of its routes starts with), a `Name` and `Description` for the Plugins settings page, `OnByDefault`, and two optional functions: `Routes(r, services)`, called once at start-up to add its routes to a `*plugin.Router` that answers 404 while the plugin is off, and `Start(ctx, services)`, its background work, started once in its own goroutine. `plugin.Services` hands it `Enabled()`, a logger tagged with its ID, and a folder next to the settings file for its own files (`plugins/<id>/`).
- **The switches:** each plugin's on/off state is the `plugins` map in the settings file, by ID; a plugin missing there is on only if `OnByDefault`. `GET /plugins` lists every plugin compiled in with its switch, and `PUT /plugins/{id}` with `{"enabled": true}` flips one (`internal/httpapi/plugins.go`). The Plugins card in [Settings](settings.md) shows them as switches. The switch is read on every request, so it takes effect at once with no restart.
- **The generated list:** `pnpm plugins:gen` (`scripts/plugins-gen.mjs`) writes `cmd/api/plugins_gen.go` from the `go.mod` of every `plugins/*/be-pipeline`, and `pnpm check plugin-lists` fails when it's out of date or when any other Go file imports a plugin.
- **bff-pipeline (Fastify):** each plugin exports a Fastify plugin, and the host registers them all at startup ([Fastify plugins](https://fastify.dev/docs/latest/Reference/Plugins/)).
- **client-pipeline:** each plugin's `client-pipeline/src/index.ts` exports a manifest (`PluginManifest`, `src/utils/plugin-manifest.ts`): its ID and the components it adds to each slot. `pnpm plugins:gen` writes `src/utils/plugins.gen.ts`, one `() => import(…)` per plugin, by path so the pipeline needs no dependency on it. A plugin's code is loaded only once a slot needs it while its switch in Settings is on (`GET /api/plugins`). The Go side needs no change, since its routes are always there and check at runtime whether the plugin is on. Plugin pages (routes) come with the first plugin.
- **portfolio:** a static build, made in Docker. The image reads the plugin config (switched on and off in the pipeline), copies only the `portfolio` and `shared` parts of the plugins that are on, generates the plugin list from what it copied, and builds. The GitHub Pages deploy publishes that build, so a plugin that's off never reaches the site's bundle.

> **Frontend analogy:** the router's on/off check is a route guard, like TanStack Router's `beforeLoad` redirecting away from a page whose feature flag is off: the route is always in the tree, and the guard decides on each visit. The Go side as a whole works like a route manifest where every module is imported eagerly instead of with `React.lazy`, and each module pushes itself into a shared registry when its file runs. The generated plugin list is like `routeTree.gen.ts`: a script writes the one file that names every plugin, so no hand-written host code does.

## UI slots

Plugins add to a host's UI only through slots: places in the host's pages marked `<Slot id="gallery.toolbar" />`, each with a unique ID. `pnpm plugins:gen` scans the host for those IDs and writes `src/constants/slots.gen.ts`, the `SlotId` type plugins import, so a plugin naming a slot that doesn't exist fails the typecheck; `pnpm check plugin-lists` fails when it's out of date or an ID is used twice. A plugin's manifest lists the components it adds to each slot, and `<Slot>` (`src/components/slot.tsx`) draws those of every switched-on plugin, each in its own error boundary.

The pipeline's slots:

- `sidebar.nav-end`: below the sidebar's page groups, for a plugin's own group of links.

> **Frontend analogy:** a slot is a named `children` prop the host leaves open, like a layout's `<Outlet />`, except any number of plugins can fill it and the host never imports them.

## Where client-side code goes

Client-side code sits beside the routes that use it: a component, util or constant used by one route (and the routes below it) goes in a `-components/`, `-utils/` or `-constants/` folder in that route's folder, raised to the highest parent route that covers every user. Code used across branches of the route tree goes in the plugin's `shared` part (or, in a host, the host's own `src/` folders), and code used by more than one plugin goes in the root `shared/`.

## Import rules

A host imports only `shared/`; `shared/` imports only itself; a plugin imports hosts, `shared/` and its own plugin. The generated plugin lists are the only host files that name a plugin. Fallow checks this for TypeScript as part of `pnpm check`: `.fallowrc.json` puts `shared/`, each host and each plugin in its own boundary zone, and the generated `plugins.gen.ts` files in a zone of their own that may import plugins. The committed photo data in `apps/portfolio/src/data` is its own `photo-data` zone that every package may read, imported as `@data/…`: it's files the pipeline commits, not code.
