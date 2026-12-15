# Settings

Settings (`/settings`) is a page with a side navigation, like Update Data: **Connections** (`/settings/connections`, where `/settings` opens) has the Cloudflare R2 and GitHub settings the pipeline uses and **Chrome extension** the Edit in Pipeline extension; then, under a **Plugins** header, **All plugins** is a grid of tiles, one for each plugin, each with the plugin's icon (its Go part's `Icon`, drawn by `components/settings/plugin-icon.tsx`), name, description and switch; clicking anywhere on a tile flips it. The plugins on their own come first; then each plugin that others require gets a box of its own with those plugins (Instagram with Post Directly to Instagram, `pluginTree` and `pluginGroups` in `utils/plugin-requires.ts`), and a tile says which plugins it needs, which turn off with it, and warns while a plugin it needs is off (`requiresNotes`), followed by one page for each switched-on plugin with settings, at `/settings/<plugin ID>`. A subpage's `heading` (`components/section-nav.tsx`) draws such a header. The pages are listed in `components/settings/pages.tsx`, and the routes are `routes/settings.tsx` (the side navigation), `settings.index.tsx` and `settings.$section.tsx`. The Go backend saves them to `SETTINGS_FILE`: `apps/be-pipeline/data/settings.json` (git-ignored) with `pnpm dev:be`, or `/data/settings.json` on the `pipeline-data` Docker volume. The file is readable only by its owner.

The R2 secret access key and the GitHub token are **write-only**: `GET /settings` reports only whether each is set and its last four characters, so after saving you can replace or clear a secret but never read it back. In a `PUT /settings/{r2,github}` body, leaving the secret out keeps it, `""` clears it, and any other value replaces it.

> **Frontend analogy:** it works like the "Change password" field on an account page. You can set a new password, but the site never shows you the current one. The real value exists only on the backend.

## LLM features

**LLM features** (`/settings/llm`, `components/settings/llm-card.tsx`), after Chrome extension, has one switch that turns every LLM feature in the pipeline and its plugins on or off, saved as soon as it's flipped with `PUT /settings/llm`. See [LLM features](llm-features.md).

## Plugin pages

A plugin with settings names its page in its manifest's `settings` (`title`, `icon` and the `component` that draws it, `utils/plugin-manifest.ts`), and Settings lists it after the pipeline's own pages while the plugin is switched on; switched off, its page says so. The page draws inside an error boundary, so a broken plugin can't take Settings down. **Post Directly to Instagram** holds the access token the [Instagram queue](../plugins/post-to-instagram/docs/README.md) posts with, write-only like the others (`PUT /api/post-to-instagram/settings`); **Test connection** asks Instagram which account it's for. Saving a new token records when (`tokenSavedAt`), so the backend can refresh it a week later. A plugin's card can be a `SettingsCard` with its own `save` (`components/settings/sections.tsx`), as that one is, or anything else: **Printing** edits its print sizes ([Printing › Print size](../plugins/printing/docs/README.md#print-size)).

> **Frontend analogy:** a plugin's `settings` is like a route-level `lazy()` component the host registers by name: the host owns the URL and the navigation, and only asks the plugin what to draw.

The GitHub card also has **Keep untitled photos as drafts**, on by default, saved as `includeUntitled: false`; leaving `includeUntitled` out of a `PUT /settings/github` body keeps it. See [Drafts](drafts.md).

Below them, **Plugins** has a switch for each plugin the backend has (`components/settings/plugins-card.tsx`, from `GET /api/plugins`). Flipping one saves it at once with `PUT /api/plugins/{id}`, and the backend's routes for that plugin follow it from the next request, with no restart ([plugin architecture](plugin-architecture.md)). Once GitHub is set up, the switch is also saved as a change waiting for Commit (`plugins/<id>.json`), so the portfolio's next build follows it too ([The portfolio](plugin-architecture.md#the-portfolio)). With no plugins yet, the card says so.

Each tile ends with how much data the plugin has (`GET /api/plugins/usage`, `utils/plugin-usage.ts`): its files in the photo data as the next Commit will have them, the photos with its fields filled in, whether it has settings saved and its local files, such as "12 files · 4 photos". A plugin with none says **No saved data**, in amber, or **Keeps no data of its own** for one, such as a portfolio view, that never keeps any. **Without data (N)** above the tiles shows only those plugins in one grid, to find the ones nobody uses before switching them off or [deleting their folders](plugin-removal.md); **All plugins** goes back to the grouped grid. What counts as each plugin's data is in [Counting a plugin's data](plugin-architecture.md#how-plugins-load). The count needs GitHub set up; when it can't be read, the card says why and the tiles and switches still work.

> **Frontend analogy:** it's like a bundle analyzer's "unused modules" view: each plugin reports which folders and fields are its own, and the page sums them, so a zero means nothing in the photo data would miss the plugin.

The Grid plugin's page, **Grid** (`/settings/grid`), has a checkbox for each of the portfolio Grid's views (Square, Natural and Table), saved as a change waiting for Commit; see [Portfolio Grid](../plugins/grid/docs/grid.md#switching-views-off). It was the host's **Grid views** page, and the old `/settings/grid-views` address opens it.

Next, **Edit in Pipeline (Chrome extension)** downloads the [Chrome extension](chrome-extension.md) made for the pipeline's own address, with the steps to install it.

## Status

**Settings › Status** (`/settings/status`, under Settings in the sidebar) checks the pipeline itself: whether the BFF and the Go backend answer (`GET /api/health`), whether the saved R2 and GitHub settings connect, with **Recheck**, and the backend's hello. It was the home page before the [Dashboard](dashboard.md) took its place. Its route file is `routes/settings_.status.tsx`: the `_` keeps it from being drawn inside the Settings page, which has no `<Outlet>`.

> **Frontend analogy:** it's a health-check page, like a `/status` route that pings each API your app depends on.
