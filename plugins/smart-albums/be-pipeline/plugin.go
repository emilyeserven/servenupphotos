// Package smartalbums registers the Smart Albums plugin: albums whose photos are every photo their
// saved rules match, the portfolio Grid's filters plus a Trip and first and last days, rather than
// ones picked by hand (plugins/smart-albums/docs/README.md). Each Smart Album's rules are one photo data file,
// smart-albums/<album ID>.json, which Commit combines into SMARTALBUMS.json as a kind of this
// plugin's own, so the album files never hold them. The files stay as they are while the plugin
// is off, and the albums then show only the photos chosen for them by hand.
package smartalbums

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its routes (/smart-albums), and the
// folder of its photo data files.
const ID = "smart-albums"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Smart Albums",
		Description: "Fills an album with every photo its saved rules match, such as every vertical photo from a Trip, rather than photos picked by hand.",
		Icon:        "wand-sparkles",
		// Smart Albums were in the pipeline before it had plugins, so anyone
		// who made one keeps it until they switch the plugin off.
		OnByDefault: true,
		// A Smart Album is an album, with its page in the Albums plugin.
		Requires:  []string{"albums"},
		DataKinds: []plugin.DataKind{Kind},
		Routes:    addRoutes,
	})
}
