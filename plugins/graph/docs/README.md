# Graph plugin

The Graph plugin (`plugins/graph/`) is the portfolio's [Graph](portfolio-graph.md) page, where a visitor makes a graph of their own from the Numbers page's counts, and the pipeline's [Graph Presets](graph-presets.md) page, where its ready-made graphs and preset groups are kept.

It's on unless it's switched off in Settings → Plugins. Off, the portfolio's next build leaves the Graph page out of the site menu and answers Not Found at `/graph`, and the pipeline's Graph Presets page and its sidebar link go away. The presets stay in the photo data as they are, and Commit keeps combining them, so switching it back on finds them as they were.

## Its parts

- **be-pipeline** (`plugins/graph/be-pipeline/`): registers the plugin, its `PUT` and `DELETE /graph/{id}` routes, and the `graph` data kind, `graph/<id>.json` combined into `graph/GRAPH.json`. The kind's `Clash` check refuses a preset in a group that isn't saved, and its `InUse` check refuses removing a group that still has presets in it.
- **shared** (`@servenup/graph-shared`): what both pages use: the stats a graph can show and how it counts them (`src/utils/graph-*.ts`) and the Adjust Graph pickers (`src/components/`). It builds on the Numbers page's stat groups in root `shared/utils/stats*.ts`, which stay in `shared/` because the [Stats plugin](../../stats/docs/README.md#the-stats-plugin)'s Numbers page uses them too, so Graph works with that plugin on or off.
- **portfolio** (`@servenup/graph-portfolio`): the Graph page at `/graph`, where it always was, and its entry in the site menu.
- **client-pipeline** (`@servenup/graph-client-pipeline`): the Graph Presets page at `/graph`, linked from the sidebar's Publish section through `sidebar.publish`.

> **Frontend analogy:** the shared part is like a small internal library both a public site and its admin app depend on: the chart's data model lives there once, and each app only adds its own screens around it.
