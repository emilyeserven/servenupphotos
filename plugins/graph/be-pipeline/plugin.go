// Package graph registers the Graph plugin: the portfolio's Graph page, where a visitor makes a
// graph of their own from the Numbers page's counts, and the pipeline's Graph Presets page, where
// its ready-made graphs and preset groups are kept (plugins/graph/docs/README.md). Each preset or group is one
// photo data file, graph/<id>.json, which Commit combines into GRAPH.json as a kind of this
// plugin's own. The files stay as they are while the plugin is off.
package graph

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its routes (/graph), and the
// folder of its photo data files.
const ID = "graph"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Graph",
		Description: "Adds the portfolio's Graph page, where visitors graph your photos' counts, and the Graph Presets page for its ready-made graphs.",
		Icon:        "chart-column",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind},
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{data: s.Data}).addRoutes(r)
		},
	})
}
