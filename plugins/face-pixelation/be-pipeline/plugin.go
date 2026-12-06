// Package facepixelation registers the Face Pixelation plugin: the Photo
// page's Pixelate faces card, which finds faces on a photo in R2 (with Pigo)
// or takes boxes drawn over them, and remakes every version with them hidden
// behind blocks of color (plugins/face-pixelation/docs/README.md). Remaking
// the versions and keeping saved areas pixelated stay in the host, so
// switching the plugin off never shows a hidden face again.
package facepixelation

import (
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/ and the start of its
// routes (/face-pixelation).
const ID = "face-pixelation"

// detectTimeout bounds downloading an original from R2 and looking for
// faces in it.
const detectTimeout = 60 * time.Second

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Face Pixelation",
		Description: "Finds or draws faces on a photo and hides them behind blocks of color on every version, from the Photo page.",
		Icon:        "scan-face",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		Timeouts:    map[string]time.Duration{"/" + ID + "/detect": detectTimeout},
		Routes:      routes,
	})
}
