# Timeline

The Timeline plugin is the portfolio's [Timeline](timeline.md) at `/timeline`, which lists the photos by month and day with a scrubber down its right edge. It lives in `plugins/timeline/`, and it's on by default, since the Timeline was part of the portfolio before plugins.

- `plugins/timeline/be-pipeline/`: registers the plugin so its switch shows in Settings → Plugins. It has no routes and no photo data of its own.
- `plugins/timeline/portfolio/`: the Timeline page (`src/routes/timeline.tsx`), its display options and scrubber (`src/components/`), and their settings, the scrubber's ticks and the old links it still opens (`src/utils/`). Its manifest lists the Timeline as a main view with `order: 20`, so it's a big tile in the site menu and on the homepage between the [Maps plugin](../../maps/docs/README.md)'s Map and Color, as before. It also marks the view as having the portfolio's filters (`carriesFilters`) and a search box (`searchBox`), so the site menu's link still carries the filters, the text search and the Timeline's remembered display options to it.
- The URL stays `/timeline`, the plugin's own ID, so no link changes.

Off, `/timeline` is **Not Found** and its tile is gone from the site menu and the homepage.

Other plugins add to the Timeline through the host's extension type, since a plugin never imports another: a manifest's `timeline` (`apps/portfolio/src/utils/timeline-extension.ts`, read by `utils/timeline-plugins.tsx`), as [Trips](../../trips/docs/README.md) adds its Trip names beside the days, each day's route sketch and each month's **Trip lines** maps. Trips doesn't require the Timeline: with the Timeline off, Trips keeps its Trip Lines, Trip pages and map lines, and its Timeline parts just aren't drawn anywhere. The **Timeline Header** spotlight zone stays in the host (`utils/spotlight-zones.ts`, `components/header-spotlight.tsx`), so the pipeline's Site Spotlight page still lists it while the plugin is off, but the portfolio doesn't show it over the Not Found page.

> **Frontend analogy:** the extension type is like a React context's value shape that the host owns: the Timeline renders whatever every plugin puts in, and Trips fills it in without knowing whether anything reads it.
