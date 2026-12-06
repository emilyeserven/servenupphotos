# Maps

The Maps plugin is the portfolio's [Map](map.md) at `/map` and its place pages at `/maps/<kind>/<place>`, with their [link preview images](map-link-previews.md). It lives in `plugins/maps/`, and it's on by default, since the Map was part of the portfolio before plugins.

- `plugins/maps/be-pipeline/`: registers the plugin so its switch shows in Settings → Plugins. It has no routes and no photo data of its own. [Trips](../../trips/docs/README.md) requires it, since Trips draws its lines on the Map, so switching Maps off switches Trips off too.
- `plugins/maps/portfolio/`: the Map (`src/routes/map.tsx`) and its controls, key and markers (`src/components/`), the place pages (`src/routes/maps.$kind.$slug.tsx`, `maps.all.tsx`), and the build step that writes them with their preview images (`vite.ts`, `map-preview/`). Its manifest lists the Map as a main view, so it's the first big tile in the site menu and on the homepage.
- It keeps the public paths it had: its `package.json` claims `/map` and `/maps` (`claimedPaths`, [Claimed paths](../../../docs/plugin-architecture.md)).

Off, the Map and the place pages are **Not Found**, the Map's tile is gone from the site menu and the homepage, and the photo viewer and the homepage's backdrop leave out their **View on map** links (`isPageOn` in `apps/portfolio/src/utils/plugin-pages.ts`).

Still in the host for now: the map's building blocks that other plugins draw with (`utils/map-extension.ts`, `map-groups.ts`, `map-photos.ts`, `map-display.ts`, `components/map-pin-style.ts`, `map-legend-symbols.tsx`, as Photo Sets' markers use), and Trips' layers (`components/trip-lines-layer.tsx`, `trip-flow-layer.tsx`, `map-trip-toggles.tsx`, `map-trip-row.tsx`, `utils/trip-lines-map.ts`, `map-trips.ts`), which move to the Trips plugin next. Places, which the Map's place picker and place areas read, becomes its own plugin after that, and Maps will require it.
