// Package compare registers the Compare plugin: compare groups, where photos
// are weighed head-to-head to decide which one gets posted, Autogroup, which
// has an LLM suggest groups, Unselected Photos, the photos that didn't win,
// and near duplicates, which puts a new photo in a group with the photos it
// looks nearly the same as (docs/compare-groups.md). Each photo's group,
// winner and Unselected Photos marks are one photo data file,
// compare/<photo ID>.json, which Commit combines into COMPARE.json as a kind
// of this plugin's own, so the photo files never name them. The files stay as
// they are while the plugin is off, and an unselected photo stays off the
// portfolio.
package compare

import (
	"context"
	"encoding/json"
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its pages'
// paths and its routes (/compare), and the folder of its photo data files.
const ID = "compare"

// saveTimeout is how long a save or Find near duplicates may take: each reads
// every photo file and the kind's files and saves the marks that changed, as
// the host's bulk saves do.
const saveTimeout = 60 * time.Second

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Compare",
		Description: "Weighs similar photos head-to-head in compare groups to pick which to post, finds near duplicates, and keeps the photos that didn't win off the portfolio.",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind},
		Timeouts:    map[string]time.Duration{"/compare/": saveTimeout},
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{data: s.Data}).addRoutes(r)
		},
		PhotoSaved: func(ctx context.Context, s plugin.Services, photo json.RawMessage) (any, error) {
			return (&server{data: s.Data}).groupNewPhoto(ctx, photo)
		},
	})
}
