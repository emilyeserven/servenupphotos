// Package places registers the Places plugin: the pipeline's Places, Location Names, Bulk Places
// and Localizations pages (plugins/places/docs/README.md). Its routes and the place files are
// still the host's for now; it's registered so its switch shows in Settings → Plugins, and so
// Maps, which plots the photos by their places, can require it.
package places

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/ and the start of its pages' paths (/places).
const ID = "places"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Places",
		Description: "Names the places photos were taken, their cities, states and countries, their GPS positions and areas, and how each is written locally.",
		Icon:        "map-pin",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
	})
}
