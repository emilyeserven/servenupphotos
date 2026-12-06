// Package changelog registers the Changelog plugin: the pipeline's Changelog page, which lists the
// pull requests merged into the repository in Settings by day (plugins/changelog/docs/README.md). Its one route,
// GET /changelog, reads the base branch's commits through the GitHub service; it keeps no data.
package changelog

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/, the path of its page (/changelog) and the start of
// its route.
const ID = "changelog"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Changelog",
		Description: "Lists what changed in the pipeline and the portfolio, from the pull requests merged into the repository in Settings, by day.",
		Icon:        "history",
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
		Routes:      routes,
	})
}

// routes adds GET /changelog, reading the repository through services'
// GitHub.
func routes(r *plugin.Router, services plugin.Services) {
	r.HandleFunc("GET /changelog", handleChangelog(services.GitHub))
}
