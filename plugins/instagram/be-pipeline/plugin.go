// Package instagram registers the Instagram plugin: the pipeline's Instagram page, which plans one
// photo a day on a calendar and previews the feed's grid, its Planned Posts page, and the
// Dashboard's Instagram card (plugins/instagram/docs/README.md). Each photo's day on the calendar and its Grid
// Anchor are one photo data file, instagram/<photo ID>.json, combined into INSTAGRAM.json, and the
// days something went up whose photo isn't stored are instagram-notstored/<day>.json, combined
// into INSTAGRAMNOTSTORED.json, so the photo files never name them. The files stay as they are
// while the plugin is off.
package instagram

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its pages' paths and its routes
// (/instagram), and the folder of its photos' files.
const ID = "instagram"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Instagram",
		Description: "Plans one photo a day for Instagram on a calendar, with a preview of the feed's grid and the posts still to put up.",
		Icon:        "calendar-days",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind, NotStoredKind},
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{data: s.Data}).addRoutes(r)
		},
	})
}
