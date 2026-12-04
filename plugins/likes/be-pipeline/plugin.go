// Package likes registers the Likes plugin: User Likes, where the photos people liked on the
// portfolio's My Likes page are imported one list per person, and Shared Likes, which finds the
// photos several of them liked (docs/viewer-likes.md, docs/shared-likes.md). Each person's list is
// one photo data file, likes/<person>.json, which Commit combines into LIKES.json as a kind of
// this plugin's own. The files stay as they are while the plugin is off.
package likes

import (
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its pages' paths and its routes
// (/likes), and the folder of its photo data files.
const ID = "likes"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Likes",
		Description: "Imports the photos people liked on the portfolio's My Likes page, and finds the ones several of them liked.",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind},
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{data: s.Data, now: time.Now}).addRoutes(r)
		},
	})
}
