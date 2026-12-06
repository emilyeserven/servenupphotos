// Package cameraoverrides registers the Camera Overrides plugin: what to write instead of a
// camera's or a lens's EXIF values, such as "Fujifilm X-T5" for a camera whose EXIF says "X-T5"
// (plugins/camera-overrides/docs/README.md). Each camera's rules are one photo data file,
// camera-overrides/<id>.json, combined by Commit into CAMERAOVERRIDES.json, and each lens's are
// one in camera-overrides-lenses/, combined into CAMERAOVERRIDESLENSES.json. The host applies
// them through the plugin's FieldRules. While the plugin is off, the files stay as they are, new
// photos keep their EXIF values and saved photos keep what the rules already wrote.
package cameraoverrides

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its page's path and its routes
// (/camera-overrides), and the folder of its camera overrides.
const ID = "camera-overrides"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Camera Overrides",
		Description: "Writes better names and values over what a camera's or a lens's EXIF says, such as a lens's real name for an adapted manual lens.",
		Icon:        "sliders-horizontal",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{CameraKind, LensKind},
		FieldRules:  fieldRules,
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{data: s.Data}).addRoutes(r)
		},
	})
}
