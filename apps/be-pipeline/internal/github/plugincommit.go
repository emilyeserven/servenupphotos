package github

import (
	"encoding/json"
	"maps"
	"net/http"
	"path"
	"slices"
	"strings"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/jsonfmt"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
)

// pluginCommits runs every plugin's Commit (plugin.Plugin's Commit) on the
// photo data with changes made: it puts the files each one writes again in
// changes, so they're combined with the rest, and returns the files each one
// bakes, by path, for addBaked to add once the kinds are combined. It counts
// what each one counts in counts.
func (w *workspace) pluginCommits(changes map[string][]byte, counts map[string]int) (map[string][]byte, *PublishError) {
	baked := map[string][]byte{}
	for _, p := range plugin.All() {
		if p.Commit == nil {
			continue
		}
		result, err := p.Commit(w.withChanges(changes).commitView())
		if err != nil {
			return nil, publishErr(http.StatusUnprocessableEntity, "Nothing was committed: %s", err.Error())
		}
		if perr := w.pluginSaves(p, result.Save, changes); perr != nil {
			return nil, perr
		}
		if perr := w.pluginBaked(p, result.Baked, baked); perr != nil {
			return nil, perr
		}
		maps.Copy(counts, result.Counts)
	}
	return baked, nil
}

// commitView is w's photo data as a plugin's Commit reads it, each photo
// with its photo keys, such as its places (see withPhotoKeys).
func (w *workspace) commitView() plugin.CommitView {
	var photos []plugin.CommitPhoto
	keys := w.photoKeyValues()
	for _, p := range w.paths(w.root+"/"+PhotosFolder, AllPhotosFile) {
		if data, msg := w.json(p); msg == "" {
			data = withPhotoKeys(data, photoKeysOf(keys, data))
			photos = append(photos, plugin.CommitPhoto{Data: data, OnPortfolio: w.onPortfolio(data)})
		}
	}
	return plugin.CommitView{Photos: photos, Files: func(folder string) []plugin.CommitEntry {
		kind, ok := KindIn(folder)
		if !ok {
			return nil
		}
		var out []plugin.CommitEntry
		for _, e := range w.entries(kind) {
			if e.Error == "" {
				out = append(out, plugin.CommitEntry{ID: strings.TrimSuffix(path.Base(e.Path), ".json"), Data: e.Data})
			}
		}
		return out
	}}
}

// pluginSaves puts each of the files p's Commit writes again in changes,
// printed the way oxfmt formats them, since this runs after the other
// changes are formatted.
func (w *workspace) pluginSaves(p plugin.Plugin, saves map[string]map[string]any, changes map[string][]byte) *PublishError {
	for folder, entries := range saves {
		if pluginKindIn(p, folder) == nil {
			return publishErr(http.StatusInternalServerError, "The %s plugin wrote to %s, which isn't one of its folders.", p.ID, folder)
		}
		for id, entry := range entries {
			b, err := json.Marshal(entry)
			if err != nil {
				return publishErr(http.StatusInternalServerError, "Couldn't encode %s/%s.json.", folder, id)
			}
			changes[w.root+"/"+folder+"/"+id+".json"] = jsonfmt.File(b)
		}
	}
	return nil
}

// pluginBaked puts each of the files p's Commit bakes in baked by path,
// formatted, failing on one its kinds don't name in their Baked.
func (w *workspace) pluginBaked(p plugin.Plugin, files map[string]any, baked map[string][]byte) *PublishError {
	for file, v := range files {
		folder, name := path.Split(file)
		kind := pluginKindIn(p, strings.TrimSuffix(folder, "/"))
		if kind == nil || !slices.Contains(kind.Baked, name) {
			return publishErr(http.StatusInternalServerError, "The %s plugin baked %s, which none of its kinds names.", p.ID, file)
		}
		b, err := json.Marshal(v)
		if err != nil {
			return publishErr(http.StatusInternalServerError, "Couldn't format %s.", name)
		}
		baked[w.root+"/"+file] = jsonfmt.File(b)
	}
	return nil
}

// addBaked adds each of the baked files to changes when it differs from the
// one at the head.
func (w *workspace) addBaked(baked, changes map[string][]byte) {
	for file, content := range baked {
		if old, ok := w.head.files[file]; !ok || old.sha != blobSHA(content) {
			changes[file] = content
		}
	}
}

// pluginKindIn is p's data kind kept in folder, or nil when it has none
// there.
func pluginKindIn(p plugin.Plugin, folder string) *plugin.DataKind {
	for i := range p.DataKinds {
		if p.DataKinds[i].Folder == folder {
			return &p.DataKinds[i]
		}
	}
	return nil
}

// isBakedFile reports a file a plugin's Commit bakes (plugin.DataKind's
// Baked), by its name, which isn't one of its kind's files.
func isBakedFile(name string) bool {
	for _, k := range pluginKinds() {
		if slices.ContainsFunc(k.plugin.Baked, func(b string) bool { return strings.EqualFold(b, name) }) {
			return true
		}
	}
	return false
}
