// Package grid registers the Grid plugin: the portfolio's Grid (/grid), which shows every photo
// as Square tiles, a Natural grid or a sortable Table (plugins/grid/docs/README.md). It has no
// routes and no photo data of its own; it's registered so its switch shows in Settings → Plugins.
// The Grid views settings that switch its Square, Natural and Table views off stay in the host's
// Settings → Grid views.
package grid

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/ and the portfolio path of its page (/grid).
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
	})
}
