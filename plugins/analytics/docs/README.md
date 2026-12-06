# Portfolio analytics

The published portfolio counts visits with [Umami Cloud](https://umami.is/), a cookie-free analytics service. It's the **Analytics** plugin (`plugins/analytics/`), whose portfolio part's `vite.ts` adds Umami's script tag to the head of `index.html` when the site is built, so every page the portfolio serves loads it.

It was the first plugin whose only portfolio part is a `vite.ts` ([Plugin architecture](../../../docs/plugin-architecture.md)), so it's the example to copy for that.

## The plugin

- **Its parts:** `plugins/analytics/be-pipeline/plugin.go` registers it so its switch shows in Settings → Plugins (on by default, since it was part of the portfolio before plugins), and `plugins/analytics/portfolio/vite.ts` adds the script tag (`UMAMI_TAG`, through Vite's `transformIndexHtml` hook, [Vite plugin API](https://vite.dev/guide/api-plugin#transformindexhtml)). It adds no pages, menu entries or slots.
- **Switched off:** the portfolio's production build leaves the plugin's `vite.ts` out ([The portfolio](../../../docs/plugin-architecture.md#the-portfolio)), so the built pages have no script tag and nothing is counted. `src/utils/page-views.ts` stays in the portfolio, since `main.tsx` and the Likes plugin call it; with no script tag on the page it drops each send instead of keeping it waiting.

> **Frontend analogy:** the plugin is a Vite plugin that does what you'd otherwise paste into `index.html` by hand, so switching it off removes the tag from the build the way deleting the line would.

## What it covers

- **One page view per page.** The portfolio writes almost every control to the URL's query: filters, sorting, view modes, the photo open in the lightbox, the map's position. Umami's automatic tracking counted each of those URL changes as a page view, so one visit to the Grid could count dozens of times. The script now has `data-auto-track="false"`, and `src/utils/page-views.ts` sends a page view only when the path changes (`/grid` to `/map`, say). The view's URL includes the query the page opened with, so Umami's query parameter report still shows how people arrive.
- **Queries as events.** A change to the query alone is sent as a custom event named `query`, with `page` and each query value as properties (`sort`, `photo`, `album`, …). It waits until the query has stayed the same for two seconds, so dragging a slider or panning the map sends one event, not one per step. Explore them on Umami's **Events** tab: pick `query`, then break it down by a property to see, for example, which sorts or albums people choose. ([Umami event data](https://umami.is/docs/event-data))
- **Likes.** Liking or unliking a photo sends a `like` or `unlike` event with the photo's id as `photo` (see [Portfolio Likes](../../likes/docs/portfolio-likes.md)). `sendEvent` in `page-views.ts` sends any custom event.
- **Photo pages** (`/photos/<id>/`, see [photo-viewer.md](../../../docs/photo-viewer.md)) and map pages (`/maps/…/`) are copies of the built `index.html` with their own preview tags, so they carry the script too. A visit that arrives from a shared link is counted under that page's path, then under the app's URL after it opens the photo or view.
- **Only the real site.** `data-domains="servenupphotos.net"` tells the script to stay quiet on any other host, so `pnpm dev`, `vite preview` and `pnpm shot` don't add visits. The pipeline doesn't load the script.

- **The script tag's id is `umami-script`, never `umami`.** Browsers expose any element with an id as a global of the same name, so `id="umami"` makes `window.umami` the script tag. Umami's script only sets up its tracker when `window.umami` is empty, so with that id it never did, and from 2 November to 2 December 2026 nothing was counted. The plugin's `vite.test.ts` fails if the tag's id stops matching `UMAMI_SCRIPT_ID` in `page-views.ts` or becomes `umami`, and the portfolio's `page-views.test.ts` fails if `index.html` names an element `umami`.

> **Frontend analogy:** `trackPageViews` is a global `useEffect` on the router's location: it compares `location.pathname` with the last one it saw, and sends a beacon only when that changes. The query event is a debounced effect on `location.search`.

To keep your own visits out of the numbers, run `localStorage.setItem("umami.disabled", 1)` in the browser console on servenupphotos.net. Umami skips that browser from then on.

The site's ID (`data-website-id`) is public by design; it only says which Umami site the visits belong to. The numbers are on the Umami Cloud dashboard.
