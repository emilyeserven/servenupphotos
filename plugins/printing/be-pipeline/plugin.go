// Package printing registers the Printing plugin: the Print Quality and Print Queue pages
// (plugins/printing/docs/README.md). Its pages are in its client-pipeline part and read the photo data the
// pipeline already serves; the backend keeps only its print sizes, edited on its Settings page.
package printing

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

// ID is the plugin's folder name under plugins/, and the start of its pages' paths (/printing).
const ID = "printing"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Printing",
		Description: "Checks how clear a photo prints at a size, and keeps a print queue from one album.",
		Icon:        "printer",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{settings: s.Settings}).addRoutes(r)
		},
	})
}
