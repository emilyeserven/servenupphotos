// Package sizes registers the Manage Sizes plugin: the pipeline's Manage Sizes page (/sizes), which
// lists every uploaded original with which of its resized versions and Square Thumbnail are in the
// bucket, and makes or remakes them (docs/manage-sizes.md). It has no routes of its own: the page
// uses the host's bucket list and version routes, which other pages use too. It's registered so
// its switch shows in Settings → Plugins.
package sizes

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, and the start of its page's path (/sizes).
const ID = "sizes"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Manage Sizes",
		Description: "Lists which resized versions each uploaded photo has in the bucket, and makes or remakes them.",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
	})
}
