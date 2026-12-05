package github

import (
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// takenNames is every name the switched-on plugins keep taken (see
// plugin.Plugin.TakenNames), such as Metadata Groups' group names, which a
// new album, tag or genre can't have: lowercased and trimmed, with why, from
// their data files in w.
func (c *Client) takenNames(w *workspace) map[string]string {
	out := map[string]string{}
	for _, p := range plugin.All() {
		if p.TakenNames == nil || c.PluginOn == nil || !c.PluginOn(p) {
			continue
		}
		files, _ := pluginFiles(w, p)
		for name, why := range p.TakenNames(files) {
			out[strings.ToLower(strings.TrimSpace(name))] = why
		}
	}
	return out
}
