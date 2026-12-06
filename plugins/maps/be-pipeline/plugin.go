// Package maps registers the Maps plugin: the portfolio's Map (/map) and its place pages
// (/maps/<kind>/<place>), with their link preview images (plugins/maps/docs/README.md). It has no
// routes and no photo data of its own; it's registered so its switch shows in Settings → Plugins,
// and so Trips, which draws its lines on the Map, can require it. It requires Places, since the Map
// and its place pages show the photos by their places.
package maps

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/. Its pages keep the portfolio's public paths
// /map and /maps, which its portfolio part claims.
const ID = "maps"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Maps",
		Icon:        "map",
		Description: "Adds the portfolio's Map, which plots your photos by where they were taken, and a page for each place.",
		// It was part of the portfolio before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		Requires:    []string{"places"},
	})
}
