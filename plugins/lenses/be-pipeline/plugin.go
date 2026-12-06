// Package lenses registers the Custom Lenses plugin: the page that adds lenses the photos' EXIF
// doesn't name well, such as a manual lens adapted to the camera, to pick on the Photo page
// (plugins/lenses/docs/README.md). The lens files (lenses/<id>.json, combined into LENSES.json),
// their save routes, the Photo page's lens picker and applying a photo's lens are still the
// host's for now.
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
	})
}
