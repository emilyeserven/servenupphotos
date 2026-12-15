// Package localizations registers the Localizations plugin: the pipeline's Localizations page and
// Update Data → Localizations (plugins/localizations/docs/README.md). The localization files and
// their save route are still the host's, since a city's or country's other names and where it is
// are kept in the same files; it's registered so its switch shows in Settings → Plugins.
package localizations

import (
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// ID is the plugin's folder name under plugins/ and the start of its page's path (/localizations).
const ID = "localizations"

func init() {
	plugin.Register(plugin.Plugin{
		ID:          ID,
		Name:        "Localizations",
		Description: "Notes how countries, states, cities, places and relation words are written and said where they are, and asks an LLM to fill in the missing ones.",
		Icon:        "languages",
		// The localization files are the host's, but its pages fill them.
		DataFolders: []string{"localizations"},
		// Its countries, cities and places come from Places.
		Requires: []string{"places"},
		// It was part of the pipeline before plugins, so it stays on until
		// it's switched off.
		OnByDefault: true,
	})
}
