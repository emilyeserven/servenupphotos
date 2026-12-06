// Package lenses registers the Custom Lenses plugin: the page that adds lenses the photos' EXIF
// doesn't name well, such as a manual lens adapted to the camera, to pick on the Photo page
// (plugins/lenses/docs/README.md). Each lens is one photo data file, lenses/<id>.json, combined
// by Commit into LENSES.json, and each photo's lens is one in lenses-photos/, combined into
// LENSESPHOTOS.json. The host applies a photo's lens through the plugin's FieldRules,
// after Camera Overrides'. While the plugin is off, the files stay as they are and saved photos
// keep what their lens already wrote.
package lenses

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

// ID is the plugin's folder name under plugins/, the start of its page's path (/lenses), and
// the folder of the custom lens files.
const ID = "lenses"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Custom Lenses",
		Description: "Adds lenses the EXIF doesn't name well, such as manual lenses, to pick for a photo, with their focal length and aperture.",
		Icon:        "aperture",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind, PhotosKind},
		FieldRules:  fieldRules,
		Routes: func(r *plugin.Router, s plugin.Services) {
			addRoutes(r, s.Data)
		},
	})
}
