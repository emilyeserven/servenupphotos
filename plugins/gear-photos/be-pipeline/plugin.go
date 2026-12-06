// Package gearphotos registers the Gear Pictures plugin: the Gear Pictures page, where a camera or
// lens gets its own picture and a few words about it, which the portfolio's and the Gallery's
// Gear & settings info pane show (plugins/gear-photos/docs/README.md). Each picture is one photo data file,
// gear-photos/<id>.json, which Commit combines into GEARPHOTOS.json as a kind of this plugin's
// own; the pictures themselves go in R2 when they're uploaded and cropped. The files stay as
// they are while the plugin is off.
package gearphotos

import (
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its pages' paths and its routes
// (/gear-photos), and the folder of its photo data files and its pictures in R2.
const ID = "gear-photos"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Gear Pictures",
		Description: "Gives your cameras and lenses their own pictures and a few words, shown in the Gear & settings info pane.",
		Icon:        "camera",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind},
		Routes: func(r *plugin.Router, s plugin.Services) {
			(&server{data: s.Data, pictures: s.Pictures}).addRoutes(r)
		},
	})
}

// saveTimeout is how long a save or delete may wait on GitHub, as the host's
// saves do.
const saveTimeout = 30 * time.Second

// uploadTimeout bounds putting an uploaded picture or a crop of it in R2,
// inside the BFF's default wait.
const uploadTimeout = 25 * time.Second
