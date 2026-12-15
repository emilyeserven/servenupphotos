// Package sitespotlight registers the Site Spotlight plugin: the pipeline's Site Spotlight page,
// which picks the album each spotlight zone of the portfolio shows, and its Dashboard card
// (plugins/site-spotlight/docs/README.md). The zones are saved in the host's album files
// (zones.go), and each photo's focus points for the zones in the plugin's own files (photos.go).
package sitespotlight

import (
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, and the start of its pages' paths.
const ID = "site-spotlight"

func init() {
	plugin.Register(plugin.Plugin{
		ID:   ID,
		Name: "Site Spotlight",
		// A zone shows an album, so there's nothing to pick without Albums.
		Requires:    []string{"albums"},
		Icon:        "sparkles",
		DataKinds:   []plugin.DataKind{PhotosKind},
		AlbumFields: []string{ZonesKey, UpdatedKey, OrientationKey},
		Routes:      func(r *plugin.Router, s plugin.Services) { addRoutes(r, s, time.Now) },
		Description: "Pick the album each spotlight zone of the portfolio shows, such as behind the homepage, and where each photo is cropped.",
		// The page was in the pipeline before plugins, so nobody loses it.
		OnByDefault: true,
	})
}
