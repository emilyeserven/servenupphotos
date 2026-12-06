// Package albumlayouts registers the Album Layouts plugin: each album's cover photos, which stand
// for it on the portfolio's Albums page, and its layout, rows of photos with Markdown text above
// and below each, which its portfolio page shows (plugins/album-layouts/docs/README.md). Each
// album's covers and layout are one photo data file, album-layouts/<album ID>.json, which Commit
// combines into ALBUMLAYOUTS.json as a kind of this plugin's own, so the album files never hold
// them. The files stay as they are while the plugin is off, and the portfolio then shows each
// album's first 5 photos and its photos one after another.
package albumlayouts

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its routes (/album-layouts), and the
// folder of its photo data files.
const ID = "album-layouts"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Album Layouts",
		Description: "Picks each album's cover photos for the portfolio's Albums page, and lays out its page in rows of photos with text above and below.",
		Icon:        "layout-template",
		// Covers and layouts were in the pipeline before they were a
		// plugin, so they stay on until it's switched off.
		OnByDefault: true,
		// A layout is an album's, set on its page in the Albums plugin.
		Requires:  []string{"albums"},
		DataKinds: []plugin.DataKind{Kind},
		// PUT and DELETE /album-layouts/{id}: see addRoutes.
		Routes: func(r *plugin.Router, s plugin.Services) { addRoutes(r, s.Data) },
	})
}

// maxBody is the largest layout the save route reads: room for many rows of Markdown text, as the
// BFF's own limit of 1 MiB allows.
const maxBody = 1 << 20

// addRoutes adds the plugin's routes to r: `PUT /album-layouts/{id}` saves the body as the album's
// covers and layout, and `DELETE /album-layouts/{id}` removes them, both as changes waiting for
// Commit through data.
func addRoutes(r *plugin.Router, data plugin.Data) {
	routes := plugin.EntryRoutes[Layout]{Kind: Kind, Path: "/" + ID, What: "album's layout", MaxBody: maxBody, Valid: valid}
	routes.Data = data
	routes.Add(r)
}
