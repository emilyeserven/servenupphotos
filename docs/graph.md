# Graph plugin

The Graph plugin (`plugins/graphs/`) is the portfolio's [Graph](portfolio-graph.md) page, where a visitor makes a graph of their own from the Numbers page's counts, and the pipeline's [Graph Presets](graph-presets.md) page, where its ready-made graphs and preset groups are kept.

It's on unless it's switched off in Settings → Plugins. Off, the portfolio's next build leaves the Graph page out of the site menu and answers Not Found at `/graphs`, and the pipeline's Graph Presets page and its sidebar link go away. The presets stay in the photo data as they are, and Commit keeps combining them, so switching it back on finds them as they were.

## Its parts

- **be-pipeline** (`plugins/graphs/be-pipeline/`): registers the plugin, its `PUT` and `DELETE /graphs/{id}` routes, and the `graphs` data kind, `graphs/<id>.json` combined into `graphs/GRAPHS.json`. The kind's `Clash` check refuses a preset in a group that isn't saved, and its `InUse` check refuses removing a group that still has presets in it.
- **shared** (`@servenup/graphs-shared`): what both pages use: the stats a graph can show and how it counts them (`src/utils/graph-*.ts`) and the Adjust Graph pickers (`src/components/`). It builds on the Numbers page's stat groups in root `shared/utils/stats*.ts`, which stay in `shared/` because the Numbers page uses them too.
- **portfolio** (`@servenup/graphs-portfolio`): the Graph page at `/graphs`, and its entry in the site menu. The portfolio's own `/graph` route redirects there with its search, so links from before the plugin still open the same graph.
- **client-pipeline** (`@servenup/graphs-client-pipeline`): the Graph Presets page at `/graphs`, linked from the sidebar's Publish section through `sidebar.publish`.

> **Frontend analogy:** the shared part is like a small internal library both a public site and its admin app depend on: the chart's data model lives there once, and each app only adds its own screens around it.
