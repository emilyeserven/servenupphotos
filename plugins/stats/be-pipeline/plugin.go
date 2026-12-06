// Package stats registers the Stats plugin: the portfolio's Numbers page (/stats), which counts the
// photos by gear, place and time (plugins/stats/docs/README.md). It has no routes and no photo data of
// its own; it's registered so its switch shows in Settings → Plugins.
package stats

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, and the start of its page's path (/stats).
const ID = "stats"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Numbers",
		Description: "Adds the portfolio's Numbers page, which counts your photos by gear, place and time.",
		Icon:        "chart-pie",
		// It was part of the portfolio before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
	})
}
