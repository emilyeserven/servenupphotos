// Package grid registers the Grid plugin: the portfolio's Grid (/grid), which shows every photo
// as Square tiles, a Natural grid or a sortable Table (plugins/grid/docs/README.md), and the
// switches in Settings → Grid that turn each of those views off, kept as grid-views/<id>.json and
// read and saved by its routes (views.go).
package grid

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the portfolio path of its page (/grid) and the
// start of its routes and of its data folder (grid-views).
const ID = "grid"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Grid",
		Icon:        "grid-3x3",
		Description: "Adds the portfolio's Grid, which shows every photo as tiles or as a sortable table of their details, with filters and sorts.",
		// It was part of the portfolio before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{ViewsKind},
		Routes:      func(r *plugin.Router, s plugin.Services) { addRoutes(r, s.Data) },
	})
}
