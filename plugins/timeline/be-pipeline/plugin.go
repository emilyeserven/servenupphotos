// Package timeline registers the Timeline plugin: the portfolio's Timeline (/timeline), which lists
// the photos by month and day (plugins/timeline/docs/README.md). It has no routes and no photo data
// of its own; it's registered so its switch shows in Settings → Plugins. Trips adds its names,
// route sketches and trip line maps to the Timeline when both are on, and works without it.
package timeline

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/ and the portfolio path of its page (/timeline).
const ID = "timeline"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Timeline",
		Icon:        "calendar-clock",
		Description: "Adds the portfolio's Timeline, which lists your photos by month and day with a scrubber to jump through them.",
		// It was part of the portfolio before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
	})
}
