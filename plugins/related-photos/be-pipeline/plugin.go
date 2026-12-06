// Package relatedphotos registers the Related Photos plugin: the pipeline's Related Photos page,
// which finds each photo's related photos and lets them be picked by hand, and the portfolio's
// More like this drawer, which shows them (plugins/related-photos/docs/README.md). Each photo's related photos
// are one photo data file, related-photos/<photo ID>.json, which Commit combines into
// RELATEDPHOTOS.json as a kind of this plugin's own, so the photo files never name them. The
// files stay as they are while the plugin is off.
package relatedphotos

import (
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its pages' paths and its routes
// (/related-photos), and the folder of its photo data files.
const ID = "related-photos"

// findTimeout is how long Find related photos may take: it reads and compares every photo file
// and saves each one's list, as the host's bulk saves do.
const findTimeout = 60 * time.Second

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Related Photos",
		Description: "Finds the photos like each one, or picks them by hand, for the portfolio's More like this drawer.",
		Icon:        "gallery-horizontal",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind},
		Timeouts:    map[string]time.Duration{"/related-photos/": findTimeout},
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{data: s.Data}).addRoutes(r)
		},
	})
}
