// Package places registers the Places plugin: the pipeline's Places, Location Names and Bulk
// Places pages (plugins/places/docs/README.md), and each photo's places, one file per photo in
// places-photos/<photo id>.json, combined into PLACESPHOTOS.json. Its routes and the place files
// are still the host's for now. Maps, which plots the photos by their places, requires it.
package places

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/ and the start of its pages' paths (/places).
const ID = "places"

// PhotosKind is each photo's places, one file per photo named by its ID, such as
// places-photos/281.json: { "id": 281, "places": [{ "relation": "on", "id": "prinsengracht" }] }.
// The host gives every photo it answers with its "places" from here, and saves a page's change to
// them here (plugin.DataKind.PhotoKey). A photo with no places has no file.
var PhotosKind = plugin.PhotoKeyKind("placesphotos", "photo's places", ID+"-photos", "PLACESPHOTOS.json", "places")

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Places",
		Description: "Names the places photos were taken, their cities, states and countries, and their GPS positions and areas.",
		Icon:        "map-pin",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{PhotosKind},
		// The place files are the host's, but its pages fill them.
		DataFolders: []string{"places"},
	})
}
