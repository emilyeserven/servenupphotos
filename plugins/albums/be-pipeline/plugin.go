// Package albums registers the Albums plugin: the pipeline's Albums pages and Album Suggestions,
// and the portfolio's Albums pages (plugins/albums/docs/README.md). Album Suggestions' pick and
// preview are its routes (suggest.go); the album files and the other album routes are still the
// host's.
package albums

import (
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, and the start of its pages' paths.
const ID = "albums"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Albums",
		Description: "The Albums pages and Album Suggestions in the pipeline, and the Albums pages on the portfolio.",
		Icon:        "book-image",
		// The album files are the host's, but its pages fill them.
		DataFolders: []string{"albums"},
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		Routes:      func(r *plugin.Router, s plugin.Services) { addRoutes(r, s) },
		// Album Suggestions reads every photo file, so the BFF waits as long
		// as it may take.
		Timeouts: map[string]time.Duration{"/albums/suggestions": toolTimeout},
	})
}
