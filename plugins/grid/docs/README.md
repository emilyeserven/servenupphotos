# Grid

The **Grid** plugin (`plugins/grid`) is the portfolio's Grid page (`/grid`), which shows every photo as Square tiles, Natural tiles or a sortable Table, with the portfolio's filters, sorts and text search. It's on by default, and its page is the last big tile in the site menu and on the [homepage](../../../docs/portfolio-homepage.md), after Color. How the page works is in [Grid](grid.md).

## The Grid plugin

Its portfolio part has the page (`src/routes/grid.tsx`), the redirect that sends older `/table` links to its Table view (`src/routes/table.tsx`, a path it claims in its `package.json`'s `claimedPaths`), its tile (`src/utils/grid-view.ts`, with `main: true` and `order: 40`, which places it after Color), and what only the Grid uses: the Table (`components/PhotoTable.tsx`, `TableViewMenu.tsx`, `StickyTableHeader.tsx`, `utils/table-search.ts`), **Sort** and **From** (`components/GridSortControl.tsx`, `DistanceFromControl.tsx`, `utils/grid-sort.ts`), the distance groups (`components/DistanceBandTiles.tsx`, `utils/distance-bands.ts`) and which views are switched on (`utils/grid-views.ts`, `utils/grid-view-switches.ts`). Its `be-pipeline` part has no routes; it registers the plugin so **Grid** shows in the pipeline's Settings → Plugins. Switched off there, the next portfolio build leaves the page out, the site menu and the homepage have no Grid tile, and `/grid` and `/table` are Not Found.

The site menu and the homepage open it with the filters and text search from the page they're on and its own settings as it was last left (`carriesFilters` and `searchBox` in `grid-view.ts`), as they did before it was a plugin.

What stays in the portfolio and `shared/`, because Lucky, the Map or the pipeline's Gallery use it too: the tiles and Natural rows (`components/photo-tiles.tsx`, `natural-grid.tsx`, `utils/natural-rows.ts`, `ordered-rows.ts`, `grid-size.ts`), the Display Options and view buttons (`components/grid-view-options.tsx`, `view-switcher.tsx`), the distance math (`utils/distance-sort.ts`), the filters (`shared/`) and the remembered view settings (`utils/view-options.ts`).

Its pipeline part (`client-pipeline`) is its Settings page, **Settings → Grid** (`/settings/grid`), which switches single views off ([Switching views off](grid.md#switching-views-off)); the old `/settings/grid-views` address opens it (`movedPages`). Its backend part (`be-pipeline/views.go`) reads and saves those switches at `GET /api/grid/views` and `PUT /api/grid/views/{id}`, which answer 404 while the plugin is off.

## Its files

Each view's switch is `grid-views/<view>.json`, `{ "id": "natural", "enabled": false }`, a data kind of the plugin's own (`gridviews`), combined into `grid-views/GRIDVIEWS.json` by Commit. A view with no file is on. The files stay as they are while the plugin is off.

> **Frontend analogy:** it's a lazily registered route module: the portfolio has no import of it, and the build only adds its route and its tile when the switch file says it's on, like a feature-flagged route left out of the bundle.

## Links to the Grid while it's off

Other pages link to the Grid with filters, and those links go away with it, through the portfolio's `components/grid-link.tsx` (`GridLink`, and `gridOn` for a link that needs its own markup):

- The Tags page's cards and headings are still shown, but as plain boxes that don't link anywhere.
- The Numbers page's rows still show their counts and bars, without **See More**, and its **Show in Grid** button and the "in Japan" link under a narrowed group are plain text or gone.
- The Graph page's counts show without linking.
- The Map's **View in grid** and **Nearest here** buttons are gone.
- An older `/color?view=grid` link shows the color wheel instead of going to the Grid.
- A photo's own page (`/photos/<id>/`) whose link doesn't say which page it was copied from opens the homepage instead of the Grid.

If every main view's plugin is off (Maps, Timeline, Color and Grid), the homepage shows tiles for the lesser views, such as Albums and Tags, instead, so it still leads somewhere ([Portfolio homepage](../../../docs/portfolio-homepage.md)).
