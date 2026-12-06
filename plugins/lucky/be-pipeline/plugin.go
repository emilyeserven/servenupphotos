// Package lucky registers the Lucky plugin: the portfolio's Lucky page (/lucky), which shows a few
// rows of photos picked at random (plugins/lucky/docs/README.md). It has no routes and no photo data of
// its own; it's registered so its switch shows in Settings → Plugins.
package lucky

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, and the start of its page's path (/lucky).
const ID = "lucky"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Lucky",
		Description: "Adds the portfolio's Lucky page, which shows a few rows of photos picked at random.",
		Icon:        "clover",
		// It was part of the portfolio before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
	})
}
