// Package bio registers the Bio plugin: the Bio page, where the bio the portfolio will show about
// the photographer is written, with its photos in order (plugins/bio/docs/README.md). The bio is one photo data
// file, bio/bio.json, which Commit combines into ALLBIO.json as a kind of this plugin's own; its
// self-portraits are put in R2 when they're uploaded.
package bio

import (
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, and the start of its pages' paths and its
// routes (/bio).
const ID = "bio"

// portraitTimeout is how long the BFF waits for a self-portrait's upload: 30 seconds to send the
// picture, and a minute to make its two versions and put them in R2.
const portraitTimeout = 90 * time.Second

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Bio",
		Description: "Writes the bio the portfolio will show about you, with your self-portraits and photos in order.",
		Icon:        "user-round",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind},
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{data: s.Data, pictures: s.Pictures}).addRoutes(r)
		},
		Timeouts: map[string]time.Duration{"/bio/portrait": portraitTimeout},
	})
}
