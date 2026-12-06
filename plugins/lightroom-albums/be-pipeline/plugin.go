// Package lightroomalbums registers the Lightroom Albums plugin: the page that plans Lightroom
// albums by stage and its Next up albums card on the Dashboard (plugins/lightroom-albums/docs/README.md). Its
// albums are kept in the browser, so the backend only lists it, for its switch in Settings.
package lightroomalbums

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

// ID is the plugin's folder name under plugins/, and the start of its pages' paths.
const ID = "lightroom-albums"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Lightroom Albums",
		Description: "Plans Lightroom albums by stage, with the next ones to work on shown on the Dashboard.",
		Icon:        "folder-tree",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
	})
}
