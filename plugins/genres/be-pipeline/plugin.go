// Package genres registers the Genres plugin: the pipeline's Genres pages, Reorganize Genres and
// Genre Suggestions (plugins/genres/docs/README.md). The genre files and the genre routes are still
// the host's, so the backend only lists it, for its switch in Settings.
package genres

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

// ID is the plugin's folder name under plugins/, and the start of its pages' paths.
const ID = "genres"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Genres",
		Description: "The Genres pages, Reorganize Genres and Genre Suggestions in the pipeline.",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
	})
}
