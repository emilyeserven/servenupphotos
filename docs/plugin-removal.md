# Deleting a plugin

Every plugin can be deleted by removing its folder in `plugins/`, not only switched off, and the portfolio, the pipeline and the Go backend still build and run; `pnpm check:without-plugins` (`scripts/without-plugins.mjs`) and the **Plugin removal** workflow (`.github/workflows/plugin-removal.yml`) show it.

> **Frontend analogy:** it's like deleting a feature folder from an app whose routes and menus come from a generated manifest: nothing hand-written imports the feature, so the next build simply doesn't have it.

## What makes it work

- **Generated lists:** the only files that name a plugin are generated from the folders there are (`pnpm plugins:gen`): Go's `plugins_gen.go`, each host's `plugins.gen.ts`, slot list and `package.json` dependencies, and the route trees, which Vite writes again on its next run ([Plugin architecture](plugin-architecture.md)).
- **Links by plain path:** host code, and a plugin linking to another plugin, reaches a plugin's page with `PluginLink`, never a typed route, and the link is left out (or shown unlinked) while the page isn't there ([Plugin pages](plugin-architecture.md#plugin-pages), [The portfolio](plugin-architecture.md#the-portfolio)).
- **Old addresses in the plugin:** a page's old address is in its plugin's `movedPages`, so it goes with the plugin instead of staying in the host as a route to a page that's gone.
- **Slots of other plugins:** a slot a plugin marks is listed in the host's `SlotProps`, so a plugin filling it still typechecks ([UI slots](plugin-architecture.md#ui-slots)).
- **Required plugins:** a Go plugin whose `Requires` names a plugin that's gone counts as off (`plugin.On`), so the pipeline never loads its client part.
- **Photo data stays:** the plugin's committed files in the photo data aren't deleted; with the plugin gone, nothing reads or rewrites them.

## Checking it

`pnpm check:without-plugins` deletes each plugin's folder in turn, regenerates the lists, builds both Vite apps, typechecks every package and vets the Go backend, then puts the folder back; name plugins to try only those (`pnpm check:without-plugins maps trips`). It takes about 45 seconds a plugin and needs a working tree without changes, since it puts files back with `git checkout`. The **Plugin removal** workflow runs it after every merge to main and from the Actions tab, where it can be given plugin IDs.
