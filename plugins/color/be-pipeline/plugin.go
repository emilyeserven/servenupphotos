// Package color registers the Color plugin: the portfolio's Color page (/color), which shows the
// photos on a color wheel or a black-to-white chart (plugins/color/docs/README.md). It has no routes
// and no photo data of its own; it's registered so its switch shows in Settings → Plugins.
package color

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, and its page's path (/color).
const ID = "color"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Color",
		Description: "Adds the portfolio's Color page, which shows the photos on a color wheel or a black-to-white chart.",
		Icon:        "palette",
		// It was part of the portfolio before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
	})
}
