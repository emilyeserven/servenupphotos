// Package photosets registers the Photo Sets plugin: the Photo Sets page, where a few photos are
// kept together as one marker on the portfolio's map at every zoom (plugins/photo-sets/docs/README.md). Each set
// is one photo data file, photo-sets/<id>.json, which Commit combines into PHOTOSETS.json as a
// kind of this plugin's own. The files stay as they are while the plugin is off, and the map then
// shows their photos like any other.
package photosets

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its pages' paths and its routes
// (/photo-sets), and the folder of its photo data files.
const ID = "photo-sets"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Photo Sets",
		Description: "Keeps a few photos together as one marker on the portfolio's map, however far in or out it's zoomed.",
		Icon:        "layers",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind},
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{data: s.Data}).addRoutes(r)
		},
	})
}
