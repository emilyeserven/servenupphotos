// Package metadatagroups registers the Metadata Groups plugin: named groups of the photos'
// camera, lens, focal length, aperture, exposure and ISO values, such as Wide angle for focal
// lengths 10 to 24 mm (plugins/metadata-groups/docs/README.md). Each group is one photo data file,
// metadata-groups/<id>.json, which Commit combines into METADATAGROUPS.json as a kind of this
// plugin's own. While it's on, the portfolio's filters and Numbers page list the groups and no
// album, tag or genre can take a group's name. The files stay as they are while it's off.
package metadatagroups

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its page's path and its routes
// (/metadata-groups), and the folder of its photo data files.
const ID = "metadata-groups"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Metadata Groups",
		Description: "Names groups of the photos' cameras, lenses and settings, such as wide-angle focal lengths, for the portfolio's filters and Numbers page.",
		Icon:        "aperture",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind},
		TakenNames:  takenNames,
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{data: s.Data}).addRoutes(r)
		},
	})
}
