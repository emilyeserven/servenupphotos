package github

import (
	"context"
	"maps"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"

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

// TakenNames is every ID and name the albums and tags have, and every name
// the switched-on plugins keep taken (takenNames), lowercased and trimmed,
// with why, as the next Commit will have them: for a plugin that makes groups
// in the namespace they share, such as genres (plugin.Data's TakenNames).
func (c *Client) TakenNames(ctx context.Context, gh settings.GitHub) (map[string]string, error) {
	w, perr := c.workspace(ctx, gh)
	if perr != nil {
		return nil, perr
	}
	out := map[string]string{}
	groups := w.groups()
	for _, k := range organizeKinds() {
		why := "a" + vowelN(k.Name) + " " + k.Name + " has that name"
		for _, g := range groups[k.Folder] {
			out[strings.ToLower(g.ID)] = why
			if name := strings.ToLower(strings.TrimSpace(g.Name)); name != "" {
				out[name] = why
			}
		}
	}
	maps.Copy(out, c.takenNames(w))
	return out, nil
}

// vowelN is "n" when word starts with a vowel, for "an album", or "".
func vowelN(word string) string {
	if word != "" && strings.ContainsRune("aeiou", rune(word[0])) {
		return "n"
	}
	return ""
}
