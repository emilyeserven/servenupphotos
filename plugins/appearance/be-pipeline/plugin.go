// Package appearance registers the Appearance plugin: the portfolio's look (its colors, font and
// how round its corners are), picked in Settings → Appearance, kept as appearance/site.json and
// written over the portfolio's theme when the site is built (plugins/appearance/docs/README.md).
package appearance

import (
	"time"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the start of its routes and its data folder.
const ID = "appearance"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Appearance",
		Icon:        "palette",
		Description: "Changes the portfolio's look: its colors in light and dark, its font and how round its corners are, with a preview.",
		// Until a look is saved the portfolio keeps its own theme, so being on
		// changes nothing.
		OnByDefault: true,
		DataKinds:   []plugin.DataKind{Kind},
		Routes: func(r *plugin.Router, s plugin.Services) {
			entryRoutes(s.Data).Add(r)
			r.HandleFunc("POST /appearance/logo", handleUploadLogo(s.Pictures))
		},
		Timeouts: map[string]time.Duration{"/appearance/logo": logoTimeout},
	})
}
