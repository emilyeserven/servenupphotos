// Package analytics registers the Analytics plugin: Umami's visit counting on the published
// portfolio, whose script tag the plugin's portfolio part adds to every page
// (plugins/analytics/docs/README.md). It has no routes and no photo data of its own; it's registered
// so its switch shows in Settings → Plugins.
package analytics

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/.
const ID = "analytics"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Analytics",
		Description: "Counts visits to the published portfolio with Umami, one page view per page, plus events for likes and filter changes.",
		Icon:        "chart-line",
		// It was part of the portfolio before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
	})
}
