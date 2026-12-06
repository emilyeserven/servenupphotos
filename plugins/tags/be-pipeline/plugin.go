// Package tags registers the Tags plugin: the pipeline's Tags pages, Small Tags and the tag tools
// (Bulk tagging, Tag library, Tag pruning and Tag descriptions), and the portfolio's Tags page
// (plugins/tags/docs/README.md). The tag files and the tag routes are still the host's, so the backend only
// lists it, for its switch in Settings.
package tags

import "github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"

// ID is the plugin's folder name under plugins/, and the start of its pages' paths.
const ID = "tags"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Tags",
		Description: "The Tags pages, Small Tags and the LLM tag tools in the pipeline, and the Tags page on the portfolio.",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
	})
}
