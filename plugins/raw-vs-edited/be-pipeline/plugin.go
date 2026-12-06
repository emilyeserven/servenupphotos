// Package rawvsedited registers the Raw vs Edited plugin: a photo's unedited original, the JPEG
// straight from the camera, uploaded and compared with the edit in the Photo page's Original
// section, and the portfolio's Raw vs Edited page, which shows the ones marked to show
// (plugins/raw-vs-edited/docs/README.md). Each photo's original is one photo data file,
// raw-vs-edited/<photo ID>.json, which Commit combines into RAWVSEDITED.json as a kind of this
// plugin's own, so the photo files never name it. The files stay as they are while the plugin is
// off.
package rawvsedited

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its routes (/raw-vs-edited) and of
// its portfolio page's path, and the folder of its photo data files.
const ID = "raw-vs-edited"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Raw vs Edited",
		Description: "Keeps each photo's unedited original to compare with the edit, and shows the ones you pick on the portfolio's Raw vs Edited page.",
		Icon:        "square-split-horizontal",
		// It was part of the pipeline and the portfolio before plugins, so
		// it stays on until it's switched off.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind},
		Routes:      routes,
	})
}

// routes adds the plugin's routes to r, saving through the photo data services.
func routes(r *plugin.Router, services plugin.Services) {
	(&server{data: services.Data}).addRoutes(r)
}
