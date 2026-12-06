// Package qualitycheck registers the Quality Check plugin: the Update Data subpage that checks
// crops, license plates, faces and places before photos are posted, flagging the ones that fail
// for re-edit (plugins/quality-check/docs/README.md). It measures Small versions through the backend's
// POST /photos/bucket/sizes and keeps nothing of its own, so the backend only lists it, for its
// switch in Settings.
package qualitycheck

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

// ID is the plugin's folder name under plugins/, and its Update Data subpage's slug.
const ID = "quality-check"

func init() {
	plugin.Register(plugin.Plugin{
		ID: ID,
		// A photo it flagged for re-edit.
		PhotoFields: []string{"reEdit"},
		Name:        "Quality Check",
		Description: "Checks photos' crops, license plates, faces and places before they're posted, flagging the ones that fail for re-edit.",
		Icon:        "shield-check",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
	})
}
