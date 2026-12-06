// Package sitespotlight registers the Site Spotlight plugin: the pipeline's Site Spotlight page,
// which picks the album each spotlight zone of the portfolio shows, and its Dashboard card
// (plugins/site-spotlight/docs/README.md). The zones are saved in the album files through the
// host's spotlight route, so the backend only lists it, for its switch in Settings.
package sitespotlight

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

// ID is the plugin's folder name under plugins/, and the start of its pages' paths.
const ID = "site-spotlight"

func init() {
	plugin.Register(plugin.Plugin{
		ID:   ID,
		Name: "Site Spotlight",
		// A zone shows an album, so there's nothing to pick without Albums.
		Requires: []string{"albums"},
		Icon:     "sparkles",
		// The fields its page saves in the photo files.
		PhotoFields: []string{"spotlightZones", "spotlightFocus", "spotlightPlacement", "spotlightZoneFocus"},
		Description: "Pick the album each spotlight zone of the portfolio shows, such as behind the homepage, and where each photo is cropped.",
		// The page was in the pipeline before plugins, so nobody loses it.
		OnByDefault: true,
	})
}
